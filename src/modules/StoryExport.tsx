import { useLayoutEffect, useRef, useState } from "react";
import { Download, Share, X } from "lucide-react";
import "./story-export.css";

export type EditedImage = { url: string; file: File; format: string };

function supportsSharing(file: File) {
  try {
    return (
      window.isSecureContext &&
      typeof navigator.share === "function" &&
      navigator.canShare?.({ files: [file] }) === true
    );
  } catch {
    return false;
  }
}

export function StoryExport({
  image,
  size,
  dismiss,
  download,
}: {
  image: EditedImage;
  size: { width: number; height: number };
  dismiss: () => void;
  download: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [supported] = useState(() => supportsSharing(image.file));
  const [sharing, setSharing] = useState(false);
  const [message, setMessage] = useState("");
  const [failedPreview, setFailedPreview] = useState(false);
  const { file, url, format } = image;

  useLayoutEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  async function share() {
    if (sharing) return;
    setSharing(true);
    setMessage("");
    try {
      // Keep the native call on this tap. Encoding here can outlive activation.
      await navigator.share({ files: [file] });
      // The browser cannot tell which action the owner chose.
    } catch (err) {
      setMessage(
        err instanceof Error && err.name === "AbortError"
          ? "Sharing canceled."
          : "Couldn’t share this image. Try again or download the file.",
      );
    } finally {
      setSharing(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      className="story-export"
      aria-labelledby="export-title"
      onClose={(e) => {
        if (!e.currentTarget.open) dismiss();
      }}
    >
      <div className="export-top">
        <h2 id="export-title">Save or share</h2>
        <button
          type="button"
          aria-label="Close export"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
      </div>
      <div className="export-body">
        <div className="export-preview">
          {failedPreview ? (
            <span>Preview unavailable</span>
          ) : (
            <img
              src={url}
              alt="Edited image"
              onError={() => setFailedPreview(true)}
            />
          )}
        </div>
        <div
          className="export-actions"
          data-menu-scroll=""
          role="region"
          aria-label="Save options"
          tabIndex={0}
        >
          <small>
            {size.width} × {size.height} px · {format.toUpperCase()}
          </small>
          {supported && (
            <button
              type="button"
              className="primary"
              aria-describedby="share-hint"
              disabled={sharing}
              onClick={share}
            >
              <Share /> {sharing ? "Sharing…" : "Share image"}
            </button>
          )}
          <a
            className={supported ? "download-file" : "download-file primary"}
            href={url}
            download={file.name}
            onClick={download}
          >
            <Download /> Download file
          </a>
          <p role="status">{message}</p>
          <p id="share-hint">
            {supported ? (
              <>
                On iPhone, tap Share image, then <strong>Save Image</strong>.
              </>
            ) : (
              <>
                File sharing is unavailable here.{" "}
                {failedPreview ? (
                  "Download a copy to keep your edit."
                ) : (
                  <>
                    On iPhone, touch and hold the preview, then choose{" "}
                    <strong>Save to Photos</strong> if offered.
                  </>
                )}
              </>
            )}
          </p>
        </div>
      </div>
    </dialog>
  );
}
