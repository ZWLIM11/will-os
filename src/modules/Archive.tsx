import { useState } from "react";
import { PhotoPreview } from "../components/PhotoPreview";
import { Link } from "react-router-dom";
import { Records, title, date, tags, notes } from "../components/Records";
import { Documents, fileValue } from "./Documents";
import { save, remove, useRows } from "../database/store";
import { day } from "../app/prefs";
export function validPhoto(s: string) {
  return /^data:image\/(png|jpeg|webp);base64,/.test(s);
}
export default function Archive() {
  const [year, choose] = useState(""),
    [q, filter] = useState(""),
    [when, pick] = useState(day()),
    [label, tag] = useState("");
  const all = useRows(["photo", "memory", "skill"]).filter(
    (r) =>
      ["photo", "memory", "skill"].includes(r.kind) &&
      !(r.kind === "skill" && r.v.type !== "Milestone"),
  );
  const years = [...new Set(all.map((r) => r.v.date.slice(0, 4)))];
  const visible = all.filter(
    (r) =>
      r.v.date.startsWith(year) &&
      (r.v.title + " " + r.v.tags).toLowerCase().includes(q.toLowerCase()),
  );
  const photos = visible
    .filter((r) => r.kind === "photo" && validPhoto(r.v.file))
    .map((r) => ({
      id: r.id,
      title: r.v.title,
      alt: r.v.title,
      source: r.v.file,
    }));
  return (
    <>
      <div className="row">
        <Link className="primary" to="/app/archive/gallery">
          Manage Me-Myself gallery →
        </Link>
        <Link to="/app/archive/creative">Open Creative Studio →</Link>
      </div>
      <section>
        <h2>Private photographs</h2>
        <p>
          PNG, JPEG or WebP · 4 MB each. Original files may include location
          metadata.
        </p>
        <div className="grid">
          <label>
            Photo date
            <input
              type="date"
              value={when}
              onChange={(e) => pick(e.target.value)}
            />
          </label>
          <label>
            Collection & tags
            <input value={label} onChange={(e) => tag(e.target.value)} />
          </label>
          <label>
            Save photos
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              onChange={async (e) => {
                const files = Array.from(e.target.files || []);
                e.target.value = "";
                for (const f of files) {
                  try {
                    if (
                      f.size > 4000000 ||
                      !["image/png", "image/jpeg", "image/webp"].includes(
                        f.type,
                      )
                    )
                      throw Error();
                    const bitmap = await createImageBitmap(f);
                    bitmap.close();
                    await save("photo", {
                      title: f.name,
                      date: when,
                      tags: label,
                      file: await fileValue(f),
                    });
                  } catch {
                    alert(
                      "One file could not be stored. Check format, date, size and available storage.",
                    );
                  }
                }
              }}
            />
          </label>
        </div>
      </section>
      <section>
        <h2>Time Machine</h2>
        <div className="grid">
          <label>
            Year
            <select value={year} onChange={(e) => choose(e.target.value)}>
              <option value="">All years</option>
              {years.map((y) => (
                <option key={y}>{y}</option>
              ))}
            </select>
          </label>
          <label>
            Find by title or tag
            <input value={q} onChange={(e) => filter(e.target.value)} />
          </label>
        </div>
        {!all.length && (
          <p>Add a photo, a memory or a career milestone to begin.</p>
        )}
        {visible.map((r) => (
          <article key={r.id}>
            <small>
              {r.v.date} · {r.kind} · {r.v.tags}
            </small>
            {r.v.type === "Time capsule" && r.v.date > day() ? (
              "Opens on the date above"
            ) : (
              <h3>{r.v.title}</h3>
            )}
            {r.kind === "photo" && validPhoto(r.v.file) && (
              <>
                <PhotoPreview id={r.id} photos={photos}>
                  <img loading="lazy" alt="Private archive" src={r.v.file} />
                </PhotoPreview>
                <div className="row">
                  <a download={r.v.title} href={r.v.file}>
                    Original
                  </a>
                  <button onClick={() => remove(r)}>Delete</button>
                  <button
                    onClick={async () => {
                      if (
                        !confirm(
                          "Review people and locations. Export a re-encoded PNG for publication review? This does not publish it.",
                        )
                      )
                        return;
                      const img = new Image();
                      img.src = r.v.file;
                      await img.decode();
                      const c = document.createElement("canvas");
                      c.width = img.width;
                      c.height = img.height;
                      c.getContext("2d")!.drawImage(img, 0, 0);
                      const a = document.createElement("a");
                      a.href = c.toDataURL();
                      a.download = "review.png";
                      a.click();
                    }}
                  >
                    Prepare gallery copy
                  </button>
                </div>
              </>
            )}
          </article>
        ))}
      </section>
      <Records
        kind="memory"
        caption="Memory"
        fields={[
          title,
          date,
          [
            "type",
            "Type",
            [
              "Reflection",
              "Travel",
              "University",
              "Internship",
              "Achievement",
              "Time capsule",
            ],
          ],
          tags,
          notes,
        ]}
      >
        {(r) => (
          <p>
            {r.v.type === "Time capsule" && r.v.date > day()
              ? "Sealed in timeline only. Editable at any time."
              : r.v.notes}
          </p>
        )}
      </Records>
      <Documents kind="paper" />
    </>
  );
}
