import { useRef, useState, useEffect } from "react";
import { Records, title, date, tags } from "../components/Records";
import { privateBuild } from "../app/Session";
function Tester() {
  const [url, target] = useState("/api/demo"),
    [method, choose] = useState("GET"),
    [body, change] = useState(""),
    [header, edit] = useState("{}"),
    [result, report] = useState("");
  async function run() {
    try {
      if (url !== "/api/demo") throw Error();
      const headers = JSON.parse(header);
      if (
        !headers ||
        typeof headers !== "object" ||
        Object.keys(headers).some(
          (k) => !["x-example", "content-type"].includes(k.toLowerCase()),
        )
      )
        throw Error();
      if (!confirm("Send synthetic input to this loopback endpoint?")) return;
      const res = await fetch(url, {
        method,
        headers,
        body: method === "GET" ? undefined : body,
        credentials: "omit",
        redirect: "error",
        signal: AbortSignal.timeout(5000),
      });
      report(res.status + " " + (await res.text()));
    } catch {
      report(
        "Blocked or unavailable. Use /api/demo and JSON headers Content-Type or X-Example only.",
      );
    }
  }
  return (
    <section>
      <h2>API tester</h2>
      <p>
        This demo sends sample data only to its local test endpoint. Do not
        enter credentials. External addresses are disabled.
      </p>
      <div className="grid">
        <label>
          Method
          <select value={method} onChange={(e) => choose(e.target.value)}>
            {["GET", "POST", "PUT", "PATCH", "DELETE"].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Request URL
          <input value={url} onChange={(e) => target(e.target.value)} />
        </label>
      </div>
      <label>
        JSON headers
        <input value={header} onChange={(e) => edit(e.target.value)} />
      </label>
      <label>
        Request body
        <textarea
          disabled={method === "GET"}
          value={body}
          onChange={(e) => change(e.target.value)}
        />
      </label>
      <button onClick={run}>Review & send</button>
      <pre role="status">{result}</pre>
    </section>
  );
}
export default function Developer() {
  const [mode, choose] = useState("JSON"),
    [input, change] = useState(""),
    [output, report] = useState(""),
    [pattern, set] = useState(""),
    [flags, options] = useState("gi");
  const worker = useRef<Worker | null>(null),
    timer = useRef(0);
  function cancel() {
    worker.current?.terminate();
    clearTimeout(timer.current);
  }
  useEffect(() => cancel, []);
  function run() {
    cancel();
    report("Working…");
    const w = new Worker(new URL("./developer.worker.ts", import.meta.url), {
      type: "module",
    });
    worker.current = w;
    w.onmessage = (e) => {
      cancel();
      report(e.data);
    };
    timer.current = window.setTimeout(() => {
      cancel();
      report("Stopped after time limit.");
    }, 1500);
    w.postMessage({ mode, input, pattern, flags });
  }
  return (
    <>
      <section>
        <label>
          Operation
          <select value={mode} onChange={(e) => choose(e.target.value)}>
            {["JSON", "Minify", "Regex", "SQL", "Encode", "Decode"].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <p>
          Base64 uses UTF-8 and does not encrypt text. The SQL tool formats
          queries without running them. Regex returns up to 200 matches.
        </p>
        {mode === "Regex" && (
          <div className="grid">
            <label>
              Pattern
              <input value={pattern} onChange={(e) => set(e.target.value)} />
            </label>
            <label>
              Flags
              <input value={flags} onChange={(e) => options(e.target.value)} />
            </label>
          </div>
        )}
        <label>
          Source
          <textarea
            maxLength={100000}
            value={input}
            onChange={(e) => change(e.target.value)}
          />
        </label>
        <button className="primary" onClick={run}>
          Run locally
        </button>
        <pre role="status">{output}</pre>
      </section>
      {privateBuild ? (
        <section>
          <h2>API tester</h2>
          <p>
            The test endpoint is available only in the separate loopback demo.
          </p>
        </section>
      ) : (
        <Tester />
      )}
      <Records
        kind="snippet"
        caption="Snippet"
        fields={[title, date, tags, ["code", "Source code", "area"]]}
      >
        {(r) => <pre>{r.v.code}</pre>}
      </Records>
    </>
  );
}
