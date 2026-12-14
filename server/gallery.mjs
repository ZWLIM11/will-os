import { DurableObject } from "cloudflare:workers";
import { secure, blocked } from "./private.mjs";

const portfolio = "https://me-myself.limziwei2004.workers.dev";
const limit = 100;
const idPattern = /^[a-f0-9]{32}$/;

// Only accept bounded canvas JPEGs. Reject comments, EXIF, XMP and other
// application segments apart from the short, unextended JFIF header.
function jpeg(buffer, maxSide) {
  const b = new Uint8Array(buffer);
  if (b[0] !== 255 || b[1] !== 216 || b.at(-2) !== 255 || b.at(-1) !== 217)
    return false;
  const word = (i) => b[i] * 256 + b[i + 1];
  let frame = false,
    scan = false;
  for (let i = 2; i < b.length - 2;) {
    if (b[i++] !== 255) return false;
    const marker = b[i++];
    if (scan && (marker === 0 || (marker >= 208 && marker <= 215))) {
      i = b.indexOf(255, i);
      if (i < 0) return false;
      continue;
    }
    const size = word(i);
    if (!Number.isInteger(size) || size < 2 || i + size > b.length - 2)
      return false;
    if (marker === 224) {
      if (
        size !== 16 ||
        word(i + 2) !== 0x4a46 ||
        word(i + 4) !== 0x4946 ||
        b[i + 6] ||
        word(i + 14)
      )
        return false;
    } else if (marker === 192 || marker === 194) {
      if (
        frame ||
        size < 11 ||
        !word(i + 3) ||
        !word(i + 5) ||
        Math.max(word(i + 3), word(i + 5)) > maxSide
      )
        return false;
      frame = true;
    } else if (marker === 218) {
      if (!frame || size < 8) return false;
      scan = true;
    } else if (![196, 219, 221].includes(marker)) return false;
    i += size;
    if (marker === 218) {
      i = b.indexOf(255, i);
      if (i < 0) return false;
    }
  }
  return frame && scan;
}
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
      ? { photos, revision: this.ctx.storage.kv.get("revision") ?? 0, limit }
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
  change({ revision, action, id, metadata, image, thumb, fresh }) {
    return this.ctx.storage.transactionSync(() => {
      const state = this.list(true);
      if (revision !== String(state.revision)) return { error: 409 };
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
  });
  return result.error ? blocked(result.error) : secure(Response.json(result));
}
