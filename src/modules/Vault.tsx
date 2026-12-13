import Markdown from "react-markdown";
import { Records, title, date, tags } from "../components/Records";
import { useRows, save, download } from "../database/store";
import { day } from "../app/prefs";
import { Documents } from "./Documents";
function Preview({ body }: { body: string }) {
  return (
    <Markdown
      skipHtml
      components={{
        img: ({ alt }) => <span>{alt} (remote image blocked)</span>,
        a: ({ children }) => <span>{children}</span>,
      }}
    >
      {body}
    </Markdown>
  );
}
export default function Vault() {
  const notes = useRows("note"),
    history = useRows("revision");
  return (
    <>
      <section>
        <label>
          Import Markdown up to 100 KB
          <input
            type="file"
            accept=".md,.txt"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f && f.size <= 100000)
                await save("note", {
                  title: f.name,
                  date: day(),
                  body: await f.text(),
                  tags: "",
                  folder: "",
                });
              else alert("Select a smaller file");
            }}
          />
        </label>
        <p>Use [[Note title]] to link entries. External embeds are disabled.</p>
      </section>
      <Records
        kind="note"
        fields={[
          title,
          date,
          tags,
          ["folder", "Folder"],
          ["body", "Markdown", "area"],
        ]}
        caption="Note"
        preview={(v) => <Preview body={v.body} />}
      >
        {(r) => (
          <>
            <p>
              {r.v.folder} · {r.v.tags}
            </p>
            <Preview body={r.v.body} />
            <details>
              <summary>Revision history · last 10 text edits</summary>
              {history
                .filter((h) => h.v.source === r.id)
                .map((h) => (
                  <article key={h.id}>
                    <p>{h.v.asof}</p>
                    <Preview body={h.v.body} />
                    <button
                      onClick={() => {
                        if (
                          confirm(
                            "Restore this body and keep a revision of the current text?",
                          )
                        )
                          void save(
                            "note",
                            { ...r.v, body: h.v.body },
                            r.id,
                          ).catch(() => alert("Restore failed."));
                      }}
                    >
                      Restore text
                    </button>
                  </article>
                ))}
            </details>
            {notes.map((n) =>
              n.v.body.includes("[[" + r.v.title + "]]") ? (
                <a key={n.id} href={"#" + n.id}>
                  Backlink · {n.v.title}
                </a>
              ) : r.v.body.includes("[[" + n.v.title + "]]") ? (
                <a key={n.id} href={"#" + n.id}>
                  Linked · {n.v.title}
                </a>
              ) : null,
            )}
            <button
              onClick={() =>
                download("note.md", "# " + r.v.title + "\n\n" + r.v.body)
              }
            >
              Export Markdown
            </button>
          </>
        )}
      </Records>
      <Records
        kind="card"
        caption="Flashcard"
        fields={[
          ["title", "Question", "text", true],
          date,
          ["answer", "Answer", "area", true],
          tags,
        ]}
        summary={(rows) => (
          <p>
            {rows.filter((r) => r.v.known === "yes").length} / {rows.length}{" "}
            mastered
          </p>
        )}
      >
        {(r) => (
          <details>
            <summary>Reveal answer</summary>
            <p>{r.v.answer}</p>
            <p>Review {r.v.review || "today"}</p>
            {[1, 3, 7, 14, 30].map((n) => (
              <button
                key={n}
                onClick={() =>
                  save(
                    "card",
                    {
                      ...r.v,
                      review: new Date(Date.parse(day()) + n * 86400000)
                        .toISOString()
                        .slice(0, 10),
                    },
                    r.id,
                  )
                }
              >
                In {n} days
              </button>
            ))}
            <button
              onClick={() =>
                save(
                  "card",
                  { ...r.v, known: r.v.known === "yes" ? "no" : "yes" },
                  r.id,
                )
              }
            >
              {r.v.known === "yes" ? "Review again" : "Mark mastered"}
            </button>
          </details>
        )}
      </Records>
      <details>
        <summary>Learning sessions</summary>
        <Records
          kind="learning"
          caption="Learning session"
          fields={[
            title,
            date,
            ["minutes", "Minutes studied", "number", true],
            tags,
            ["notes", "Reflection", "area"],
          ]}
          validate={(v) =>
            Number.isInteger(+v.minutes) && +v.minutes > 0 && +v.minutes <= 1440
              ? ""
              : "Use 1 to 1440 whole minutes."
          }
        />
      </details>
      <details>
        <summary>Bookmarks</summary>
        <Records
          kind="bookmark"
          caption="Bookmark"
          fields={[title, date, ["link", "Secure URL", "url", true], tags]}
        >
          {({ v }) => (
            <a href={v.link} target="_blank" rel="noopener noreferrer">
              {v.link} ↗
            </a>
          )}
        </Records>
      </details>
      <Documents />
    </>
  );
}
