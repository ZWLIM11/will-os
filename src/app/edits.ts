import { useEffect, useLayoutEffect } from "react";
import { useBlocker } from "react-router-dom";

// One router guard for all editors. Security transitions unmount the workspace directly.
const pending = new Set<symbol>();
const saving = new Set<symbol>();
export function useEdits(dirty: boolean, busy = false) {
  useLayoutEffect(() => {
    const id = Symbol();
    if (dirty) pending.add(id);
    if (busy) saving.add(id);
    return () => {
      pending.delete(id);
      saving.delete(id);
    };
  }, [dirty, busy]);
}
export function useEditGuard() {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      currentLocation.pathname !== nextLocation.pathname &&
      !!(pending.size || saving.size),
  );
  useEffect(() => {
    if (blocker.state !== "blocked") return;
    if (
      !saving.size &&
      (!pending.size ||
        confirm("Leave and discard unsaved changes? Stay here to save a copy."))
    )
      blocker.proceed();
    else blocker.reset();
  }, [blocker]);
  useEffect(() => {
    function warn(e: BeforeUnloadEvent) {
      if ((pending.size || saving.size) && document.getElementById("main")) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);
}
