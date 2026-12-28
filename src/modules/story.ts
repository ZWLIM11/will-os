export type Crop = { x: number; y: number; zoom: number };
export const centered: Crop = { x: 50, y: 50, zoom: 100 };
export type Story = {
  images: { bitmap: ImageBitmap; crop: Crop }[];
  layout: string;
  pad: number;
  bg: string;
  width: number;
};
export const initial: Story = {
  images: [],
  layout: "Rows",
  pad: 8,
  bg: "#000000",
  width: 1080,
};
export function dimensions({ layout, width, images }: Story) {
  const source = images[0]?.bitmap;
  if ((layout === "Photo" || layout === "Resize") && source) {
    const w = Math.max(
      1,
      Math.min(width, Math.round((4096 * source.width) / source.height)),
    );
    return {
      width: w,
      height: Math.min(
        4096,
        Math.max(1, Math.round((w * source.height) / source.width)),
      ),
    };
  }
  return {
    width,
    height: layout === "Highlight" ? width : Math.round((width * 16) / 9),
  };
}

export function frames(
  n: number,
  width: number,
  height: number,
  pad: number,
  layout: string,
) {
  const across = layout === "Columns",
    hero = layout === "Hero" && n > 1;
  const size = (across ? width : height) - pad * 2;
  const space = (size - (n - 1) * pad) / (hero ? n + 1 : n);
  let cursor = pad;
  return Array.from({ length: n }, (_, i) => {
    const length = space * (hero && !i ? 2 : 1);
    const result = across
      ? [cursor, pad, length, height - pad * 2]
      : [pad, cursor, width - pad * 2, length];
    cursor += length + pad;
    return result;
  });
}

export function storyFrames(story: Story) {
  const { width, height } = dimensions(story);
  if (story.layout === "Resize" || story.layout === "Photo")
    return story.images.length ? [[0, 0, width, height]] : [];
  const count =
    story.layout === "Highlight"
      ? Math.min(1, story.images.length)
      : story.images.length;
  return count ? frames(count, width, height, story.pad, story.layout) : [];
}

export function cropPhoto(
  story: Story,
  index: number,
  change: Partial<Crop>,
): Story {
  return {
    ...story,
    images: story.images.map((photo, i) =>
      index === -1 || index === i
        ? { ...photo, crop: { ...photo.crop, ...change } }
        : photo,
    ),
  };
}
function cover(image: ImageBitmap, w: number, h: number, zoom: number) {
  return (Math.max(w / image.width, h / image.height) * zoom) / 100;
}

export type Point = { x: number; y: number };
// Keep the same source pixel under the fingers as the pinch scales and moves.
export function moveCrop(
  story: Story,
  index: number,
  frame: number[],
  from: Point,
  to: Point,
  factor: number,
): Crop {
  const { bitmap, crop } = story.images[index];
  const [x, y, w, h] = frame;
  const zoom = Math.max(100, Math.min(300, crop.zoom * factor));
  const scale = cover(bitmap, w, h, crop.zoom);
  function position(
    old: number,
    extent: number,
    size: number,
    a: number,
    b: number,
  ) {
    const nextExtent = (extent * zoom) / crop.zoom;
    if (nextExtent - size < 0.001) return old;
    const clipped = ((extent - size) * old) / 100;
    return Math.max(
      0,
      Math.min(
        100,
        (100 * (((clipped + a) * zoom) / crop.zoom - b)) / (nextExtent - size),
      ),
    );
  }
  return {
    zoom,
    x: position(crop.x, bitmap.width * scale, w, from.x - x, to.x - x),
    y: position(crop.y, bitmap.height * scale, h, from.y - y, to.y - y),
  };
}

export function drawStory(canvas: HTMLCanvasElement, story: Story) {
  const { width, height } = dimensions(story);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Canvas unavailable");
  ctx.fillStyle = story.bg;
  ctx.fillRect(0, 0, width, height);
  storyFrames(story).forEach(([x, y, w, h], i) => {
    const { bitmap, crop } = story.images[i];
    if (story.layout === "Resize") {
      ctx.drawImage(bitmap, 0, 0, w, h);
      return;
    }
    const scale = cover(bitmap, w, h, crop.zoom);
    const sw = Math.min(bitmap.width, w / scale),
      sh = Math.min(bitmap.height, h / scale);
    ctx.drawImage(
      bitmap,
      ((bitmap.width - sw) * crop.x) / 100,
      ((bitmap.height - sh) * crop.y) / 100,
      sw,
      sh,
      x,
      y,
      w,
      h,
    );
  });
}
