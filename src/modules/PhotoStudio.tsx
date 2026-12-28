import { useEffect, useLayoutEffect, useRef, useState } from "react";

export type PhotoTarget = {
  destination: "Archive" | "Gallery";
  load: (signal: AbortSignal) => Promise<Blob>;
  save: (file: File, operation: string) => Promise<string>;
};
export type PhotoSession = PhotoTarget & {
  bitmap: ImageBitmap;
  close: () => void;
};

export function PhotoStudio({
  target,
  close,
}: {
  target: PhotoTarget;
  close: () => void;
}) {
  const savedId = useRef("");
  function returnToList() {
    close();
    const id = savedId.current;
    if (!id) return;
    requestAnimationFrame(() => {
      const photo = document.querySelector<HTMLButtonElement>(
        '.open-photo[data-photo-id="' + CSS.escape(id) + '"]',
      );
      photo?.focus({ preventScroll: true });
      photo?.scrollIntoView({ block: "center" });
    });
  }
  const loading = useRef<HTMLDialogElement>(null);
  const [error, report] = useState("");
  const [editor, show] = useState<{
    Studio: typeof import("./Creative").default;
    bitmap: ImageBitmap;
  }>();
  useLayoutEffect(() => {
    const node = loading.current!;
    node.showModal();
    return () => node.close();
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let bitmap: ImageBitmap | undefined;
    async function open() {
      try {
        const [file, { default: Studio }] = await Promise.all([
          target.load(signal),
          import("./Creative"),
        ]);
        if (signal.aborted) return;
        if (
          file.size > 10000000 ||
          !["image/png", "image/jpeg", "image/webp"].includes(file.type)
        )
          throw Error();
        bitmap = await createImageBitmap(file);
        if (signal.aborted) {
          bitmap.close();
          return;
        }
        if (bitmap.width * bitmap.height > 24000000) {
          bitmap.close();
          report("Choose a photo up to 24 megapixels.");
          return;
        }
        show({ Studio, bitmap });
      } catch {
        if (!signal.aborted)
          report(
            "Couldn’t open this photo. Check your connection or try another image.",
          );
      }
    }
    void open();
    return () => {
      controller.abort();
      bitmap?.close();
    };
  }, [target]);
  if (editor)
    return (
      <editor.Studio
        session={{
          ...target,
          bitmap: editor.bitmap,
          close: returnToList,
          save: async (file, operation) => {
            const id = await target.save(file, operation);
            savedId.current = id;
            return id;
          },
        }}
      />
    );
  return (
    <dialog aria-label="Creative Studio" ref={loading} onCancel={close}>
      <p role="status">{error || "Opening Creative Studio…"}</p>
      <button type="button" onClick={close}>
        {error ? "Close" : "Cancel"}
      </button>
    </dialog>
  );
}
