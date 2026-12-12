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
  const notes = useRows("note");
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
      <Documents />
    </>
  );
}
