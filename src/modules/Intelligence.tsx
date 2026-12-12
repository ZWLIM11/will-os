import { useState, useRef } from "react";
import { save, remove, useRows } from "../database/store";
import { Records, title, date, tags } from "../components/Records";
import { day } from "../app/prefs";
export function extract(source: string) {
  const freq = new Map<string, number>();
  const words = (s: string) => s.toLowerCase().match(/[\p{L}\d]{3,}/gu) || [];
  for (const w of words(source)) freq.set(w, (freq.get(w) || 0) + 1);
  return source
    .split(/(?<=[.!?。！？])\s*|\n/)
    .filter(Boolean)
    .slice(0, 200)
    .map((s, i) => ({
      s,
      i,
      score:
        words(s).reduce((a, w) => a + (freq.get(w) || 0), 0) /
        Math.sqrt(s.length),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .sort((a, b) => a.i - b.i)
    .map((r) => r.s)
    .join(" ");
}
import { askLocal } from "./model";
export function Intelligence() {
  const running = useRef<AbortController | null>(null);
  const [busy, setBusy] = useState(false);
  const rows = useRows("conversation"),
    [provider, choose] = useState("Local extraction"),
    [text, edit] = useState(""),
    [budget, limit] = useState("0"),
    [price, rate] = useState("0"),
    [ok, consent] = useState(false),
    [answer, show] = useState("");
  const tokens = Math.ceil(new TextEncoder().encode(text).length / 4),
    cost = (tokens * Number(price)) / 1000;
  const mock = provider === "Provider simulation";
  const spent = rows.reduce((n, r) => n + Number(r.v.cost || 0), 0);
  async function analyze() {
    if (!ok || !text.trim()) return;
    if (
      mock &&
      (!Number.isFinite(cost) || cost < 0 || spent + cost > Number(budget))
    )
      return show("Blocked by simulated budget");
    if (provider === "Browser AI") {
      consent(false);
      setBusy(true);
      show("");
      const request = new AbortController();
      running.current = request;
      try {
        show(await askLocal(text, request.signal));
      } catch {
        show(
          "Blocked · no ready local model, cancelled or unsupported. No download requested.",
        );
      } finally {
        setBusy(false);
        running.current = null;
      }
      return;
    }
    const result = extract(text);
    show(
      provider === "Study questions"
        ? result
            .split(/(?<=[.!?。！？])\s*/)
            .map((s) => "Recall · " + s.replace(/[\p{L}]{4,}/u, "_____"))
            .join("\n")
        : mock
          ? "Mock response · " + result
          : result,
    );
    consent(false);
  }
  return (
    <>
      <section>
        <h2>Document assistant</h2>
        <p>
          On this device only · no paid calls. Rank sentences by word frequency,
          make recall prompts, or simulate a provider budget. Browser AI
          requires an already available on-device model. It receives only your
          excerpt. Review generated content. No cloud fallback.
        </p>
        <fieldset disabled={busy}>
          <label>
            Provider / method
            <select
              value={provider}
              onChange={(e) => {
                choose(e.target.value);
                show("");
                consent(false);
              }}
            >
              {[
                "Local extraction",
                "Study questions",
                "Provider simulation",
                "Browser AI",
              ].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label>
            Approved excerpt
            <textarea
              maxLength={12000}
              value={text}
              onChange={(e) => {
                edit(e.target.value);
                show("");
                consent(false);
              }}
            />
          </label>
          {mock && (
            <div className="grid">
              <label>
                Simulated USD per 1k input tokens
                <input
                  type="number"
                  value={price}
                  min="0"
                  onChange={(e) => {
                    rate(e.target.value);
                    show("");
                  }}
                />
              </label>
              <label>
                Simulated USD limit
                <input
                  type="number"
                  value={budget}
                  min="0"
                  onChange={(e) => {
                    limit(e.target.value);
                    show("");
                  }}
                />
              </label>
            </div>
          )}
          <p>
            Rough input estimate · {tokens} tokens (bytes ÷ 4) · simulated USD{" "}
            {mock ? cost.toFixed(4) : "0"} · saved simulations{" "}
            {spent.toFixed(4)} USD
          </p>
          <label className="row">
            <input type="checkbox" checked={ok} onChange={() => consent(!ok)} />
            Allow this method to process this synthetic excerpt locally once
          </label>
          <button disabled={!text.trim() || !ok} onClick={analyze}>
            Analyze excerpt
          </button>
        </fieldset>
        {busy && (
          <button onClick={() => running.current?.abort()}>
            Cancel local inference
          </button>
        )}
        <pre role="status">{answer}</pre>
        {answer && !answer.startsWith("Blocked") && (
          <button
            onClick={async () => {
              await save("conversation", {
                title: provider,
                date: day(),
                text,
                answer,
                cost: String(mock ? cost : 0),
                tokens: String(tokens),
              });
              show("");
            }}
          >
            Save for comparison
          </button>
        )}
        <details>
          <summary>Compare saved responses · {rows.length}</summary>
          <div className="grid">
            {rows.map((r) => (
              <article key={r.id}>
                <h3>{r.v.title}</h3>
                <p>
                  {r.v.date} · {r.v.tokens} estimated tokens
                </p>
                <pre>{r.v.answer}</pre>
                <button
                  disabled={busy}
                  onClick={() => {
                    edit(r.v.text);
                    consent(false);
                    show("");
                  }}
                >
                  Reuse excerpt
                </button>
                <button onClick={() => remove(r)}>Delete</button>
              </article>
            ))}
          </div>
        </details>
      </section>
      <Records
        kind="agent"
        caption="Workflow"
        fields={[
          title,
          date,
          tags,
          ["type", "Operation", ["Local extraction", "Study questions"]],
          ["instructions", "Reusable context", "area"],
        ]}
      >
        {(r) => (
          <button
            disabled={busy}
            onClick={() => {
              choose(r.v.type);
              edit((r.v.instructions + "\n" + text).slice(0, 12000));
              consent(false);
              show("");
              window.scrollTo(0, 0);
            }}
          >
            Prepare workflow
          </button>
        )}
      </Records>
    </>
  );
}
