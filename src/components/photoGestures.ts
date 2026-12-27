import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";

type Point = { x: number; y: number };
type View = Point & { scale: number };
const fit: View = { scale: 1, x: 0, y: 0 };
const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);
const middle = (a: Point, b: Point) => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
});
const clamp = (n: number, limit: number) =>
  Math.max(-limit, Math.min(limit, n));

export function usePhotoGestures(
  id: string,
  step: (direction: number) => void,
) {
  const stage = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const [view, render] = useState(fit);
  const current = useRef(fit);
  const fingers = useRef(new Map<number, Point>());
  const swipe = useRef<{ start: Point; time: number; max: number } | null>(
    null,
  );
  const tapped = useRef<{ at: Point; time: number } | null>(null);

  function apply(next: View) {
    current.current = next;
    render(next);
  }
  function reset() {
    fingers.current.clear();
    swipe.current = tapped.current = null;
    apply(fit);
  }
  useLayoutEffect(() => {
    reset();
    const node = stage.current!;
    let width = node.clientWidth,
      height = node.clientHeight;
    const observer = new ResizeObserver(() => {
      if (node.clientWidth !== width || node.clientHeight !== height) {
        width = node.clientWidth;
        height = node.clientHeight;
        reset();
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [id]);

  // Stage coordinates are relative to the centre of the contained photo.
  function point(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - r.left - r.width / 2,
      y: e.clientY - r.top - r.height / 2,
    };
  }
  function zoom(value: number, from: Point = fit, to: Point = from) {
    const img = image.current,
      box = stage.current;
    if (!box || !img?.naturalWidth || !img.naturalHeight) return;
    const { clientWidth: w, clientHeight: h } = box;
    const scale = Math.max(1, Math.min(4, value));
    const factor =
      Math.min(w / img.naturalWidth, h / img.naturalHeight) * scale;
    const previous = current.current,
      ratio = scale / previous.scale;
    // Anchor the point between the fingers, clamping to the actual pixels
    // rather than the letterboxing around a tall or wide image.
    apply({
      scale,
      x: clamp(
        to.x + (previous.x - from.x) * ratio,
        Math.max(0, (img.naturalWidth * factor - w) / 2),
      ),
      y: clamp(
        to.y + (previous.y - from.y) * ratio,
        Math.max(0, (img.naturalHeight * factor - h) / 2),
      ),
    });
  }
  function down(e: PointerEvent<HTMLDivElement>) {
    const points = fingers.current;
    if (e.button !== 0 || points.size >= 2) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const start = point(e);
    points.set(e.pointerId, start);
    swipe.current =
      points.size === 1 ? { start, time: e.timeStamp, max: 0 } : null;
    if (points.size > 1) tapped.current = null;
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const points = fingers.current;
    const from = points.get(e.pointerId);
    if (!from) return;
    const to = point(e);
    points.set(e.pointerId, to);
    const scale = current.current.scale;
    if (points.size === 2) {
      const [a, b] = points.values();
      const other = a === to ? b : a;
      const before = distance(from, other);
      if (before > 2)
        zoom(
          (scale * distance(to, other)) / before,
          middle(from, other),
          middle(to, other),
        );
    } else {
      const gesture = swipe.current;
      if (gesture)
        gesture.max = Math.max(gesture.max, distance(to, gesture.start));
      if (scale > 1) zoom(scale, from, to);
    }
  }
  function end(e: PointerEvent<HTMLDivElement>) {
    if (!fingers.current.delete(e.pointerId)) return;
    const gesture = swipe.current;
    swipe.current = null;
    if (!gesture || e.type !== "pointerup") {
      tapped.current = null;
      return;
    }
    const at = point(e),
      time = e.timeStamp;
    const dx = at.x - gesture.start.x,
      dy = at.y - gesture.start.y;
    if (
      current.current.scale === 1 &&
      Math.abs(dx) >= 40 &&
      Math.abs(dx) > 1.4 * Math.abs(dy)
    ) {
      tapped.current = null;
      step(dx < 0 ? 1 : -1);
    } else if (
      time - gesture.time < 350 &&
      gesture.max < 12 &&
      distance(gesture.start, at) < 12
    ) {
      const last = tapped.current;
      if (last && time - last.time < 330 && distance(last.at, at) < 32) {
        tapped.current = null;
        zoom(current.current.scale > 1 ? 1 : 2.5, at);
      } else tapped.current = { at, time };
    } else tapped.current = null;
  }
  return {
    stage,
    image,
    view,
    zoom,
    events: {
      onPointerDown: down,
      onPointerMove: move,
      onPointerUp: end,
      onPointerCancel: end,
      onLostPointerCapture: end,
    },
  };
}
