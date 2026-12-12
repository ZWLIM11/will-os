import { useState } from "react";
import { Records, title, date, tags } from "../components/Records";
import { Intelligence } from "./Intelligence";
export default function Prompts() {
  const [input, edit] = useState(""),
    [draft, write] = useState("");
  return (
    <>
      <Intelligence />
      <section>
        <h2>Prompt workbench</h2>
        <p>
          Local only · no provider connected. Use {"{{input}}"} in saved
          templates. Chain steps by reusing your draft.
        </p>
        <label>
          Input
          <textarea value={input} onChange={(e) => edit(e.target.value)} />
        </label>
        <label>
          Draft
          <textarea value={draft} onChange={(e) => write(e.target.value)} />
        </label>
        <button onClick={() => edit(draft)}>Use draft as input</button>
      </section>
      <Records
        kind="prompt"
        caption="Prompt"
        fields={[
          title,
          date,
          tags,
          ["version", "Version"],
          ["body", "Template", "area", true],
        ]}
      >
        {(r) => (
          <>
            <p>
              {r.v.tags} · {r.v.version}
            </p>
            <pre>{r.v.body}</pre>
            <button
              onClick={() =>
                write(r.v.body.replaceAll("{{input}}", () => input))
              }
            >
              Apply template
            </button>
          </>
        )}
      </Records>
    </>
  );
}
