import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Download,
  Images,
  FileDown,
  Expand,
  Minimize2,
  Minus,
  Plus,
  Undo2,
} from "lucide-react";
import { StoryExport, type EditedImage } from "./StoryExport";
import { StoryCanvas } from "./StoryCanvas";
import {
  centered,
  cropPhoto,
  dimensions,
  initial,
  type Crop,
  type Story,
} from "./story";
import type { PhotoSession } from "./PhotoStudio";
import { GalleryDecision } from "./GalleryDecision";
import "./gallery.css";
import "./creative.css";

const phone =
  "(max-width: 720px), (orientation: landscape) and (max-height: 540px) and (max-width: 1050px)";

export default function Creative({ session }: { session?: PhotoSession } = {}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const expand = useRef<HTMLButtonElement>(null);
  const [full, setFull] = useState(!!session);
  const [saved, markSaved] = useState(false);
  const [discard, askDiscard] = useState(false);
  const [story, setStory] = useState<Story>(() =>
    session
      ? {
          ...initial,
          layout: "Photo",
          pad: 0,
          width: Math.min(2160, session.bitmap.width),
          images: [{ bitmap: session.bitmap, crop: centered }],
        }
      : initial,
  );
  const [last, remember] = useState<Story>();
  const [focused, select] = useState<ImageBitmap>();
  const [format, choose] = useState("png");
  const [quality, adjust] = useState(90);
  const [loading, load] = useState(false);
  const [busy, exporting] = useState(false);
  const [error, report] = useState("");
  const [copy, setCopy] = useState<EditedImage>();
  const [showExport, setShowExport] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const exportButton = useRef<HTMLButtonElement>(null);
  const pending = useRef(0);
  const generation = useRef(0);
  const sliding = useRef<{
    original: Story;
    previous?: Story;
    quality: number;
    pointer: number;
  } | null>(null);
  const retained = useRef(new Set<ImageBitmap>());
  const { images, layout, pad, bg, width } = story;
  const size = dimensions(story);
  const cropEnabled = layout !== "Resize";
  const multi = images.length > 1 && layout !== "Highlight" && cropEnabled;
  const active = multi
    ? images.findIndex((photo) => photo.bitmap === focused)
    : 0;
  const crop = images[Math.max(0, active)]?.crop ?? centered;

  useEffect(() => {
    const next = new Set(
      [...images, ...(last?.images ?? [])].map((p) => p.bitmap),
    );
    for (const bitmap of retained.current)
      if (bitmap !== session?.bitmap && !next.has(bitmap)) bitmap.close();
    retained.current = next;
  }, [images, last]);
  useEffect(
    () => () => {
      generation.current++;
      for (const b of retained.current) if (b !== session?.bitmap) b.close();
    },
    [],
  );

  useLayoutEffect(() => {
    const dialog = modal.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [full]);

  useLayoutEffect(() => {
    setCopy(undefined);
    setShowExport(false);
    setDownloaded(false);
    markSaved(false);
    exporting(false);
    report("");
    return () => {
      pending.current++;
    };
  }, [story, format, quality]);
  useEffect(
    () => () => {
      if (copy) URL.revokeObjectURL(copy.url);
    },
    [copy],
  );
  const [ready, setReady] = useState(false);
  function change(next: Story, original = sliding.current?.original ?? story) {
    remember(original);
    setStory(next);
  }
  const patch = (values: Partial<Story>) => change({ ...story, ...values });
  const edit = (values: Partial<Crop>) =>
    change(cropPhoto(story, active, values));

  function endSlider(e: React.PointerEvent) {
    const drag = sliding.current;
    if (drag?.pointer !== e.pointerId) return;
    sliding.current = null;
    // A native range can jump on contact before the browser recognises a
    // vertical scroll. Keep the crop and undo step that preceded the swipe.
    if (e.type === "pointercancel") {
      setStory(drag.original);
      remember(drag.previous);
      adjust(drag.quality);
    }
  }

  async function pick(files: File[]) {
    if (!files.length) return;
    sliding.current = null;
    const task = ++generation.current;
    const decoded: Story["images"] = [];
    load(true);
    report("");
    try {
      if (files.length > 6) throw Error();
      for (const file of files) {
        if (
          file.size > 10000000 ||
          !["image/png", "image/jpeg", "image/webp"].includes(file.type)
        )
          throw Error();
        const bitmap = await createImageBitmap(file);
        decoded.push({ bitmap, crop: centered });
        if (
          task !== generation.current ||
          bitmap.width * bitmap.height > 24000000
        )
          throw Error();
      }
      select(undefined);
      remember(story.images.length ? story : undefined);
      setStory({ ...story, images: decoded });
      if (matchMedia(phone).matches) setFull(true);
    } catch {
      for (const photo of decoded) photo.bitmap.close();
      if (task === generation.current)
        report(
          "Choose up to six PNG, JPEG or WebP photos, each up to 10 MB and 24 megapixels.",
        );
    } finally {
      if (task === generation.current) load(false);
    }
  }

  function save() {
    const output = canvas.current;
    if (!images.length || !output || busy || !ready) return;
    const showOptions = full || matchMedia(phone).matches;
    if (showOptions && copy) {
      setShowExport(true);
      return;
    }
    const task = ++pending.current;
    exporting(true);
    report("");
    setCopy(undefined);
    function failed() {
      exporting(false);
      report("Export failed. Try a smaller width or PNG.");
    }
    try {
      output.toBlob(
        (blob) => {
          if (task !== pending.current) return;
          if (!blob || !blob.size) {
            failed();
            return;
          }
          // Some browsers fall back to PNG when a requested encoder is unavailable.
          const actual = blob.type.split("/")[1];
          const name = "story." + actual;
          try {
            const file = new File([blob], name, { type: blob.type });
            const url = URL.createObjectURL(file);
            setCopy({
              url,
              file,
              format: actual,
              operation: crypto.randomUUID().replaceAll("-", ""),
            });
            exporting(false);
            if (showOptions) {
              setShowExport(true);
              return;
            }
            setDownloaded(true);
            const link = document.createElement("a");
            link.href = url;
            link.download = name;
            link.click();
          } catch {
            failed();
          }
        },
        "image/" + format,
        quality / 100,
      );
    } catch {
      failed();
    }
  }
  function requestClose() {
    if (session && last && !saved) askDiscard(true);
    else modal.current?.close();
  }
  function finish() {
    if (session) {
      session.close();
      return;
    }
    pending.current++;
    exporting(false);
    setFull(false);
    requestAnimationFrame(() => expand.current?.focus());
  }
  const controls = (
    <div className="studio-editor">
      <div className="studio-bar">
        {full ? (
          <button
            type="button"
            className="studio-exit"
            aria-label={
              session ? "Back to " + session.destination : "Done editing"
            }
            onClick={requestClose}
          >
            {session ? <ArrowLeft /> : <Minimize2 />}{" "}
            <span>{session ? "Back" : "Done"}</span>
          </button>
        ) : (
          <button
            type="button"
            className="studio-expand"
            ref={expand}
            aria-label="Edit full screen"
            onClick={() => setFull(true)}
          >
            <Expand />
            <span>Full screen</span>
          </button>
        )}
        <button
          type="button"
          aria-label="Undo / redo"
          title="Undo / redo"
          disabled={!last}
          onClick={() => {
            if (last) change(last);
          }}
        >
          <Undo2 />
        </button>
        {copy && downloaded ? (
          <a
            className="studio-retry"
            href={copy.url}
            download={copy.file.name}
            aria-label="Download again"
            title={copy.file.name}
          >
            <FileDown />
            <span>Download again</span>
          </a>
        ) : (
          <small className="studio-size">
            {size.width} × {size.height} · {format.toUpperCase()}
          </small>
        )}
        <button
          type="button"
          ref={exportButton}
          className="primary studio-export"
          disabled={busy || loading || !ready}
          onClick={save}
        >
          <Download />
          {busy ? "Preparing…" : "Export image"}
        </button>
      </div>
      {(error || !ready) && (
        <div className="studio-feedback" role="alert">
          {error || "Preview unavailable. Try a smaller width."}
        </div>
      )}
      <div className="studio-body">
        <StoryCanvas
          story={story}
          canvas={canvas}
          active={active}
          select={select}
          change={change}
          onReady={setReady}
        />
        <div
          className="studio-tools"
          role="region"
          aria-label="Editing controls"
          data-menu-scroll=""
          tabIndex={0}
          onPointerDownCapture={(e) => {
            if (
              e.target instanceof HTMLInputElement &&
              e.target.type === "range"
            )
              sliding.current = {
                original: story,
                previous: last,
                quality,
                pointer: e.pointerId,
              };
          }}
          onPointerUpCapture={endSlider}
          onPointerCancelCapture={endSlider}
          onLostPointerCapture={endSlider}
        >
          {cropEnabled ? (
            <div className="crop-tools">
              {multi && (
                <label>
                  Crop target
                  <select
                    value={active}
                    onChange={(e) => select(images[+e.target.value]?.bitmap)}
                  >
                    <option value={-1}>All photos</option>
                    {images.map((_, i) => (
                      <option key={i} value={i}>
                        Photo {i + 1}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <div className="studio-zoom">
                <label htmlFor="crop-zoom">
                  Crop zoom <span>{Math.round(crop.zoom)}%</span>
                </label>
                <div className="zoom-steps">
                  <button
                    aria-label="Zoom out"
                    disabled={crop.zoom <= 100}
                    onClick={() =>
                      edit({ zoom: Math.max(100, Math.round(crop.zoom) - 10) })
                    }
                  >
                    <Minus />
                  </button>
                  <input
                    id="crop-zoom"
                    type="range"
                    min="100"
                    max="300"
                    value={Math.round(crop.zoom)}
                    onChange={(e) => edit({ zoom: +e.target.value })}
                  />
                  <button
                    aria-label="Zoom in"
                    disabled={crop.zoom >= 300}
                    onClick={() =>
                      edit({ zoom: Math.min(300, Math.round(crop.zoom) + 10) })
                    }
                  >
                    <Plus />
                  </button>
                </div>
              </div>
              {(["x", "y"] as const).map((k) => (
                <label key={k} className="crop-position">
                  <span>{k === "x" ? "Horizontal" : "Vertical"}</span>
                  <span>{Math.round(crop[k])}%</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    aria-label={
                      "Crop " +
                      k +
                      " · " +
                      (k === "x" ? "Horizontal" : "Vertical")
                    }
                    value={Math.round(crop[k])}
                    onChange={(e) => edit({ [k]: +e.target.value })}
                  />
                </label>
              ))}
              <button onClick={() => edit(centered)}>Reset crop</button>
              <p>
                Drag a photo to frame it. Pinch to zoom.{" "}
                {multi ? "Tap a photo to adjust just that frame." : ""}
              </p>
            </div>
          ) : (
            <p>
              Resize keeps the entire first photo, up to 4,096 px tall. Choose
              another layout to crop.
            </p>
          )}
          <div className="studio-options">
            <label>
              Layout
              <select
                value={layout}
                onChange={(e) => patch({ layout: e.target.value })}
              >
                {(session
                  ? ["Photo", "Highlight", "Rows", "Resize"]
                  : ["Rows", "Columns", "Hero", "Highlight", "Resize"]
                ).map((m) => (
                  <option key={m} value={m}>
                    {session && m === "Rows"
                      ? "Story · 9:16"
                      : session && m === "Highlight"
                        ? "Square"
                        : m}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Width
              <select
                value={width}
                onChange={(e) => patch({ width: +e.target.value })}
              >
                {[
                  ...new Set([
                    ...(session ? [Math.min(2160, session.bitmap.width)] : []),
                    720,
                    1080,
                    1440,
                    2160,
                  ]),
                ].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            {layout === "Highlight" && (
              <p>Highlight makes a square cover with the first photo.</p>
            )}
            {cropEnabled && layout !== "Photo" && (
              <label>
                Padding · {pad}px
                <input
                  type="range"
                  min="0"
                  max="64"
                  value={pad}
                  onChange={(e) => patch({ pad: +e.target.value })}
                />
              </label>
            )}
            <label>
              Background
              <input
                type="color"
                value={bg}
                onChange={(e) => patch({ bg: e.target.value })}
              />
            </label>
            {cropEnabled && (
              <div className="studio-palette">
                <button onClick={() => patch({ bg: "#000000" })}>Black</button>
                <button onClick={() => patch({ bg: "#f5f1e6" })}>Ivory</button>
              </div>
            )}
            {images.length > 1 && (
              <div className="studio-order">
                {images.slice(1).map((_, offset) => {
                  const i = offset + 1;
                  return (
                    <button
                      key={i}
                      onClick={() => {
                        const list = [...images];
                        list.splice(i - 1, 0, ...list.splice(i, 1));
                        patch({ images: list });
                      }}
                    >
                      Move {i + 1} earlier
                    </button>
                  );
                })}
              </div>
            )}
            <label>
              Format
              <select value={format} onChange={(e) => choose(e.target.value)}>
                {["png", "jpeg", "webp"].map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </label>
            {format !== "png" && (
              <label>
                Quality · {quality}%
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={quality}
                  onChange={(e) => adjust(+e.target.value)}
                />
              </label>
            )}
          </div>
          <small role="status">
            {copy ? "Prepared " + copy.file.name + " · " : "Output · "}{" "}
            {size.width} × {size.height} px ·{" "}
            {(copy?.format ?? format).toUpperCase()}
          </small>
        </div>
      </div>
    </div>
  );
  return (
    <>
      {!session && (
        <section className="creative-studio">
          <h2>Story maker</h2>
          <p>
            Make a 9:16 collage, a square cover or a resized copy. Photos stay
            on this device. Your originals stay unchanged.
          </p>
          <label className="studio-choose">
            <Images aria-hidden="true" size={20} />
            Choose photos
            <input
              type="file"
              aria-describedby="studio-limit"
              multiple
              accept="image/png,image/jpeg,image/webp"
              disabled={loading || busy}
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                e.target.value = "";
                void pick(files);
              }}
            />
          </label>
          <small id="studio-limit">
            PNG, JPEG or WebP · Up to six photos, 10 MB and 24 MP each.
          </small>
          {(loading || images.length > 0) && (
            <small role="status">
              {loading
                ? "Preparing photos…"
                : (images.length === 1
                    ? "1 photo"
                    : images.length + " photos") +
                  " in the editor. A new selection replaces " +
                  (images.length === 1 ? "it." : "them.")}
            </small>
          )}
          {!images.length && error && <p role="alert">{error}</p>}
        </section>
      )}
      {!!images.length &&
        (full ? (
          <dialog
            ref={modal}
            className="studio-screen"
            aria-label={session ? "Creative Studio" : "Story editor"}
            onCancel={(e) => {
              e.preventDefault();
              requestClose();
            }}
            onClose={(e) => {
              if (!e.currentTarget.open) finish();
            }}
          >
            {controls}
          </dialog>
        ) : (
          controls
        ))}
      {showExport && copy && (
        <StoryExport
          image={copy}
          session={session}
          saved={saved}
          onSaved={() => markSaved(true)}
          size={size}
          dismiss={() => {
            setShowExport(false);
            exportButton.current?.focus({ preventScroll: true });
          }}
          download={() => setDownloaded(true)}
        />
      )}
      {discard && (
        <GalleryDecision
          review={{
            title: "Discard your edits?",
            detail: "Your original photo will stay unchanged.",
            confirmLabel: "Discard edits",
            confirm: finish,
          }}
          dismiss={() => askDiscard(false)}
        />
      )}
    </>
  );
}
