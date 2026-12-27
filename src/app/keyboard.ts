import { useEffect } from "react";

const fieldSelector =
  'input:not([type="hidden"]), textarea, select, [contenteditable="true"]';

export function useKeyboardViewport() {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.documentElement;
    const shortLandscape = window.matchMedia(
      "(orientation: landscape) and (max-height: 540px) and (max-width: 1050px)",
    );
    let geometry = "";
    let frame = 0;
    let focusChanged = false;

    function fit() {
      frame = 0;
      const { height, offsetTop, scale } = viewport!;
      const covered = Math.max(0, window.innerHeight - height);
      // Ignore browser chrome changes and pinch zoom.
      const open = scale === 1 && covered >= 64;
      const next = [window.innerWidth, height, offsetTop, covered, open].join(
        "/",
      );
      const needsAlignment = next !== geometry || focusChanged;
      const textSize = parseFloat(getComputedStyle(root).fontSize);
      root.toggleAttribute(
        "data-menu-short",
        scale === 1 && height < Math.max(144, textSize * 6.5),
      );
      root.toggleAttribute(
        "data-options-short",
        scale === 1 && height < Math.max(218, textSize * 9),
      );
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
      if ((!open && !shortLandscape.matches) || !needsAlignment || scale !== 1)
        return;

      const field = document.activeElement;
      if (!(field instanceof HTMLElement)) return;
      const dialog = field.closest<HTMLDialogElement>("dialog[open]");
      if (!dialog && !field.matches(fieldSelector)) return;

      const styles = getComputedStyle(root);
      const safeTop =
        parseFloat(styles.getPropertyValue("--will-safe-top")) || 0;
      const safeBottom =
        parseFloat(styles.getPropertyValue("--will-safe-bottom")) || 0;
      let top = Math.max(offsetTop, safeTop) + 10;
      let bottom =
        Math.min(offsetTop + height, window.innerHeight - safeBottom) - 10;
      const menu = field.closest<HTMLElement>("[data-menu-scroll]");
      const scrollport =
        menu && getComputedStyle(menu).overflowY === "auto" ? menu : dialog;
      if (dialog && scrollport) {
        const bounds = scrollport.getBoundingClientRect();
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
      if (scrollport) scrollport.scrollTop += delta;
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
      root.removeAttribute("data-menu-short");
      root.removeAttribute("data-options-short");
    };
  }, []);
}
