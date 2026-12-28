import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Pencil,
  Minus,
  Plus,
  Scan,
  X,
} from "lucide-react";
import { usePhotoGestures } from "./photoGestures";
import "./photoViewer.css";

export type PreviewPhoto = {
  id: string;
  title: string;
  alt: string;
  source: string | Blob;
};

export function PhotoPreview({
  photos,
  id,
  children,
  onEdit,
}: {
  photos: PreviewPhoto[];
  id: string;
  children: ReactNode;
  onEdit?: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const photo = photos.find((p) => p.id === id);
  if (!photo) return null;
  return (
    <>
      <button
        type="button"
        className="open-photo"
        data-photo-id={id}
        ref={trigger}
        aria-label={"Open full screen · " + photo.title}
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        {children}
        <Expand aria-hidden="true" />
      </button>
      {open &&
        createPortal(
          <Viewer
            photos={photos}
            initial={id}
            onEdit={onEdit}
            dismiss={() => {
              setOpen(false);
              trigger.current?.focus({ preventScroll: true });
            }}
          />,
          document.body,
        )}
    </>
  );
}

function Viewer({
  photos,
  initial,
  onEdit,
  dismiss,
}: {
  photos: PreviewPhoto[];
  initial: string;
  onEdit?: (id: string) => void;
  dismiss: () => void;
}) {
  const [selected, select] = useState(initial);
  const index = Math.max(
    0,
    photos.findIndex((p) => p.id === selected),
  );
  const photo = photos[index];
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const [failed, fail] = useState(false);
  const [loaded, ready] = useState(false);
  function step(direction: number) {
    const next = photos[index + direction];
    if (next) select(next.id);
  }
  const { stage, image, view, zoom, events } = usePhotoGestures(photo.id, step);
  const { scale, x, y } = view;
  useLayoutEffect(() => {
    const node = dialog.current!;
    const viewport = window.visualViewport;
    const fit = () => {
      const keyboard =
        viewport?.scale === 1 && innerHeight - viewport.height >= 64;
      node.style.top = keyboard ? viewport.offsetTop + "px" : "0px";
      node.style.height = keyboard ? viewport.height + "px" : "100dvh";
    };
    fit();
    node.showModal();
    close.current?.focus({ preventScroll: true });
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    return () => {
      viewport?.removeEventListener("resize", fit);
      viewport?.removeEventListener("scroll", fit);
      node.close();
    };
  }, []);
  useLayoutEffect(() => {
    fail(false);
    ready(false);
    const source = photo.source;
    const src =
      typeof source === "string" ? source : URL.createObjectURL(source);
    image.current!.src = src;
    return () => {
      if (typeof source !== "string") URL.revokeObjectURL(src);
    };
  }, [photo.id, photo.source, image]);

  return (
    <dialog
      className="photo-viewer"
      ref={dialog}
      aria-label="Photo preview"
      onClose={(e) => {
        if (!e.currentTarget.open) dismiss();
      }}
      onKeyDown={(e) => {
        if (e.altKey || e.metaKey || e.ctrlKey) return;
        switch (e.key) {
          case "ArrowLeft":
            step(-1);
            break;
          case "ArrowRight":
            step(1);
            break;
          case "+":
          case "=":
            zoom(scale + 0.5);
            break;
          case "-":
            zoom(scale - 0.5);
            break;
          case "0":
            zoom(1);
            break;
          default:
            return;
        }
        e.preventDefault();
      }}
    >
      <div className="viewer-bar">
        {photos.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              disabled={index === 0}
              onClick={() => step(-1)}
            >
              <ChevronLeft />
            </button>
            <span className="viewer-count" aria-hidden="true">
              {index + 1} / {photos.length}
            </span>
            <button
              type="button"
              aria-label="Next photo"
              disabled={index === photos.length - 1}
              onClick={() => step(1)}
            >
              <ChevronRight />
            </button>
          </>
        )}
        <span className="viewer-title" role="status" aria-atomic="true">
          <span className="viewer-hidden">
            Photo {index + 1} of {photos.length}.{" "}
          </span>
          {photo.title}
        </span>
        <button
          type="button"
          aria-label="Zoom out"
          disabled={!loaded || scale <= 1}
          onClick={() => zoom(scale - 0.5)}
        >
          <Minus />
        </button>
        <button
          type="button"
          className="viewer-fit"
          aria-label={"Fit photo · " + Math.round(scale * 100) + "%"}
          title="Fit photo"
          onClick={() => zoom(1)}
        >
          <span>{Math.round(scale * 100)}%</span>
          <Scan />
        </button>
        <button
          type="button"
          aria-label="Zoom in"
          disabled={!loaded || scale >= 4}
          onClick={() => zoom(scale + 0.5)}
        >
          <Plus />
        </button>
        {onEdit && (
          <button
            type="button"
            className="viewer-edit"
            aria-label="Edit in Creative Studio"
            title="Edit in Creative Studio"
            disabled={!loaded}
            onClick={() => {
              dialog.current?.close();
              onEdit(photo.id);
            }}
          >
            <Pencil />
          </button>
        )}
        <button
          type="button"
          className="viewer-close"
          ref={close}
          aria-label="Close photo preview"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
      </div>
      <div
        ref={stage}
        className="viewer-stage"
        data-zoomed={scale > 1}
        {...events}
      >
        <img
          key={photo.id}
          ref={image}
          draggable={false}
          alt={photo.alt || photo.title}
          onError={() => fail(true)}
          onLoad={() => ready(true)}
          style={{
            transform:
              "translate(" + x + "px," + y + "px) scale(" + scale + ")",
            visibility: loaded ? "visible" : "hidden",
          }}
        />
        {!loaded && (
          <span role="status">
            {failed ? "Photo unavailable" : "Loading photo…"}
          </span>
        )}
      </div>
    </dialog>
  );
}
