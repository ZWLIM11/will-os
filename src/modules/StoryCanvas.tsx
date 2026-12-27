import {
  useLayoutEffect,
  useRef,
  type RefObject,
  type PointerEvent,
} from "react";
import {
  cropPhoto,
  dimensions,
  drawStory,
  moveCrop,
  storyFrames,
  type Point,
  type Story,
} from "./story";

type Drag = {
  frame: number[];
  index: number;
  original: Story;
  start: Story;
  origin: Point;
  gap: number;
};
type CanvasPointer = PointerEvent<HTMLDivElement>;

export function StoryCanvas({
  story,
  canvas,
  active,
  select,
  change,
  onReady,
}: {
  story: Story;
  canvas: RefObject<HTMLCanvasElement | null>;
  active: number;
  select: (image: ImageBitmap) => void;
  change: (story: Story, original: Story) => void;
  onReady: (ready: boolean) => void;
}) {
  const { width, height } = dimensions(story);
  const frames = storyFrames(story);
  const selected = frames.length > 1 ? frames[active] : undefined;
  const fingers = useRef(new Map<number, Point>());
  const drag = useRef<Drag | null>(null);
  const editable = story.layout !== "Resize" && frames.length > 0;

  useLayoutEffect(() => {
    const el = canvas.current!;
    try {
      drawStory(el, story);
      onReady(true);
    } catch {
      onReady(false);
    }
  }, [canvas, story, onReady]);

  // A rotation or layout change invalidates the old gesture coordinates.
  useLayoutEffect(() => {
    const node = canvas.current!;
    const points = fingers.current;
    const cancel = () => {
      points.clear();
      drag.current = null;
    };
    let width = node.clientWidth,
      height = node.clientHeight;
    const observer = new ResizeObserver(() => {
      if (width !== node.clientWidth || height !== node.clientHeight) {
        cancel();
        width = node.clientWidth;
        height = node.clientHeight;
      }
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancel();
    };
  }, [canvas, story.layout, story.width, story.pad]);

  function locate(e: CanvasPointer) {
    const r = canvas.current!.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) * width) / r.width,
      y: ((e.clientY - r.top) * height) / r.height,
    };
  }
  function position() {
    const [a, b] = fingers.current.values();
    return b
      ? {
          origin: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
          gap: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
        }
      : { origin: a, gap: 0 };
  }
  function down(e: CanvasPointer) {
    if (!editable || e.button !== 0 || fingers.current.size >= 2) return;
    const p = locate(e);
    const first = drag.current;
    const index =
      first?.index ??
      frames.findIndex(
        ([x, y, w, h]) => p.x >= x && p.x < x + w && p.y >= y && p.y < y + h,
      );
    // The matte extends the gesture area for narrow photos. On a collage
    // keep using the selected frame when a pinch begins beside the canvas.
    const target = index >= 0 ? index : frames.length === 1 ? 0 : active;
    if (target < 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    fingers.current.set(e.pointerId, p);
    drag.current = {
      frame: frames[target],
      index: target,
      original: first?.original ?? story,
      start: story,
      ...position(),
    };
    select(story.images[target].bitmap);
  }
  function move(e: CanvasPointer) {
    const action = drag.current;
    if (!action || !fingers.current.has(e.pointerId)) return;
    fingers.current.set(e.pointerId, locate(e));
    const { origin, gap } = position();
    const { start, index, frame, original } = action;
    const crop = moveCrop(
      start,
      index,
      frame,
      action.origin,
      origin,
      action.gap ? gap / action.gap : 1,
    );
    change(cropPhoto(start, index, crop), original);
  }
  function end(e: CanvasPointer) {
    if (!fingers.current.delete(e.pointerId)) return;
    if (fingers.current.size && drag.current)
      drag.current = { ...drag.current, start: story, ...position() };
    else drag.current = null;
  }
  return (
    <div
      className="studio-stage"
      data-editable={editable}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
    >
      <div
        className="studio-paper"
        style={{
          aspectRatio: width + "/" + height,
          width: "min(100%, " + (100 * width) / height + "cqh)",
        }}
      >
        <canvas ref={canvas} aria-label="Story preview" />
        {selected && (
          <span
            className="studio-selection"
            aria-hidden="true"
            style={{
              left: (selected[0] * 100) / width + "%",
              top: (selected[1] * 100) / height + "%",
              width: (selected[2] * 100) / width + "%",
              height: (selected[3] * 100) / height + "%",
            }}
          />
        )}
      </div>
    </div>
  );
}
