import { useEffect } from "react";

const fieldSelector =
  'input:not([type="hidden"]), textarea, select, [contenteditable="true"]';

export function useKeyboardViewport() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.documentElement;
    let geometry = "";
    let frame = 0;
    let focusChanged = false;

    function fit() {
      frame = 0;
      const { height, offsetTop, scale } = viewport!;
      const covered = Math.max(0, window.innerHeight - height);
      // Ignore browser chrome changes and pinch zoom.
      const open = scale === 1 && covered >= 64;
      const next = open ? [height, offsetTop, covered].join("/") : "";
      const needsAlignment = next !== geometry || focusChanged;
      focusChanged = false;
      if (next !== geometry) {
        geometry = next;
        root.toggleAttribute("data-keyboard", open);
        root.toggleAttribute("data-keyboard-short", open && height < 200);
        if (open) {
          root.style.setProperty("--keyboard-height", height + "px");
          root.style.setProperty("--keyboard-top", offsetTop + "px");
          root.style.setProperty("--keyboard-covered", covered + "px");
        } else {
          reset();
        }
      }
      if (!open || !needsAlignment) return;

      const field = document.activeElement;
      if (!(field instanceof HTMLElement)) return;
      const dialog = field.closest<HTMLDialogElement>("dialog[open]");
      if (!dialog && !field.matches(fieldSelector)) return;

      let top = offsetTop + 10;
      let bottom = offsetTop + height - 10;
      if (dialog) {
        const bounds = dialog.getBoundingClientRect();
        top = Math.max(top, bounds.top + 8);
        bottom = Math.min(bottom, bounds.bottom - 8);
        const actions = dialog.querySelector(
          ".capture-actions, .dialog-actions",
        );
        if (
          actions &&
          !actions.contains(field) &&
          getComputedStyle(actions).position === "sticky"
        ) {
          bottom = Math.min(bottom, actions.getBoundingClientRect().top - 8);
        }
      }
      if (bottom <= top) return;
      const bounds = field.getBoundingClientRect();
      const delta =
        bounds.top < top || bounds.height > bottom - top
          ? bounds.top - top
          : Math.max(0, bounds.bottom - bottom);
      if (Math.abs(delta) < 1) return;
      if (dialog) dialog.scrollTop += delta;
      else window.scrollBy({ top: delta, behavior: "instant" });
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(fit);
    }
    function onFocus() {
      focusChanged = true;
      schedule();
    }
    function reset() {
      root.removeAttribute("data-keyboard");
      root.removeAttribute("data-keyboard-short");
      root.style.removeProperty("--keyboard-height");
      root.style.removeProperty("--keyboard-top");
      root.style.removeProperty("--keyboard-covered");
    }

    viewport.addEventListener("resize", schedule);
    viewport.addEventListener("scroll", schedule);
    window.addEventListener("resize", schedule);
    window.addEventListener("pageshow", schedule);
    document.addEventListener("focusin", onFocus);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("resize", schedule);
      viewport.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pageshow", schedule);
      document.removeEventListener("focusin", onFocus);
      reset();
    };
  }, []);
}
