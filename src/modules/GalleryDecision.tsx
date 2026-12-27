import { useId, useLayoutEffect, useRef } from "react";

export type GalleryReview = {
  title: string;
  detail: string;
  confirmLabel: string;
  confirm: () => void;
};

export function GalleryDecision({
  review,
  dismiss,
}: {
  review: GalleryReview;
  dismiss: () => void;
}) {
  const heading = useId();
  const description = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    dialog.current?.showModal();
    cancel.current?.focus({ preventScroll: true });
  }, []);
  return (
    <dialog
      className="upload-review"
      ref={dialog}
      aria-labelledby={heading}
      aria-describedby={description}
      onClose={(event) => {
        if (!event.currentTarget.open) dismiss();
      }}
    >
      <div className="option-heading">
        <h2 id={heading}>{review.title}</h2>
      </div>
      <div className="upload-review-copy">
        <p id={description}>{review.detail}</p>
      </div>
      <div className="row upload-review-actions">
        <button
          type="button"
          ref={cancel}
          onClick={() => dialog.current?.close()}
        >
          Keep editing
        </button>
        <button
          type="button"
          className="primary"
          onClick={() => {
            dialog.current?.close();
            review.confirm();
          }}
        >
          {review.confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
