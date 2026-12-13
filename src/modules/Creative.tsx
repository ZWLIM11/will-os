import { useEffect, useRef, useState } from "react";
import { download } from "../database/store";
type Config = {
  images: ImageBitmap[];
  layout: string;
  pad: number;
  x: number;
  y: number;
  zoom: number;
  bg: string;
  width: number;
};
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
export default function Creative() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [c, update] = useState<Config>({
      images: [],
      layout: "Rows",
      pad: 8,
      x: 50,
      y: 50,
      zoom: 100,
      bg: "#000000",
      width: 1080,
    }),
    [last, store] = useState<Config>(),
    [format, choose] = useState("png"),
    [quality, adjust] = useState(90);
  const { images, width, layout, pad, bg, x: cx, y: cy, zoom } = c;
  function patch(delta: Partial<Config>) {
    store(c);
    update({ ...c, ...delta });
  }
  useEffect(() => {
    const el = canvas.current!,
      ctx = el.getContext("2d")!;
    el.width =
      layout === "Resize" && images[0]
        ? Math.max(
            1,
            Math.min(
              width,
              Math.round((4096 * images[0].width) / images[0].height),
            ),
          )
        : width;
    el.height =
      layout === "Resize" && images[0]
        ? Math.min(
            4096,
            Math.max(
              1,
              Math.round((el.width * images[0].height) / images[0].width),
            ),
          )
        : layout === "Highlight"
          ? width
          : Math.round((width * 16) / 9);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, el.width, el.height);
    if (layout === "Resize" && images[0]) {
      ctx.drawImage(images[0], 0, 0, el.width, el.height);
      return;
    }
    frames(
      layout === "Highlight" ? Math.min(1, images.length) : images.length,
      width,
      el.height,
      pad,
      layout,
    ).forEach(([x, y, w, h], i) => {
      const img = images[i],
        scale = (Math.max(w / img.width, h / img.height) * zoom) / 100,
        sw = w / scale,
        sh = h / scale;
      ctx.drawImage(
        img,
        ((img.width - sw) * cx) / 100,
        ((img.height - sh) * cy) / 100,
        sw,
        sh,
        x,
        y,
        w,
        h,
      );
    });
  }, [images, width, layout, pad, bg, cx, cy, zoom]);
  return (
    <section className="split">
      <div>
        <h2>Story maker</h2>
        <p>
          9:16 collages · up to six photos. Highlight creates a square cover
          from the first photo. Resize converts the first photo with a maximum
          height of 4096 px. Originals remain untouched.
        </p>
        <label>
          Choose photos
          <input
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp"
            onChange={async (e) => {
              const files = Array.from(e.target.files || []);
              e.target.value = "";
              try {
                if (!files.length || files.length > 6) throw Error();
                const list = [];
                for (const f of files) {
                  if (
                    f.size > 10000000 ||
                    !["image/png", "image/jpeg", "image/webp"].includes(f.type)
                  )
                    throw Error();
                  const bitmap = await createImageBitmap(f);
                  if (bitmap.width * bitmap.height > 24000000) throw Error();
                  list.push(bitmap);
                }
                patch({ images: list });
              } catch {
                alert(
                  "Select up to six images under 10 MB and 24 megapixels each.",
                );
              }
            }}
          />
        </label>
        <div className="grid">
          <label>
            Layout
            <select
              value={layout}
              onChange={(e) => patch({ layout: e.target.value })}
            >
              {["Rows", "Columns", "Hero", "Highlight", "Resize"].map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          <label>
            Width
            <select
              value={width}
              onChange={(e) => patch({ width: Number(e.target.value) })}
            >
              {[720, 1080, 1440, 2160].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            Padding · {pad}px
            <input
              type="range"
              min="0"
              max="64"
              value={pad}
              onChange={(e) => patch({ pad: +e.target.value })}
            />
          </label>
          <label>
            Background
            <input
              type="color"
              value={bg}
              onChange={(e) => patch({ bg: e.target.value })}
            />
          </label>
          <label>
            Format
            <select value={format} onChange={(e) => choose(e.target.value)}>
              {["png", "jpeg", "webp"].map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </label>
          {format !== "png" && (
            <label>
              Quality · {quality}%
              <input
                type="range"
                min="10"
                max="100"
                value={quality}
                onChange={(e) => adjust(+e.target.value)}
              />
            </label>
          )}
        </div>
        {layout !== "Resize" && (
          <>
            <div className="row">
              <button onClick={() => patch({ bg: "#000000" })}>Black</button>
              <button onClick={() => patch({ bg: "#f5f1e6" })}>Ivory</button>
              <button onClick={() => patch({ x: 50, y: 50, zoom: 100 })}>
                Center crop
              </button>
            </div>
            <div className="grid">
              {(["x", "y", "zoom"] as const).map((k) => (
                <label key={k}>
                  Crop {k} · {c[k]}%
                  <input
                    type="range"
                    min={k === "zoom" ? 100 : 0}
                    max={k === "zoom" ? 300 : 100}
                    value={c[k]}
                    onChange={(e) => patch({ [k]: +e.target.value })}
                  />
                </label>
              ))}
            </div>
          </>
        )}
        <div className="row">
          {images.map((_, i) => (
            <button
              key={i}
              disabled={!i}
              onClick={() => {
                const list = [...images];
                list.splice(i - 1, 0, ...list.splice(i, 1));
                patch({ images: list });
              }}
            >
              Move {i + 1} earlier
            </button>
          ))}
          <button
            disabled={!last}
            onClick={() => {
              if (last) {
                update(last);
                store(c);
              }
            }}
          >
            Undo / redo
          </button>
          <button
            className="primary"
            disabled={!images.length}
            onClick={() =>
              canvas.current?.toBlob(
                (b) =>
                  b
                    ? download("story." + b.type.split("/")[1], b)
                    : alert("Export failed"),
                "image/" + format,
                quality / 100,
              )
            }
          >
            Export image
          </button>
        </div>
      </div>
      <div style={{ textAlign: "center" }}>
        {images.length === 0 && <p>Choose photos for a live preview.</p>}
        <canvas aria-label="Story preview" ref={canvas} />
      </div>
    </section>
  );
}
