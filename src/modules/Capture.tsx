import { useEdits } from "../app/edits";
import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { Plus, Eye, EyeOff } from "lucide-react";
import { day, set, usePref } from "../app/prefs";
import { validAmount } from "../database/validation";
import {
  save,
  UndoConflict,
  undoCreate,
  type Row,
  type Values,
} from "../database/store";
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
  const submit = useRef<HTMLButtonElement>(null);
  const zh = usePref("language") === "中文";
  const amountError = zh
    ? "请输入有效的马币金额，最多两位小数。"
    : "Enter a valid MYR amount with up to two decimal places.";
  const openedDay = useRef("");
  const amountInput = useRef<HTMLInputElement>(null),
    writing = useRef(false),
    composing = useRef(false);
  const [parked, park] = useState<Partial<Record<Capture, Draft>>>({});

  const dialog = useRef<HTMLDialogElement>(null),
    titleInput = useRef<HTMLInputElement>(null),
    [type, choose] = useState<Capture>("Task"),
    [form, edit] = useState(blank),
    [msg, report] = useState(""),
    [retry, offerRetry] = useState(false),
    [busy, wait] = useState(false),
    [visible, mount] = useState(false),
    [undo, remember] = useState<Row>(),
    [recovery, recover] = useState(safeDraft);
  const masked = usePref("privacy", "true") === "true",
    drafts = usePref("drafts") === "true";
  function changed(d: Draft) {
    return !!(d.title || d.body || d.amount || d.date !== openedDay.current);
  }
  const dirty =
    visible && (changed(form) || Object.values(parked).some(changed));
  useEdits(dirty, busy);
  function close() {
    if (
      !writing.current &&
      (!dirty ||
        confirm("Close and discard unsaved changes across capture types?"))
    )
      dialog.current?.close();
  }
  function switchType(next: Capture) {
    const previous = { ...parked, [type]: form };
    const restored = previous[next];
    delete previous[next];

    const compatible =
      (next === "Task" || next === "Note") &&
      (type === "Task" || type === "Note");
    if (compatible && !restored) delete previous[type];
    park(previous);
    // Keep the draft identity across compatible conversions. A parked or
    // unrelated tab draft must survive the next successful write.
    edit(restored ?? (compatible ? form : { ...blank(), date: form.date }));
    offerRetry(false);
    choose(next);
    remember(undefined);
    report("");
  }
  function clear() {
    try {
      sessionStorage.removeItem(draftKey);
    } catch {
      /* Tab storage may be unavailable. */
    }
    recover(undefined);
  }
  useEffect(() => {
    if (!drafts) clear();
  }, [drafts]);
  useEffect(() => {
    function show(e: Event) {
      const target = (e as CustomEvent<Capture>).detail;
      if (dialog.current?.open || !Object.hasOwn(captures, target)) return;
      openedDay.current = day();
      choose(target);
      offerRetry(false);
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
      (type === "Expense" ? amountInput : titleInput).current?.focus();
    }
  }, [visible, type]);
  useLayoutEffect(() => {
    if (undo && dialog.current?.open) {
      (type === "Expense" ? amountInput : titleInput).current?.focus();
    }
  }, [undo, type]);
  useLayoutEffect(() => {
    if (retry && !busy && dialog.current?.open) submit.current?.focus();
  }, [retry, busy]);
  useEffect(() => {
    const sheet = dialog.current,
      viewport = window.visualViewport;
    if (!visible || !sheet || !viewport) return;
    // Keyboard overlays can reduce the visible height without resizing the layout.
    const reset = () => {
      sheet.removeAttribute("data-keyboard");
      sheet.style.removeProperty("--capture-height");
      sheet.style.removeProperty("--capture-top");
    };
    const fit = () => {
      if (viewport.scale !== 1 || viewport.height >= window.innerHeight) {
        reset();
        return;
      }
      sheet.setAttribute("data-keyboard", "");
      sheet.style.setProperty("--capture-height", viewport.height + "px");
      sheet.style.setProperty("--capture-top", viewport.offsetTop + "px");
      const field = document.activeElement;
      const actions = sheet.querySelector(".capture-actions");
      if (
        !field ||
        !actions ||
        !sheet.contains(field) ||
        !field.matches("input,select,textarea")
      )
        return;
      const { top, bottom } = field.getBoundingClientRect();
      const lower = actions.getBoundingClientRect().top - 8;
      const upper = viewport.offsetTop + 8;
      if (bottom > lower)
        sheet.scrollTop += Math.min(top - upper, bottom - lower);
      else if (top < upper) sheet.scrollTop += top - upper;
    };
    fit();
    sheet.addEventListener("focusin", fit);
    viewport.addEventListener("resize", fit);
    viewport.addEventListener("scroll", fit);
    return () => {
      sheet.removeEventListener("focusin", fit);
      viewport.removeEventListener("resize", fit);
      viewport.removeEventListener("scroll", fit);
      reset();
    };
  }, [visible]);
  const invalidAmount = type === "Expense" && msg === amountError;
  function change(next: Draft) {
    offerRetry(false);
    edit(next);
    remember(undefined);
    report("");
    if (drafts && ["Task", "Note"].includes(type)) {
      try {
        if (!next.title && !next.body) {
          if (recovery?.form === form) clear();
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
        className="capture-sheet"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        aria-labelledby="capture-title"
        onClose={() => {
          park({});
          composing.current = false;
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
              <button onClick={close}>Close</button>
            </div>
            {recovery && drafts && (
              <div className="row">
                <button
                  disabled={busy}
                  onClick={() => {
                    if (
                      dirty &&
                      !confirm(
                        "Replace the current capture with the tab draft?",
                      )
                    )
                      return;
                    offerRetry(false);
                    edit(recovery.form);
                    choose(recovery.type);
                    report("");
                    remember(undefined);
                  }}
                >
                  Recover {recovery.type.toLowerCase()} draft
                </button>
                <button disabled={busy} onClick={clear}>
                  Discard draft
                </button>
              </div>
            )}
            <form
              autoComplete="off"
              onCompositionStart={() => {
                composing.current = true;
              }}
              onCompositionEnd={() => {
                composing.current = false;
              }}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  (composing.current ||
                    e.nativeEvent.isComposing ||
                    e.keyCode === 229)
                )
                  e.preventDefault();
              }}
              onSubmit={async (e) => {
                e.preventDefault();
                if (busy || writing.current || composing.current) return;
                if (type === "Expense" && !validAmount(form.amount)) {
                  offerRetry(false);
                  amountInput.current?.focus();
                  report(amountError);
                  return;
                }
                if (!form.title.trim()) {
                  titleInput.current?.focus();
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
                writing.current = true;
                wait(true);
                try {
                  const record = await save(captures[type], v);
                  if (form === recovery?.form) clear();
                  offerRetry(false);
                  openedDay.current = day();
                  edit(blank());
                  remember(record);
                  report(
                    type === "Expense"
                      ? "Expense saved here."
                      : type + " saved.",
                  );
                } catch {
                  offerRetry(true);
                  report(
                    zh
                      ? "未能保存。内容仍在，请重试。"
                      : "Could not save. Your entry is still here.",
                  );
                } finally {
                  writing.current = false;
                  wait(false);
                }
              }}
            >
              <fieldset className="edit-fields" disabled={busy}>
                <label>
                  Capture type
                  <select
                    value={type}
                    onChange={(e) => {
                      switchType(e.target.value as Capture);
                    }}
                  >
                    {Object.keys(captures).map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                </label>
                {type === "Expense" && (
                  <label>
                    Amount (MYR)
                    <input
                      ref={amountInput}
                      aria-invalid={invalidAmount || undefined}
                      aria-describedby={
                        invalidAmount ? "amount-error" : undefined
                      }
                      onInvalid={() => {
                        offerRetry(false);
                        report(amountError);
                      }}
                      inputMode="decimal"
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
                    max="9999-12-31"
                    value={form.date}
                    onChange={(e) => change({ ...form, date: e.target.value })}
                  />
                </label>

                <details key={type}>
                  <summary>Details</summary>
                  <label>
                    {type === "Expense"
                      ? "Category"
                      : type === "Journal"
                        ? "Insight"
                        : "Additional details"}
                    <textarea
                      value={form.body}
                      autoComplete="off"
                      maxLength={5000}
                      onChange={(e) =>
                        change({ ...form, body: e.target.value })
                      }
                    />
                  </label>
                </details>
              </fieldset>
              {Object.entries(parked)
                .filter(([, d]) => changed(d))
                .map(([name]) => (
                  <button
                    key={name}
                    disabled={busy}
                    type="button"
                    onClick={() => switchType(name as Capture)}
                  >
                    Resume unsaved {name.toLowerCase()}
                  </button>
                ))}
              <div className="capture-actions">
                {retry || invalidAmount ? (
                  <p
                    id={retry ? "capture-feedback" : "amount-error"}
                    role="status"
                    lang={zh ? "zh-Hans" : "en"}
                  >
                    {msg}
                  </p>
                ) : (
                  changed(form) && <span>Unsaved</span>
                )}
                <button type="button" disabled={busy} onClick={close}>
                  Cancel
                </button>
                <button
                  ref={submit}
                  disabled={busy}
                  className="primary"
                  aria-describedby={retry ? "capture-feedback" : undefined}
                >
                  {retry
                    ? zh
                      ? "重试"
                      : "Retry"
                    : "Save " + type.toLowerCase()}
                </button>
              </div>
            </form>
            {!retry && !invalidAmount && <p role="status">{msg}</p>}
            {undo && (
              <button
                disabled={busy}
                onClick={async () => {
                  if (writing.current) return;
                  writing.current = true;
                  wait(true);
                  try {
                    await undoCreate(undo);
                    report("Save undone.");
                    remember(undefined);
                  } catch (error) {
                    if (!(error instanceof UndoConflict))
                      report("Could not undo. Check storage and try again.");
                    else
                      report(
                        error.reason === "linked"
                          ? "Another record is linked to this entry. Nothing was removed."
                          : "Record changed. Review it in the app.",
                      );
                  } finally {
                    writing.current = false;
                    wait(false);
                  }
                }}
              >
                Undo save
              </button>
            )}
            <p>
              {drafts
                ? "This tab keeps the latest task or note unencrypted."
                : "Enable task and note drafts in Settings."}{" "}
              Other unsaved edits can be lost when the tab closes. Never enter
              passwords.
            </p>
          </>
        )}
      </dialog>
    </>
  );
}
