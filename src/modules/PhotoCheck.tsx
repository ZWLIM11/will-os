import { PhotoPreview } from "../components/PhotoPreview";
import { useEffect, useState } from "react";
import type { Library } from "./Gallery";
export function Thumb({ image }: { image: Blob }) {
  const [src, set] = useState("");
  useEffect(() => {
    const link = URL.createObjectURL(image);
    set(link);
    return () => URL.revokeObjectURL(link);
  }, [image]);
  return src ? (
    <img src={src} alt="Local preview" className="batch-image" />
  ) : null;
}
export function CatalogueCheck({
  library,
  lost,
  check,
}: {
  library: Library;
  lost?: boolean;
  check: () => void;
}) {
  const [index, set] = useState(0);
  const n = Math.min(index, Math.max(0, library.photos.length - 1));
  const p = library.photos[n];
  const photos = library.photos.map((item) => ({
    id: item.id,
    title: item.title,
    alt: item.alt,
    source: "/api/gallery/owner/" + item.id,
  }));
  return (
    <div className="queue-review">
      <button type="button" onClick={check}>
        {lost ? "Refresh hosted photos" : "Check current catalogue"}
      </button>
      <p>
        Compare the private preview with the hosted photos. If you cannot
        confirm a match, pause here.
      </p>
      <details key={library.revision}>
        <summary>Compare thumbnails · {library.photos.length} hosted</summary>
        {p ? (
          <>
            <PhotoPreview photos={photos} id={p.id}>
              <img
                className="batch-image"
                alt={p.alt}
                src={"/api/gallery/owner/" + p.id + "/thumb"}
              />
            </PhotoPreview>
            <p>
              {n + 1} of {library.photos.length} · {p.title} ·{" "}
              {p.published ? "Published" : "Private draft"}
            </p>
            <button disabled={n === 0} type="button" onClick={() => set(n - 1)}>
              Previous photo
            </button>
            <button
              type="button"
              disabled={n + 1 >= library.photos.length}
              onClick={() => set(n + 1)}
            >
              Next photo
            </button>
          </>
        ) : (
          <p>No hosted photos in this catalogue.</p>
        )}
      </details>
    </div>
  );
}
