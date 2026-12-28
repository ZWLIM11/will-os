import { PhotoPreview } from "../components/PhotoPreview";
import { GalleryDecision, type GalleryReview } from "./GalleryDecision";
import { asOptions, SelectField } from "../components/Pickers";
import PhotoBatch from "./PhotoBatch";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowDown, ImagePlus, ExternalLink } from "lucide-react";
import { useHostedOwner, useFresh } from "../app/Session";
import { useRows } from "../database/store";
import { identityPath, canonical } from "../../design/v1.mjs";
import { usePref } from "../app/prefs";
import { preparePhoto } from "./galleryImages";
import "./gallery.css";

import { PhotoStudio, type PhotoTarget } from "./PhotoStudio";
import { blob, saveGalleryCopy, url as api } from "./galleryDraft";
const empty = { title: "", alt: "", category: "Nature", caption: "" };
type Photo = typeof empty & { id: string; published: boolean };
export type Library = {
  receipts?: [string, string, string?][];
  revision: number;
  photos: Photo[];
  limit: number;
};
type Action = "publish" | "draft" | "hide" | "delete" | "earlier" | "later";
const failures: Record<number, string> = {
  400: "Check the photo, title and alt text.",
  401: "Sign in again to manage the gallery.",
  403: "Reopen the gallery from your signed-in workspace.",
  409: "The gallery changed in another tab. Reload the list and review your edits.",
  413: "The gallery or image is too large. Remove a draft or choose a smaller file.",
  415: "This image could not be verified. Try a different photo.",
  428: "Confirm your password to continue.",
};
export default function Gallery() {
  const online = useHostedOwner();
  const verify = useFresh();
  const theme = canonical(usePref("theme", "Dark"));
  const archive = useRows("photo");
  const [target, open] = useState<PhotoTarget>();
  const [library, setLibrary] = useState<Library>();
  const [editing, select] = useState<Photo>();
  const [fields, change] = useState(empty);
  const [local, setLocal] =
    useState<Awaited<ReturnType<typeof preparePhoto>>>();
  const [preview, show] = useState("");
  const [busy, wait] = useState(false);
  const [badFile, rejectFile] = useState(false);
  const [message, say] = useState("");
  const [error, report] = useState("");
  const editor = useRef<HTMLHeadingElement>(null);
  const [reload, refresh] = useState(0);
  const [review, setReview] = useState<GalleryReview>();
  const actionBar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!online) return;
    const abort = new AbortController();
    fetch(api, { cache: "no-store", signal: abort.signal, redirect: "error" })
      .then(async (r) => {
        if (!r.ok) throw Error();
        const data = await r.json();
        if (!abort.signal.aborted) setLibrary(data);
      })
      .catch(() => {
        if (!abort.signal.aborted)
          report(
            "Couldn’t load your gallery. Check your connection and try again.",
          );
      });
    return () => abort.abort();
  }, [online, reload]);
  useEffect(() => {
    if (!local) {
      show("");
      return;
    }
    const url = URL.createObjectURL(local.image);
    show(url);
    return () => URL.revokeObjectURL(url);
  }, [local]);
  function reset(photo?: Photo) {
    rejectFile(false);
    select(photo);
    change(
      photo
        ? {
            title: photo.title,
            alt: photo.alt,
            category: photo.category,
            caption: photo.caption,
          }
        : empty,
    );
    setLocal(undefined);
    show("");
    say("");
    report("");
  }
  const dirty =
    !!local ||
    Object.entries(fields).some(
      ([key, value]) => value !== (editing || empty)[key as keyof typeof empty],
    );
  function discard(after: () => void) {
    if (!dirty) {
      after();
      return;
    }
    setReview({
      title: "Discard gallery changes?",
      detail: "Your unsaved photo and edits will be removed from this editor.",
      confirmLabel: "Discard changes",
      confirm: after,
    });
  }
  function requestSave(action: "draft" | "publish") {
    if (!online || !library || busy || badFile) return;
    if (!fields.title.trim() || !fields.alt.trim() || (!editing && !local)) {
      report("Choose a photo and enter a title and alt text.");
      return;
    }
    setReview(
      action === "draft"
        ? {
            title: "Save a private draft?",
            detail:
              "The processed photo and its details will be saved privately on Cloudflare.",
            confirmLabel: "Save private draft",
            confirm: () => void mutate("draft", editing),
          }
        : {
            title: "Publish this photo?",
            detail:
              "The photo, title, category, alt text and caption will be public on Me-Myself. Anyone can view or save a copy.",
            confirmLabel: "Confirm publication",
            confirm: () => void mutate("publish", editing),
          },
    );
  }
  function showActions() {
    const bar = actionBar.current;
    if (!bar) return;
    bar.focus({ preventScroll: true });
    const viewport = window.visualViewport;
    if (viewport?.scale === 1 && window.innerHeight - viewport.height >= 64) {
      window.scrollBy({
        top: bar.getBoundingClientRect().top - viewport.offsetTop - 10,
        behavior: "instant",
      });
    } else {
      bar.scrollIntoView({ block: "center", behavior: "instant" });
    }
  }
  async function prepare(file: Blob) {
    wait(true);
    report("");
    say("");
    try {
      setLocal(await preparePhoto(file));
      rejectFile(false);
    } catch (e) {
      rejectFile(true);
      report(e instanceof Error ? e.message : "Choose another photo.");
    } finally {
      wait(false);
    }
  }
  async function mutate(action: Action, photo?: Photo) {
    if (
      !online ||
      !library ||
      busy ||
      (badFile && (action === "draft" || action === "publish"))
    )
      return;
    const save = action === "publish" || action === "draft";
    if (
      save &&
      (!fields.title.trim() || !fields.alt.trim() || (!photo && !local))
    ) {
      report("Choose a photo and enter a title and alt text.");
      return;
    }
    if (
      action === "delete" &&
      !confirm(
        "Delete “" +
          photo?.title +
          "” from the gallery and its cloud storage? Your private archive will stay unchanged.",
      )
    )
      return;
    if (
      action === "hide" &&
      !confirm("Remove this photo from public view and keep a private draft?")
    )
      return;
    const body = new FormData();
    body.set("action", action);
    body.set("revision", String(library.revision));
    body.set("id", photo?.id || "");
    if (save) {
      for (const [name, value] of Object.entries(fields)) body.set(name, value);
      if (local) {
        body.set("image", local.image, "photo.jpg");
        body.set("thumb", local.thumb, "preview.jpg");
      }
    }
    wait(true);
    report("");
    say("");
    try {
      const send = () =>
        fetch(api, {
          method: "POST",
          headers: { "X-Will-Intent": "gallery" },
          body,
          redirect: "error",
          cache: "no-store",
          signal: AbortSignal.timeout(30000),
        });
      let result = await send();
      if (
        result.status === 428 &&
        (await verify("Confirm this gallery change"))
      )
        result = await send();
      if (!result.ok) {
        report(
          failures[result.status] ||
            "Couldn’t save. Reload the gallery to check the result.",
        );
        return;
      }
      setLibrary(await result.json());
      if (save || editing?.id === photo?.id) reset();
      say(
        {
          publish: "Published on Me-Myself.",
          draft: "Private draft saved.",
          hide: "Unpublished. Saved as a private draft.",
          delete: "Photo removed from the gallery.",
          earlier: "Moved earlier.",
          later: "Moved later.",
        }[action],
      );
    } catch {
      report("Connection interrupted. Reload the gallery to check the result.");
    } finally {
      wait(false);
    }
  }
  function editPhoto(id: string) {
    const photo = library?.photos.find((p) => p.id === id);
    if (!online || !library || !photo || busy) return;
    // Keep the revision captured alongside the source. Never rebase an edit
    // over another device's changes or send the source ID as a write target.
    let revision = library.revision;
    open({
      destination: "Gallery",
      load: async (signal) => {
        const response = await fetch(api + "/" + photo.id, {
          signal,
          cache: "no-store",
          redirect: "error",
        });
        if (!response.ok) throw Error();
        return response.blob();
      },
      save: async (file, operation) => {
        const { state, id } = await saveGalleryCopy(
          photo,
          revision,
          file,
          operation,
        );
        revision = state.revision;
        setLibrary(state);
        return id;
      },
    });
  }
  const source = preview || (editing ? api + "/" + editing.id : "");
  const photos =
    library?.photos.map((p) => ({
      id: p.id,
      title: p.title,
      alt: p.alt,
      source: api + "/" + p.id,
    })) || [];
  const published = library?.photos.filter((p) => p.published).length || 0;
  return (
    <div className="photo-manager">
      {target && <PhotoStudio target={target} close={() => open(undefined)} />}
      {review && (
        <GalleryDecision review={review} dismiss={() => setReview(undefined)} />
      )}
      <div className="between">
        <p>
          {library
            ? published +
              " published · " +
              (library.photos.length - published) +
              (library.photos.length - published === 1
                ? " draft · "
                : " drafts · ") +
              library.photos.length +
              " of " +
              library.limit +
              " photos"
            : online
              ? "Me-Myself photography"
              : "Local preview"}
        </p>
        <a
          href={identityPath("#photography", theme)}
          target="_blank"
          rel="noopener noreferrer"
        >
          View public gallery <ExternalLink size={16} />
        </a>
      </div>
      {!online && (
        <p>
          Preview photos here. To save or publish, open Gallery Manager in the
          signed-in WILL OS website.
        </p>
      )}
      <PhotoBatch
        library={library}
        archive={archive}
        locked={busy || dirty}
        wait={wait}
        update={setLibrary}
      />
      <section>
        <h2 ref={editor} tabIndex={-1}>
          {editing ? "Edit photo" : "Add a photo"}
        </h2>
        <div className="photo-editor single-photo-editor">
          <div className="photo-source">
            <div className="photo-proof">
              {source ? (
                <PhotoPreview
                  id="editor"
                  photos={[
                    {
                      id: "editor",
                      source,
                      alt: fields.alt,
                      title: fields.title || "Selected photo",
                    },
                  ]}
                >
                  <img
                    src={source}
                    alt={fields.alt || "Preview of selected photo"}
                  />
                </PhotoPreview>
              ) : (
                <>
                  <ImagePlus size={36} />
                  <span>Photo preview</span>
                </>
              )}
            </div>
            <label>
              {source ? "Replace photo" : "Choose a file"}
              <input
                type="file"
                disabled={busy}
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => {
                  const f = event.target.files?.[0];
                  event.target.value = "";
                  if (f) void prepare(f);
                }}
              />
            </label>
            {archive.length > 0 && (
              <label>
                Or choose from Private Archive
                <select
                  value=""
                  disabled={busy}
                  onChange={(e) => {
                    const row = archive[+e.target.value];
                    if (
                      !row ||
                      !/^data:image\/(jpeg|png|webp);base64,/.test(row.v.file)
                    )
                      return;
                    try {
                      void prepare(blob(row));
                    } catch {
                      report("Choose another archive image.");
                    }
                  }}
                >
                  <option disabled value="">
                    Select a photo
                  </option>
                  {archive.map((r, i) => (
                    <option key={r.id} value={i}>
                      {r.v.title} · {r.v.date}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {(source || badFile) && (
              <button
                type="button"
                className="jump-gallery-actions"
                onClick={showActions}
              >
                Go to photo actions
              </button>
            )}
            <p>
              JPEG, PNG or WebP up to 20 MB. We prepare a JPEG copy up to 2,400
              px without the original filename or camera metadata. Transparent
              areas become white.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              requestSave("publish");
            }}
          >
            <label>
              Title
              <input
                required
                disabled={busy}
                maxLength={90}
                value={fields.title}
                onChange={(e) => change({ ...fields, title: e.target.value })}
              />
            </label>
            <SelectField
              label="Category"
              disabled={busy}
              value={fields.category}
              change={(category) => change({ ...fields, category })}
              options={asOptions([
                "Nature",
                "City",
                "Street",
                "Travel",
                "Food",
              ])}
            />
            <label>
              Alt text
              <input
                required
                disabled={busy}
                placeholder="Describe what’s visible in the photo"
                maxLength={240}
                value={fields.alt}
                onChange={(e) => change({ ...fields, alt: e.target.value })}
              />
            </label>
            <label>
              Caption (optional)
              <textarea
                disabled={busy}
                maxLength={500}
                rows={3}
                value={fields.caption}
                onChange={(e) => change({ ...fields, caption: e.target.value })}
              />
            </label>
            <p>
              Drafts are private on Cloudflare. Check faces, addresses and other
              identifying details before publishing.
            </p>
            <div
              className="row upload-actions"
              role="group"
              aria-label="Photo actions"
              ref={actionBar}
              tabIndex={-1}
            >
              {!editing?.published && (
                <button
                  type="button"
                  disabled={!library || busy || badFile}
                  onClick={() => requestSave("draft")}
                >
                  Save draft
                </button>
              )}
              <button
                className="primary"
                disabled={!library || busy || badFile}
              >
                {editing?.published ? "Publish changes" : "Publish photo"}
              </button>
              {(editing || dirty || badFile) && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => discard(reset)}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </section>
      <div role="status">{busy ? "Working…" : message}</div>
      {error && (
        <div role="alert">
          {error}{" "}
          {online && (
            <button
              disabled={busy}
              onClick={() => {
                discard(() => {
                  reset();
                  setLibrary(undefined);
                  refresh((x) => x + 1);
                });
              }}
            >
              Reload gallery
            </button>
          )}
        </div>
      )}
      {library && (
        <section>
          <h2>Gallery order</h2>
          <p>
            {library.photos.length
              ? "The first published photo opens the gallery. Move photos to change the order."
              : "No gallery photos yet. Start with a private draft or publish your first photo."}
          </p>
          {library.photos.map((p, i) => (
            <article className="photo-entry" key={p.id} aria-label={p.title}>
              <PhotoPreview
                id={p.id}
                photos={photos}
                onEdit={busy ? undefined : editPhoto}
              >
                <img
                  src={api + "/" + p.id + "/thumb"}
                  loading="lazy"
                  alt={p.alt}
                />
              </PhotoPreview>
              <div>
                <small>
                  {p.published ? "Published" : "Private draft"} · {p.category}
                </small>
                <h3>{p.title}</h3>
                <div className="row">
                  <button
                    disabled={busy}
                    onClick={() => {
                      discard(() => {
                        reset(p);
                        editor.current?.focus();
                        editor.current?.scrollIntoView({ block: "center" });
                      });
                    }}
                  >
                    Edit
                  </button>
                  <button disabled={busy} onClick={() => editPhoto(p.id)}>
                    Edit in Creative Studio
                  </button>
                  <button
                    disabled={busy || dirty || i === 0}
                    aria-label="Move earlier"
                    onClick={() => mutate("earlier", p)}
                  >
                    <ArrowUp size={18} />
                  </button>
                  <button
                    disabled={busy || dirty || i === library.photos.length - 1}
                    aria-label="Move later"
                    onClick={() => mutate("later", p)}
                  >
                    <ArrowDown size={18} />
                  </button>
                  {p.published && (
                    <button
                      disabled={busy || dirty}
                      onClick={() => mutate("hide", p)}
                    >
                      Unpublish
                    </button>
                  )}
                  <button
                    disabled={busy || dirty}
                    onClick={() => mutate("delete", p)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
