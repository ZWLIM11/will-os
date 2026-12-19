import { jpeg } from "../src/modules/galleryJpeg.mjs";
import { DurableObject } from "cloudflare:workers";
import { secure, blocked } from "./private.mjs";

const portfolio = "https://me-myself.limziwei2004.workers.dev";
const limit = 100;
const idPattern = /^[a-f0-9]{32}$/;

function details(form) {
  const fields = {};
  for (const [key, max] of Object.entries({
    title: 90,
    alt: 240,
    category: 12,
    caption: 500,
  })) {
    const value = form.get(key);
    if (
      typeof value !== "string" ||
      value.length > max ||
      /[\p{Cc}]/u.test(value.replace(/[\r\n]/g, ""))
    )
      return;
    fields[key] = value.trim();
  }
  if (
    !fields.title ||
    !fields.alt ||
    !["City", "Street", "Food", "Travel", "Nature"].includes(fields.category)
  )
    return;
  return fields;
}

// Separate namespace from OwnerAccount. A single catalogue revision prevents
// a stale tab from overwriting edits or accidentally republishing a draft.
export class PhotoLibrary extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS photos (id TEXT PRIMARY KEY, position INTEGER, live INTEGER, details TEXT, image BLOB, thumb BLOB)",
    );
  }
  list(owner) {
    const query = owner
      ? "SELECT id,details,live FROM photos ORDER BY position"
      : "SELECT id,details FROM photos WHERE live=1 ORDER BY position";
    const photos = this.sql
      .exec(query)
      .toArray()
      .map(({ id, details, live }) => ({
        id,
        ...JSON.parse(details),
        ...(owner ? { published: !!live } : {}),
      }));
    return owner
      ? {
          photos,
          revision: this.ctx.storage.kv.get("revision") ?? 0,
          limit,
          receipts: this.ctx.storage.kv.get("draftReceipts") ?? [],
        }
      : photos;
  }
  image(id, thumb, owner) {
    const column = thumb ? "thumb" : "image";
    return (
      this.sql
        .exec(
          "SELECT " +
            column +
            " AS bytes FROM photos WHERE id=?" +
            (owner ? "" : " AND live=1"),
          id,
        )
        .toArray()[0]?.bytes ?? null
    );
  }
  change({
    revision,
    action,
    id,
    metadata,
    image,
    thumb,
    fresh,
    operation,
    restoreSource,
    selection,
  }) {
    return this.ctx.storage.transactionSync(() => {
      const state = this.list(true);
      if (revision !== String(state.revision)) return { error: 409 };
      if (action === "publishSet") {
        if (!fresh) return { error: 428 };
        if (
          id ||
          !Array.isArray(selection) ||
          !selection.length ||
          selection.length > 10 ||
          new Set(selection).size !== selection.length ||
          selection.some(
            (key) => !state.photos.some((p) => p.id === key && !p.published),
          )
        )
          return { error: 400 };
        for (const key of selection)
          this.sql.exec("UPDATE photos SET live=1 WHERE id=?", key);
        this.ctx.storage.kv.put("revision", state.revision + 1);
        return this.list(true);
      }
      if (operation && state.receipts.some(([op]) => op === operation))
        return { error: 409 };
      if (restoreSource) {
        const exists = (target) =>
          state.photos.some((photo) => photo.id === target);
        if (
          exists(restoreSource) ||
          state.receipts.some(
            ([op, target, source]) =>
              (source ?? op) === restoreSource && exists(target),
          )
        )
          return { error: 409 };
      }
      const index = state.photos.findIndex((p) => p.id === id);
      const current = state.photos[index];
      if (id && !current) return { error: 404 };
      if (!id && (!image || !metadata)) return { error: 400 };
      if (!id && state.photos.length >= limit) return { error: 413 };
      if (
        !fresh &&
        (action === "publish" ||
          action === "delete" ||
          (current?.published && action !== "hide"))
      )
        return { error: 428 };
      if (action === "delete") {
        this.sql.exec("DELETE FROM photos WHERE id=?", id);
      } else if (action === "hide") {
        this.sql.exec("UPDATE photos SET live=0 WHERE id=?", id);
      } else if (action === "earlier" || action === "later") {
        const target = index + (action === "earlier" ? -1 : 1);
        if (!state.photos[target]) return { error: 400 };
        const other = state.photos[target].id;
        const positions = this.sql
          .exec(
            "SELECT position FROM photos WHERE id IN (?,?) ORDER BY position",
            id,
            other,
          )
          .toArray();
        const first = action === "earlier" ? id : other;
        const last = first === id ? other : id;
        this.sql.exec(
          "UPDATE photos SET position=? WHERE id=?",
          positions[0].position,
          first,
        );
        this.sql.exec(
          "UPDATE photos SET position=? WHERE id=?",
          positions[1].position,
          last,
        );
      } else if (action === "publish" || action === "draft") {
        const live = action === "publish" ? 1 : 0;
        const json = JSON.stringify(metadata);
        if (!id) {
          const key = crypto.randomUUID().replaceAll("-", "");
          if (operation)
            this.ctx.storage.kv.put("draftReceipts", [
              ...state.receipts.slice(-199),
              restoreSource
                ? [operation, key, restoreSource]
                : [operation, key],
            ]);
          this.sql.exec(
            "INSERT INTO photos VALUES (?,(SELECT COALESCE(MAX(position),-1)+1 FROM photos),?,?,?,?)",
            key,
            live,
            json,
            image,
            thumb,
          );
        } else {
          if (image) {
            this.sql.exec(
              "UPDATE photos SET id=?,live=?,details=?,image=?,thumb=? WHERE id=?",
              crypto.randomUUID().replaceAll("-", ""),
              live,
              json,
              image,
              thumb,
              id,
            );
          } else
            this.sql.exec(
              "UPDATE photos SET live=?,details=? WHERE id=?",
              live,
              json,
              id,
            );
        }
      } else return { error: 400 };
      this.ctx.storage.kv.put("revision", state.revision + 1);
      return this.list(true);
    });
  }
}

export async function gallery(request, env, account, token) {
  const url = new URL(request.url);
  const match = url.pathname.match(
    /^\/api\/gallery\/(public|owner)(?:\/([a-f0-9]{32})(\/thumb)?)?$/,
  );
  if (!match || url.search) return blocked(404);
  const [, scope, key, small] = match;
  const owner = scope === "owner";
  const headers = request.headers;
  if (!env.GALLERY) return blocked(503);
  const library = env.GALLERY.getByName("portfolio");
  if (owner) {
    if (!token || !(await account.stateFor(token)).expires) return blocked(401);
    if (![null, "same-origin"].includes(headers.get("Sec-Fetch-Site")))
      return blocked();
  }
  if (request.method === "GET") {
    let response;
    if (key) {
      const bytes = await library.image(key, !!small, owner);
      if (!bytes) return blocked(404);
      response = new Response(bytes, {
        headers: { "Content-Type": "image/jpeg" },
      });
    } else response = Response.json(await library.list(owner));
    if (owner) return secure(response);
    response.headers.set("X-Content-Type-Options", "nosniff");
    response.headers.set("Cache-Control", "no-store");
    response.headers.set("Access-Control-Allow-Origin", portfolio);
    response.headers.set("Cross-Origin-Resource-Policy", "cross-origin");
    response.headers.set(
      "Content-Security-Policy",
      "default-src 'none'; frame-ancestors 'none'",
    );
    return response;
  }
  if (
    !owner ||
    key ||
    request.method !== "POST" ||
    headers.get("Origin") !== url.origin ||
    headers.get("X-Will-Intent") !== "gallery" ||
    !headers.get("Content-Type")?.startsWith("multipart/form-data;")
  )
    return blocked();
  const size = Number(headers.get("Content-Length"));
  if (!size || size > 1700000) return blocked(413);
  let form;
  try {
    form = await request.formData();
  } catch {
    return blocked(400);
  }
  const action = form.get("action"),
    id = form.get("id"),
    revision = form.get("revision");
  if (
    typeof id !== "string" ||
    (id && !idPattern.test(id)) ||
    typeof action !== "string" ||
    typeof revision !== "string"
  )
    return blocked(400);
  const operation = form.get("operation");
  if (
    operation !== null &&
    (typeof operation !== "string" ||
      !idPattern.test(operation) ||
      action !== "draft" ||
      id)
  )
    return blocked(400);
  const restoreSource = form.get("restoreSource");
  if (
    restoreSource !== null &&
    (!operation ||
      typeof restoreSource !== "string" ||
      !idPattern.test(restoreSource))
  )
    return blocked(400);
  const selection = form.getAll("selection");
  if (selection.length && action !== "publishSet") return blocked(400);
  const edit = ["draft", "publish"].includes(action);
  const metadata = edit ? details(form) : null;
  if (edit && !metadata) return blocked(400);
  let image, thumb;
  if (form.has("image") || form.has("thumb")) {
    const file = form.get("image"),
      preview = form.get("thumb");
    if (
      !edit ||
      !(file instanceof Blob) ||
      !(preview instanceof Blob) ||
      file.size > 1500000 ||
      preview.size > 90000
    )
      return blocked(400);
    image = await file.arrayBuffer();
    thumb = await preview.arrayBuffer();
    if (!jpeg(image, 2400) || !jpeg(thumb, 400)) return blocked(415);
  }
  const auth = await account.galleryAccess(token);
  if (!auth) return blocked(401);
  const result = await library.change({
    action,
    revision,
    id,
    metadata,
    image,
    thumb,
    fresh: auth.fresh,
    operation,
    restoreSource,
    selection,
  });
  return result.error ? blocked(result.error) : secure(Response.json(result));
}
