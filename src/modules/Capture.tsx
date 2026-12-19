import { useState, useRef, useEffect } from "react";
import { Plus, Eye, EyeOff } from "lucide-react";
import { day, set, usePref } from "../app/prefs";
import { save, undoCreate, type Values } from "../database/store";
export const captures = {
  Task: "agenda",
  Note: "note",
  Expense: "finance",
  Journal: "journal",
} as const;
type Capture = keyof typeof captures;
export function capture(type: Capture) {
  window.dispatchEvent(new CustomEvent("will-capture", { detail: type }));
}
const draftKey = "will.capture.draft";
function blank() {
  return { title: "", date: day(), body: "", amount: "" };
}
type Draft = ReturnType<typeof blank>;
function safeDraft() {
  try {
    const data = JSON.parse(sessionStorage.getItem(draftKey) || "null");
    if (
      data &&
      ["Note", "Task"].includes(data.type) &&
      Object.keys(blank()).every((k) => typeof data.form?.[k] === "string")
    )
      return data as { type: Capture; form: Draft };
  } catch {
    /* Browser storage may be disabled. */
  }
}
export function CaptureTools() {
  const dialog = useRef<HTMLDialogElement>(null),
    titleInput = useRef<HTMLInputElement>(null),
    [type, choose] = useState<Capture>("Task"),
    [form, edit] = useState(blank),
    [msg, report] = useState(""),
    [busy, wait] = useState(false),
    [visible, mount] = useState(false),
    [undo, remember] = useState<{ id: string; updated: string }>(),
    [recovery, recover] = useState(safeDraft);
  const masked = usePref("privacy", "true") === "true",
    drafts = usePref("drafts") === "true";
  function clear() {
    sessionStorage.removeItem(draftKey);
    recover(undefined);
  }
  useEffect(() => {
    if (!drafts) clear();
  }, [drafts]);
  useEffect(() => {
    function show(e: Event) {
      const target = (e as CustomEvent<Capture>).detail;
      if (!Object.hasOwn(captures, target)) return;
      choose(target);
      edit(blank());
      report("");
      remember(undefined);
      mount(true);
    }
    window.addEventListener("will-capture", show);
    return () => window.removeEventListener("will-capture", show);
  }, []);
  useEffect(() => {
    if (visible) {
      dialog.current?.showModal();
      titleInput.current?.focus();
    }
  }, [visible]);
  function change(next: Draft) {
    edit(next);
    remember(undefined);
    report("");
    if (drafts && ["Task", "Note"].includes(type)) {
      try {
        if (!next.title && !next.body) {
          clear();
          return;
        }
        const candidate = { form: next, type };
        sessionStorage.setItem(draftKey, JSON.stringify(candidate));
        recover(candidate);
      } catch {
        report("This tab cannot save drafts.");
      }
    }
  }
  return (
    <>
      <button
        aria-label="Quick capture"
        title="Quick capture"
        onClick={() => capture("Task")}
      >
        <Plus />
      </button>
      <button
        title={masked ? "Show previews" : "Hide previews"}
        aria-label={masked ? "Show previews" : "Hide previews"}

        onClick={() => set("privacy", String(!masked))}
      >
        {masked ? <EyeOff /> : <Eye />}
        <span className="mask-label">
          {masked ? "Show previews" : "Hide previews"}
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="capture-title"
        onClose={() => {
          mount(false);
          edit(blank());
          report("");
          remember(undefined);
        }}
      >
        {visible && (
          <>
            <div className="between">
              <h2 id="capture-title">Quick capture</h2>
              <button onClick={() => dialog.current?.close()}>Close</button>
            </div>
            {recovery && drafts && (
              <div className="row">
                <button
                  onClick={() => {
                    edit(recovery.form);
                    choose(recovery.type);
                    report("");
                    remember(undefined);
                  }}
                >
                  Recover {recovery.type.toLowerCase()} draft
                </button>
                <button onClick={clear}>Discard draft</button>
              </div>
            )}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (busy) return;
                if (!form.title.trim()) {
                  report("Add a title.");
                  return;
                }
                const v: Values = { title: form.title.trim(), date: form.date };
                if (type === "Task")
                  Object.assign(v, {
                    type: "Task",
                    status: "Open",
                    priority: "Normal",
                    notes: form.body,
                  });
                if (type === "Expense")
                  Object.assign(v, {
                    type: "Expense",
                    category: form.body,
                    amount: form.amount,
                  });
                if (type === "Journal") v.insight = form.body;
                if (type === "Note") v.body = form.body;
                wait(true);
                try {
                  const record = await save(captures[type], v);
                  if (type === recovery?.type) clear();
                  edit(blank());
                  remember(record);
                  report(type + " saved.");
                } catch {
                  report(
                    "Could not save. Check date, amount, and available space.",
                  );
                } finally {
                  wait(false);
                }
              }}
            >
              <label>
                Capture type
                <select
                  value={type}
                  onChange={(e) => {
                    choose(e.target.value as Capture);
                    edit(blank());
                    remember(undefined);
                    report("");
                  }}
                >
                  {Object.keys(captures).map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </select>
              </label>
              <label>
                {type === "Journal" ? "Completed work" : "Title"}
                <input
                  ref={titleInput}
                  value={form.title}
                  required
                  autoComplete="off"
                  maxLength={300}
                  onChange={(e) => change({ ...form, title: e.target.value })}
                />
              </label>
              <label>
                {type === "Task" ? "Due date" : "Date"}
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => change({ ...form, date: e.target.value })}
                />
              </label>
              {type === "Expense" && (
                <label>
                  Amount (MYR)
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    max="999999999.99"
                    required
                    value={form.amount}
                    onChange={(e) =>
                      change({ ...form, amount: e.target.value })
                    }
                  />
                </label>
              )}
              <label>
                {type === "Expense"
                  ? "Category"
                  : type === "Journal"
                    ? "Insight"
                    : "Details"}
                <textarea
                  value={form.body}
                  autoComplete="off"
                  maxLength={5000}
                  onChange={(e) => change({ ...form, body: e.target.value })}
                />
              </label>
              <button disabled={busy} className="primary">
                Save {type.toLowerCase()}
              </button>
            </form>
            <p role="status">{msg}</p>
            {undo && (
              <button
                onClick={async () => {
                  try {
                    await undoCreate(undo);
                    report("Save undone.");
                    remember(undefined);
                  } catch {
                    report("Record changed. Review it in the app.");
                  }
                }}
              >
                Undo save
              </button>
            )}
            <p>
              {drafts
                ? "This tab can recover the latest task or note."
                : "Enable task and note drafts in Settings."}{" "}
              Never enter passwords or confidential data.
            </p>
          </>
        )}
      </dialog>
    </>
  );
}
