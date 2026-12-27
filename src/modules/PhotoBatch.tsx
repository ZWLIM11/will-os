import { PhotoPreview } from "../components/PhotoPreview";
import { CatalogueCheck, Thumb } from "./PhotoCheck";
import { uploadStatus } from "./restoreStatus";
import PhotoRecovery from "./PhotoRecovery";
import { useState, useEffect, useRef } from "react";
import { preparePhoto } from "./galleryImages";
import type { Row } from "../database/store";
import type { Library } from "./Gallery";
import { useFresh } from "../app/Session";

const url = "/api/gallery/owner";
const categories = ["Nature", "City", "Street", "Travel", "Food"];
const labels = { title: 90, alt: 240, caption: 500 };
type Item = {
  key: string;
  source: File | Row;
  title: string;
  alt: string;
  caption: string;
  category: string;
  prepared?: Awaited<ReturnType<typeof preparePhoto>>;
  error?: string;
  selected: boolean;
  unknown?: number;
  removed?: boolean;
  recovered?: string;
  restoreSource?: string;
};

function blob(source: File | Row) {
  if (source instanceof File) return source;
  const file = source.v.file;
  if (!/^data:image\/(jpeg|png|webp);base64,/.test(file))
    throw Error("Invalid archive photo.");
  const [header, raw] = file.split(",");
  return new Blob([Uint8Array.from(atob(raw), (c) => c.charCodeAt(0))], {
    type: header.slice(5, -7),
  });
}
async function send(body: FormData) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "X-Will-Intent": "gallery" },
    body,
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw Error(String(response.status));
  return (await response.json()) as Library;
}
function reason(e: unknown) {
  const code = e instanceof Error ? e.message : "";
  if (code === "409")
    return "Gallery changed. Check the catalogue, review and try again.";
  if (["401", "428", "403"].includes(code))
    return "Sign in again or verify access and review the catalogue.";
  if (code === "413") return "Check the remaining space and file size.";
  if (["400", "415"].includes(code))
    return "Review this image and its details.";
  return "Outcome unknown. Check the catalogue before retrying.";
}

export default function PhotoBatch({
  library,
  archive,
  locked,
  wait,
  update,
}: {
  library?: Library;
  archive: Row[];
  locked: boolean;
  wait: (b: boolean) => void;
  update: (l: Library) => void;
}) {
  const [items, set] = useState<Item[]>([]),
    [msg, say] = useState(""),
    [archiveIds, choose] = useState<string[]>([]),
    [selected, pick] = useState<string[]>([]),
    [review, preview] = useState<number>(),
    [loaded, seen] = useState<string[]>([]);
  const [working, workingOn] = useState(false);
  const stop = useRef(false),
    verify = useFresh();
  useEffect(
    () => () => {
      stop.current = true;
    },
    [],
  );
  const [shown, reveal] = useState("");
  const unresolved = items.some((i) => i.unknown !== undefined);
  const pending = items.filter((i) => i.selected);
  const remaining = library ? library.limit - library.photos.length : 0;
  const drafts = library?.photos.filter((p) => !p.published) || [];
  const publicSet = drafts.filter((p) => selected.includes(p.id));
  // Never include a hidden, unresolved upload in the swipe sequence.
  const previews = items.flatMap((item, i) =>
    item.prepared && (!unresolved || item.key === shown)
      ? [
          {
            id: item.key,
            title: item.title || "Photo " + (i + 1),
            alt: item.alt,
            source: item.prepared.image,
          },
        ]
      : [],
  );
  const publications = publicSet.map((p) => ({
    id: p.id,
    title: p.title,
    alt: p.alt,
    source: url + "/" + p.id,
  }));
  const reviewing = review !== undefined && review === library?.revision;
  function patch(key: string, fields: Partial<Item>) {
    set((all) => all.map((i) => (i.key === key ? { ...i, ...fields } : i)));
  }
  async function prepare(queue: Item[]) {
    stop.current = false;
    workingOn(true);
    wait(true);
    try {
      for (const [index, item] of queue.entries()) {
        if (stop.current) break;
        say("Preparing " + (index + 1) + " of " + queue.length);
        try {
          const prepared = await preparePhoto(blob(item.source));
          patch(item.key, { prepared, error: undefined, selected: true });
        } catch (e) {
          patch(item.key, {
            error:
              e instanceof Error ? e.message : "Could not prepare this photo.",
            selected: false,
          });
        }
      }
      say(
        stop.current
          ? "Stopped. Unprepared items can be retried."
          : "Review the prepared copies. Nothing has been uploaded.",
      );
    } finally {
      workingOn(false);
      wait(false);
    }
  }
  function add(list: (File | Row)[]) {
    if (!list.length) return;
    if (items.length + list.length > 10) {
      say("Choose up to ten photos in total.");
      return;
    }
    const queue = list.map((source) => ({
      key: crypto.randomUUID().replaceAll("-", ""),
      source,
      title: "",
      alt: "",
      caption: "",
      category: "Nature",
      selected: false,
    }));
    set([...items, ...queue]);
    choose([]);
    void prepare(queue);
  }
  function move(index: number, by: number) {
    const next = [...items];
    next.splice(index + by, 0, ...next.splice(index, 1));
    set(next);
    say("Moved photo to position " + (index + by + 1));
  }
  async function reload() {
    wait(true);
    try {
      const r = await fetch(url, {
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
      if (!r.ok) throw Error();
      const state: Library = await r.json();
      update(state);
      pick([]);
      preview(undefined);
      reveal("");
      let found = 0;
      const next: Item[] = [];
      for (const i of items) {
        if (i.unknown === undefined) {
          next.push(i);
          continue;
        }
        const outcome = uploadStatus(state, i.unknown, i.key);
        if (outcome === "found") {
          found++;
          continue;
        }
        if (outcome === "removed" || i.removed) {
          next.push({
            ...i,
            removed: true,
            selected: false,
            error:
              "This draft was removed. Stage a new private copy only if you want it back.",
          });
        } else if (outcome === "retry") {
          next.push({
            ...i,
            unknown: undefined,
            error:
              "Not saved. Review before retrying. Retry uses the same upload ID.",
          });
        } else
          next.push({
            ...i,
            error:
              "Receipt history unavailable. Compare the catalogue before uploading again.",
          });
      }
      set(next);
      say(
        "Catalogue checked. " +
          (found
            ? "Found in catalogue · " +
              found +
              ". Confirmed uploads left the queue. "
            : "") +
          "Review the hosted list before continuing.",
      );
    } catch {
      say(
        unresolved
          ? "Catalogue check unavailable. Upload outcome unknown. Check your connection, then select Check catalogue again."
          : "Could not check the gallery. Check sign-in and connection.",
      );
    } finally {
      workingOn(false);
      wait(false);
    }
  }
  async function upload() {
    if (
      !library ||
      !pending.length ||
      pending.some((i) => i.unknown !== undefined) ||
      pending.length > remaining ||
      !confirm(
        "Upload " +
          pending.length +
          " reviewed copies and their details to Cloudflare as private drafts? Nothing will be published.",
      )
    )
      return;
    stop.current = false;
    workingOn(true);
    wait(true);
    let state = library,
      count = 0;
    try {
      for (const item of pending) {
        if (stop.current || !item.prepared) break;
        const body = new FormData();
        body.set("revision", String(state.revision));
        body.set("action", "draft");
        body.set("operation", item.key);
        if (item.restoreSource) body.set("restoreSource", item.restoreSource);
        body.set("id", "");
        for (const field of ["title", "alt", "category", "caption"] as const)
          body.set(field, item[field].trim());
        body.set("image", item.prepared.image, "photo.jpg");
        body.set("thumb", item.prepared.thumb, "preview.jpg");
        say("Uploading draft " + (count + 1) + " of " + pending.length);
        try {
          const next = await send(body);
          if (uploadStatus(next, state.revision, item.key) !== "found")
            throw Error("unknown");
          state = next;
          update(state);
          count++;
          set((list) => list.filter((i) => i.key !== item.key));
        } catch (e) {
          reveal("");
          const error = reason(e);
          patch(item.key, {
            error,
            unknown: error.startsWith("Outcome") ? state.revision : undefined,
          });
          say(
            count +
              " confirmed. " +
              error +
              " Remaining photos were not attempted.",
          );
          return;
        }
      }
      say(
        count +
          (count === 1 ? " private draft saved." : " private drafts saved.") +
          " Review before publishing.",
      );
    } finally {
      workingOn(false);
      wait(false);
    }
  }
  async function publish() {
    if (
      !reviewing ||
      !library ||
      !publicSet.length ||
      !confirm(
        "Publish these " +
          publicSet.length +
          " reviewed photos and their details on Me-Myself? Visitors can keep copies.",
      )
    )
      return;
    wait(true);
    try {
      const body = new FormData();
      body.set("action", "publishSet");
      body.set("id", "");
      body.set("revision", String(library.revision));
      publicSet.forEach((p) => body.append("selection", p.id));
      let result;
      try {
        result = await send(body);
      } catch (e) {
        if (
          !(e instanceof Error) ||
          e.message !== "428" ||
          !(await verify("Publish selected drafts"))
        )
          throw e;
        result = await send(body);
      }
      update(result);
      pick([]);
      say(
        publicSet.length +
          " photos published. Open the public gallery to check the result.",
      );
    } catch (e) {
      say(reason(e));
    } finally {
      preview(undefined);
      workingOn(false);
      wait(false);
    }
  }
  return (
    <details className="photo-batch">
      <summary>Prepare a batch or publish drafts</summary>
      <p>
        Up to 10 photos. We prepare one copy at a time on this device. Check
        visible faces, addresses and places. Removing metadata cannot hide
        what’s in a photo.
      </p>
      <p role="status">{msg}</p>
      {locked && !working && (
        <p>Finish the current gallery action before starting another.</p>
      )}
      {working && (
        <button
          onClick={() => {
            stop.current = true;
          }}
        >
          Stop after this photo
        </button>
      )}
      <fieldset disabled={locked}>
        <legend>Local review · {items.length} of 10</legend>
        <label>
          Add files to batch
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              add(Array.from(e.target.files || []));
              e.target.value = "";
            }}
          />
        </label>
        {archive.length > 0 && (
          <details>
            <summary>Pick archive photos</summary>
            {archive.map((r) => (
              <label className="row" key={r.id}>
                <input
                  type="checkbox"
                  checked={archiveIds.includes(r.id)}
                  onChange={(e) =>
                    choose(
                      e.target.checked
                        ? [...archiveIds, r.id]
                        : archiveIds.filter((id) => id !== r.id),
                    )
                  }
                />
                {r.v.title}
              </label>
            ))}
            <button
              disabled={!archiveIds.length}
              onClick={() =>
                add(archive.filter((r) => archiveIds.includes(r.id)))
              }
            >
              Prepare selected archive photos
            </button>
          </details>
        )}
        {items.length > 0 && (
          <>
            <label>
              Apply category to selected photos
              <select
                value=""
                disabled={!pending.length}
                onChange={(e) => {
                  const category = e.target.value;
                  set(items.map((i) => (i.selected ? { ...i, category } : i)));
                }}
              >
                <option value="" disabled>
                  Choose category
                </option>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            {items.map((item, index) => (
              <article
                className="queue-review"
                key={item.key}
                aria-label={"Batch photo " + (index + 1)}
              >
                <h3>Photo {index + 1}</h3>
                {item.recovered && <p>{item.recovered}</p>}
                {item.error && <p role="alert">{item.error}</p>}
                {item.unknown !== undefined && library && (
                  <>
                    <strong>
                      {item.removed
                        ? "Draft removed"
                        : "Upload outcome unknown"}
                    </strong>
                    <CatalogueCheck library={library} check={reload} />
                    {item.removed && (
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            !confirm(
                              "Stage another private copy for review? Nothing will be uploaded.",
                            )
                          )
                            return;
                          patch(item.key, {
                            key: crypto.randomUUID().replaceAll("-", ""),
                            unknown: undefined,
                            removed: false,
                            error: undefined,
                            selected: false,
                          });
                          say(
                            "Staged locally. Select and review before uploading.",
                          );
                        }}
                      >
                        Stage new private copy
                      </button>
                    )}
                  </>
                )}
                {unresolved && (
                  <button
                    type="button"
                    aria-expanded={shown === item.key}
                    onClick={() => reveal(shown === item.key ? "" : item.key)}
                  >
                    {shown === item.key
                      ? "Hide private preview"
                      : "Reveal private preview"}{" "}
                    · {index + 1}
                  </button>
                )}
                {(!unresolved || shown === item.key) &&
                  (item.prepared ? (
                    <div className="photo-editor">
                      <div>
                        <PhotoPreview photos={previews} id={item.key}>
                          <Thumb image={item.prepared.thumb} />
                        </PhotoPreview>

                        <small>
                          JPEG ·{" "}
                          {Math.ceil(
                            (item.prepared.image.size +
                              item.prepared.thumb.size) /
                              1000,
                          )}{" "}
                          KB including thumbnail
                        </small>
                        <label className="row">
                          <input
                            type="checkbox"
                            checked={item.selected}
                            onChange={(e) =>
                              patch(item.key, { selected: e.target.checked })
                            }
                          />
                          Include draft {index + 1}
                        </label>
                      </div>
                      <div>
                        {(["title", "alt", "caption"] as const).map((f) => (
                          <label key={f}>
                            Photo {index + 1}{" "}
                            {f === "alt"
                              ? "alt text"
                              : f === "caption"
                                ? "caption (optional)"
                                : f}
                            <input
                              maxLength={labels[f]}
                              value={item[f]}
                              onChange={(e) =>
                                patch(item.key, { [f]: e.target.value })
                              }
                            />
                          </label>
                        ))}
                        <label>
                          Photo {index + 1} category
                          <select
                            value={item.category}
                            onChange={(e) =>
                              patch(item.key, { category: e.target.value })
                            }
                          >
                            {categories.map((c) => (
                              <option key={c}>{c}</option>
                            ))}
                          </select>
                        </label>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => prepare([item])}>
                      Retry preparation
                    </button>
                  ))}
                <div className="row">
                  <button disabled={!index} onClick={() => move(index, -1)}>
                    Up
                  </button>
                  <button
                    disabled={index === items.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    Down
                  </button>
                  <button onClick={() => set(items.filter((i) => i !== item))}>
                    Remove from queue
                  </button>
                </div>
              </article>
            ))}
            <p>
              {pending.length} selected ·{" "}
              {library
                ? remaining + " gallery spaces available"
                : "Local preview only"}
              . Enter a title and descriptive alt text for each photo.
            </p>
            <div className="row upload-actions">
              <button
                disabled={
                  !library?.receipts ||
                  pending.length === 0 ||
                  pending.length > remaining ||
                  pending.some(
                    (i) =>
                      !i.title.trim() ||
                      !i.alt.trim() ||
                      i.unknown !== undefined,
                  )
                }
                onClick={upload}
              >
                Upload private drafts
              </button>
              <button
                onClick={() => {
                  set([]);
                  say("Queue cleared. No hosted photos changed.");
                }}
              >
                Clear local queue
              </button>
            </div>
          </>
        )}
      </fieldset>
      {library && (
        <fieldset disabled={locked}>
          <legend>Cloudflare drafts</legend>
          <details>
            <summary>Lost an upload after closing this tab?</summary>
            <p>
              Closing or locking clears the local queue. Without the upload ID
              we can’t confirm the outcome. Compare the catalogue before
              uploading again. Checking only reads the hosted list.
            </p>
            <CatalogueCheck library={library} check={reload} lost />
          </details>
          <button onClick={reload}>Check catalogue</button>
          <p>
            Choose up to ten hosted drafts. Publication follows gallery order.
            Use the controls under Gallery order to change it.
          </p>
          {drafts.map((p) => (
            <label key={p.id} className="row">
              <input
                type="checkbox"
                checked={selected.includes(p.id)}
                disabled={!selected.includes(p.id) && selected.length >= 10}
                onChange={(e) => {
                  preview(undefined);
                  pick(
                    e.target.checked
                      ? [...selected, p.id]
                      : selected.filter((id) => id !== p.id),
                  );
                }}
              />
              Select draft · {p.title}
            </label>
          ))}
          {reviewing ? (
            <>
              <h3>Public preview</h3>
              {publicSet.map((p) => (
                <article key={p.id}>
                  <PhotoPreview photos={publications} id={p.id}>
                    <img
                      className="batch-image"
                      src={url + "/" + p.id}
                      alt={p.alt}
                      onLoad={() => seen((list) => [...list, p.id])}
                    />
                  </PhotoPreview>
                  <h3>{p.title}</h3>
                  <p>
                    {p.category} · {p.caption}
                  </p>
                  <p>Alt text · {p.alt}</p>
                </article>
              ))}
              <div className="row upload-actions">
                <button
                  disabled={!publicSet.every((p) => loaded.includes(p.id))}
                  onClick={publish}
                >
                  Publish reviewed drafts
                </button>
                <button onClick={() => preview(undefined)}>
                  Cancel publication
                </button>
              </div>
            </>
          ) : (
            <button
              disabled={!publicSet.length}
              onClick={() => {
                seen([]);
                preview(library.revision);
              }}
            >
              Review publication
            </button>
          )}
        </fieldset>
      )}
      {library && (
        <PhotoRecovery
          library={library}
          check={reload}
          locked={locked}
          wait={wait}
          empty={!items.length}
          stage={(photos) => {
            say("");
            set(
              photos.map((p) => ({
                ...p,
                source: new File([p.prepared.image], "recovered.jpg", {
                  type: "image/jpeg",
                }),
                selected: false,
                key: crypto.randomUUID().replaceAll("-", ""),
                restoreSource: p.id,
                recovered:
                  "Previously " +
                  (p.published ? "public" : "private") +
                  " · position " +
                  (p.position + 1) +
                  " · " +
                  p.id,
              })),
            );
          }}
        />
      )}
    </details>
  );
}
