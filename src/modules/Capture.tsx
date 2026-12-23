import { useEdits } from "../app/edits";
import { useState, useRef, useEffect, useLayoutEffect } from "react";
import {
  Plus,
  Eye,
  EyeOff,
  X,
  Check,
  RotateCcw,
  CircleCheck,
  Wallet,
  StickyNote,
  BookOpen,
} from "lucide-react";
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
export const captureIcons = {
  Task: CircleCheck,
  Expense: Wallet,
  Note: StickyNote,
  Journal: BookOpen,
};
export function capture(type: Capture) {
  window.dispatchEvent(new CustomEvent("will-capture", { detail: type }));
}
const draftKey = "will.capture.draft";
function blank() {
  return { title: "", date: day(), body: "", amount: "" };
}
type Draft = ReturnType<typeof blank> & { pinned?: boolean };
function changed(d: Draft) {
  return !!(d.title || d.body || d.amount || d.pinned);
}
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
  const [today, refreshDay] = useState(day);
  const [closing, ask] = useState(false);
  const [storageWarning, warn] = useState(false);
  const keepEditing = useRef<HTMLButtonElement>(null);
  const amountInput = useRef<HTMLInputElement>(null),
    writing = useRef(false),
    composing = useRef(false);
  const [parked, park] = useState<Partial<Record<Capture, Draft>>>({});

  const dialog = useRef<HTMLDialogElement>(null),
    titleInput = useRef<HTMLInputElement>(null),
    [type, choose] = useState<Capture>("Task"),
    [form, edit] = useState<Draft>(blank),
    [msg, report] = useState(""),
    [retry, offerRetry] = useState(false),
    [busy, wait] = useState(false),
    [visible, mount] = useState(false),
    [undo, remember] = useState<Row>(),
    [recovery, recover] = useState(safeDraft);
  const masked = usePref("privacy", "true") === "true",
    drafts = usePref("drafts") === "true";
  const pending = Object.entries({ ...parked, [type]: form }).filter(([, d]) =>
    changed(d),
  );
  const dirty = visible && pending.length > 0;
  const retained =
    drafts && recovery && pending.find(([, d]) => d === recovery.form);
  const retainedType: Capture =
    retained && retained[0] === "Note" ? "Note" : "Task";
  function keepCopy() {
    if (!retained || !recovery) return;
    if (recovery.type !== retainedType) {
      const copy = { type: retainedType, form: recovery.form };
      try {
        sessionStorage.setItem(draftKey, JSON.stringify(copy));
        recover(copy);
      } catch {
        ask(false);
        report(
          zh
            ? "无法保留转换后的草稿。"
            : "This tab cannot keep the converted draft.",
        );
        return;
      }
    }
    finish();
  }
  const pendingNames = pending
    .map(([name]) =>
      zh
        ? { Task: "任务", Note: "笔记", Expense: "支出", Journal: "日记" }[name]
        : name,
    )
    .join(zh ? "、" : ", ");
  useEdits(dirty, busy);
  // Native close events are queued. Clear this session before another
  // keyboard shortcut can open the sheet, even for the same capture type.
  function finish() {
    ask(false);
    park({});
    composing.current = false;
    mount(false);
    edit(blank());
    report("");
    remember(undefined);
    dialog.current?.close();
  }
  function close() {
    if (writing.current) return;
    if (dirty) ask(!closing);
    else finish();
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
    edit(
      restored ??
        (compatible
          ? form
          : form.pinned
            ? { ...blank(), date: form.date, pinned: true }
            : blank()),
    );
    offerRetry(false);
    choose(next);
    remember(undefined);
    report("");
  }
  function clear() {
    try {
      sessionStorage.removeItem(draftKey);
      warn(false);
      recover(undefined);
      return true;
    } catch {
      warn(true);
      return false;
    }
  }
  useEffect(() => {
    if (!drafts) clear();
  }, [drafts]);
  useEffect(() => {
    function show(e: Event) {
      const target = (e as CustomEvent<Capture>).detail;
      if (dialog.current?.open || !Object.hasOwn(captures, target)) return;
      refreshDay(day());
      ask(false);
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
  useLayoutEffect(() => {
    if (visible && !closing) {
      dialog.current?.showModal();
      (type === "Expense" ? amountInput : titleInput).current?.focus();
    } else if (closing) keepEditing.current?.focus();
  }, [visible, type, closing]);
  useEffect(() => {
    if (!visible) return;
    const refresh = () => refreshDay(day());
    const interval = setInterval(refresh, 30000);
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(interval);
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [visible]);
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
    // Timers can be paused while the browser is in the background.
    if (!changed(form) && !next.pinned) {
      next.date = day();
      refreshDay(next.date);
    }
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
        warn(false);
        recover(candidate);
      } catch {
        report("This tab cannot save drafts.");
      }
    }
  }
  return (
    <>
      <button
        className="capture-open"
        aria-haspopup="dialog"
        aria-label="Quick capture"
        title="Quick capture"
        onClick={() => capture("Task")}
      >
        <Plus aria-hidden="true" />
        <span>Quick capture</span>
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
        aria-labelledby={closing ? "capture-decision" : "capture-title"}
        onClose={(event) => {
          if (!event.currentTarget.open && visible) finish();
        }}
      >
        {visible && storageWarning && (
          <p role="alert">
            {zh
              ? "无法删除草稿。此标签页可能仍保留未加密的副本。"
              : "Could not remove the draft. This tab may still contain an unencrypted copy."}
          </p>
        )}
        {visible && closing && (
          <div className="capture-decision" lang={zh ? "zh-Hans" : "en"}>
            <h2 id="capture-decision">
              {zh ? "关闭快速记录？" : "Close quick capture?"}
            </h2>
            <p>
              {zh ? "未保存的内容" : "Unsaved entries"} · {pendingNames}
            </p>
            {retained && (
              <p>
                {zh
                  ? "仅可保留此标签页中未加密的" +
                    (retainedType === "Task" ? "任务" : "笔记") +
                    "草稿。其他未保存的内容将丢失。"
                  : "Only the " +
                    retainedType.toLowerCase() +
                    " draft can stay in this tab, unencrypted. Other unsaved entries will be lost."}
              </p>
            )}
            {!retained && drafts && recovery && (
              <p>
                {zh
                  ? "之前保留的草稿不会被删除。"
                  : "Your previously retained tab draft will stay."}
              </p>
            )}
            <button ref={keepEditing} onClick={() => ask(false)}>
              {zh ? "继续编辑" : "Keep editing"}
            </button>
            {retained && (
              <button onClick={keepCopy}>
                {zh ? "关闭并保留此标签页草稿" : "Close and keep tab draft"}
              </button>
            )}
            <button
              onClick={() => {
                if (!retained || clear()) finish();
              }}
            >
              {pending.length > 1
                ? zh
                  ? "放弃所有未保存的内容"
                  : "Discard all unsaved entries"
                : retained
                  ? zh
                    ? "放弃此草稿"
                    : "Discard this draft"
                  : zh
                    ? "放弃未保存的内容"
                    : "Discard unsaved entry"}
            </button>
          </div>
        )}
        {visible && (
          <div hidden={closing}>
            <div className="between">
              <h2 id="capture-title">Quick capture</h2>
              <button
                className="icon-control"
                onClick={close}
                aria-label="Close"
                title="Close"
              >
                <X aria-hidden="true" />
              </button>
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
                else if (
                  e.key === "Enter" &&
                  (e.ctrlKey || e.metaKey) &&
                  (e.target instanceof HTMLInputElement ||
                    e.target instanceof HTMLTextAreaElement)
                ) {
                  e.preventDefault();
                  if (!e.repeat && !busy && !writing.current)
                    e.currentTarget.requestSubmit(submit.current ?? undefined);
                }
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
                const v: Values = {
                  title: form.title.trim(),
                  date: form.date,
                };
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
                  refreshDay(day());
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
                    value={changed(form) ? form.date : today}
                    onChange={(e) =>
                      change({ ...form, date: e.target.value, pinned: true })
                    }
                  />
                </label>
                {changed(form) && !form.pinned && form.date !== today && (
                  <div className="row">
                    <button
                      type="button"
                      onClick={() => change({ ...form, pinned: true })}
                    >
                      {(zh ? "保留 " : "Keep ") + form.date}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        change({ ...form, pinned: true, date: day() })
                      }
                    >
                      {(zh ? "使用 " : "Use ") + today}
                    </button>
                  </div>
                )}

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
                  aria-keyshortcuts="Control+Enter Meta+Enter"
                  title="Save with Ctrl + Enter or ⌘ + Enter"
                  aria-busy={busy}
                  disabled={busy}
                  className="primary"
                  aria-describedby={retry ? "capture-feedback" : undefined}
                >
                  {retry ? (
                    <RotateCcw aria-hidden="true" />
                  ) : (
                    <Check aria-hidden="true" />
                  )}
                  {retry
                    ? zh
                      ? "重试"
                      : "Retry"
                    : "Save " + type.toLowerCase()}
                </button>
              </div>
            </form>
            {!retry && !invalidAmount && <p role="status">{msg}</p>}
            {undo?.kind === "finance" && (
              <p>
                {zh ? "已保存在此设备" : "Saved on this device"} · {undo.v.date}
              </p>
            )}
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
          </div>
        )}
      </dialog>
    </>
  );
}
