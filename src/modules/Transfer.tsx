import { Comparison } from "./Comparison";
import { history, key, remember } from "../database/deletion";
import { useBackupStatus, type Inspection } from "./backupStatus";
import { coverageMessage } from "./coverageMessage";
import { Link, useLocation } from "react-router-dom";
import { useState, useMemo, useEffect, useRef } from "react";
import { useFresh } from "../app/Session";
import { set, usePref } from "../app/prefs";
import { unseal, seal, type BackupImage } from "../database/crypto";
import { IncomingReview } from "./IncomingReview";
import { ReceiverReview } from "./ReceiverReview";
import {
  planRecovery,
  isComplete,
  type NoteChoice,
} from "../database/recovery";
import {
  readWorkspace,
  workspaceRevision,
  applyRecovery,
  OutdatedReview,
  sameRows,
  kinds,
  download,
  type Kind,
  type Row,
} from "../database/store";

type Review = {
  image: BackupImage;
  local: Row[];
  log: string;
  reviewedAt: number;
};
export function Transfer({ selectAll }: { selectAll: () => void }) {
  const status = useBackupStatus();
  const passwordInput = useRef<HTMLInputElement>(null);
  const [inspection, checked] = useState<{
    result: Inspection;
    revision: number;
  }>();
  const verify = useFresh();
  const log = usePref(key);
  useEffect(() => {
    remember([]);
  }, []);
  const target = useLocation().hash;
  const masked = usePref("privacy", "true") === "true";
  const zh = usePref("language") === "中文";
  const [imported, showReview] = useState(false);
  const [review, open] = useState<Review>(),
    [pass, edit] = useState(""),
    [msg, report] = useState(""),
    [busy, lock] = useState(false);
  const [choices, compose] = useState(new Map<string, NoteChoice>()),
    [includedIds, include] = useState(new Set<string>());
  const [selected, select] = useState<Kind[]>([]),
    [merged, allowMerge] = useState<string[]>([]),
    [replaced, allowReplacement] = useState<string[]>([]),
    [full, replace] = useState(false);
  const [take, allow] = full
    ? ([replaced, allowReplacement] as const)
    : ([merged, allowMerge] as const);
  const [checkpoint, stage] = useState<"start" | "saved" | "verified">("start"),
    [confirmText, type] = useState("");
  const past = useMemo(
    () =>
      new Map(
        history(review?.log || "", review?.reviewedAt).map((r) => [
          r.id,
          new Date(r.at).toISOString(),
        ]),
      ),
    [review],
  );
  const originals = useMemo(
    () => new Map(review?.local.map((r) => [r.id, r])),
    [review],
  );
  const plan = useMemo(
    () =>
      review
        ? planRecovery(
            review.local,
            review.image,
            selected,
            take,
            full,
            [...past.keys()],
            choices,
            includedIds,
          )
        : null,
    [review, selected, take, full, past, choices, includedIds],
  );
  function reset() {
    checked(undefined);
    compose(new Map());
    include(new Set());
    open(undefined);
    edit("");
    select([]);
    allowMerge([]);
    allowReplacement([]);
    replace(false);
    stage("start");
    type("");
  }
  function stamp(key: string) {
    try {
      set(key, new Date().toISOString());
    } catch {
      report("Completed, but the activity time could not be saved.");
    }
  }
  async function inspect(file: File, check: boolean) {
    showReview(false);
    lock(true);
    report("");
    try {
      if (!(await verify("Verify encrypted file"))) return;
      const image = await unseal(file, pass);
      if (check && review) {
        if (!isComplete(image) || !sameRows(review.local, image.rows))
          throw Error();
        stage("verified");
        stamp("checkpointVerified");
        report("Checkpoint matches this workspace.");
      } else {
        const included = kinds.filter((k) =>
          image.rows.some((r) => r.kind === k),
        );
        const reviewedAt = Date.now();
        history(log, reviewedAt);
        const snapshot = workspaceRevision();
        const rows = await readWorkspace();
        planRecovery(rows, image, included, []);
        reset();
        open({ image, local: rows, log, reviewedAt });
        select(included);
        try {
          const detail = await status.inspect(file, image, rows, snapshot);
          if (detail) checked({ result: detail, revision: snapshot });
        } catch {
          report(
            zh
              ? "文件已打开。未更改任何记录。无法保存检查结果。"
              : "File opened. No records changed. Could not record the verification.",
          );
        }
      }
    } catch {
      report(
        check
          ? "Checkpoint mismatch. Reopen the saved checkpoint with its passphrase."
          : "Cannot verify this file. Check the passphrase, file size, format, IDs and version. No records changed.",
      );
    } finally {
      lock(false);
      edit("");
    }
  }
  async function saveCheckpoint() {
    if (!review) return;
    lock(true);
    try {
      if (!(await verify("Export pre-replacement checkpoint"))) return;
      const file = await seal(review.local, pass, [...kinds]);
      download("before-replacement.will", file);
      stage("saved");
      report("Reopen the saved checkpoint to verify it.");
    } catch {
      report("Checkpoint unavailable. Use merge or free storage and retry.");
    } finally {
      lock(false);
      edit("");
    }
  }
  const ready =
    !full || (checkpoint === "verified" && confirmText === "REPLACE");
  async function commit() {
    if (!review || !plan || !ready || plan.errors.length || busy) return;
    const untracked = plan.uncertain.filter(
      (r) => full || includedIds.has(r.id),
    ).length;
    const notice = untracked
      ? untracked +
        " file-only records have uncertain deletion history. They may bring back deleted items. Include them?\n\n"
      : "";
    if (
      !confirm(
        notice +
          (full
            ? "Replace all local records and remove " +
              plan.removed.length +
              " unmatched records?"
            : "Add " +
              plan.additions.length +
              " and update " +
              plan.updates.length +
              " selected records?"),
      )
    )
      return;
    lock(true);
    try {
      if (!(await verify(full ? "Replace all records" : "Merge records")))
        return;
      await applyRecovery(
        review.local,
        plan.result,
        plan.writes,
        full,
        review.log,
        review.reviewedAt,
      );
      reset();
      report(
        (full ? "Replacement verified" : "Merged successfully") +
          " · " +
          plan.additions.length +
          " added, " +
          plan.updates.length +
          " updated, " +
          plan.removed.length +
          " removed. Verified " +
          plan.result.length +
          " records." +
          (plan.warnings.length
            ? " Review links. " + plan.warnings.join(" ")
            : ""),
      );
      stamp("recovered");
      showReview(true);
    } catch (error) {
      reset();
      report(
        error instanceof OutdatedReview
          ? "Records changed. Reopen the comparison. No changes committed."
          : "No changes committed. Check storage space and reopen the file for a fresh preview.",
      );
    } finally {
      lock(false);
    }
  }
  function fileField(check = false) {
    return (
      <>
        <label>
          {check ? "Checkpoint passphrase" : "Transfer passphrase"}
          <input
            ref={check ? undefined : passwordInput}
            autoComplete="off"
            type="password"
            value={pass}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        {check && checkpoint === "start" ? (
          <button disabled={pass.length < 12} onClick={saveCheckpoint}>
            Download encrypted checkpoint
          </button>
        ) : (
          <label>
            {check
              ? "Verify saved checkpoint"
              : "Open transfer or verify backup"}
            <input
              type="file"
              accept=".will"
              disabled={pass.length < 12}
              ref={(node) => {
                if (!node) return;
                function cancel() {
                  showReview(false);
                  edit("");
                  report("Selection cancelled. No records changed.");
                }
                node.addEventListener("cancel", cancel);
                return () => node.removeEventListener("cancel", cancel);
              }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void inspect(file, check);
              }}
            />
          </label>
        )}
      </>
    );
  }
  const stale = inspection?.revision !== status.revision;
  const result = inspection?.result;
  const tracked = result?.scope === "full" && result.id === status.info?.id;
  return (
    <details
      tabIndex={-1}
      id="transfer"
      open={target === "#transfer" || undefined}
    >
      <summary>Merge from another device or verify a backup</summary>
      <p id="transfer-result" role="status">
        {busy
          ? zh
            ? "正在检查…"
            : "Checking…"
          : msg || (result && coverageMessage(result, stale, tracked, zh))}
      </p>
      {!busy && !msg && stale && result && (
        <button
          onClick={() => {
            reset();
            report(
              zh
                ? "预览已关闭。请重新打开文件。"
                : "Preview discarded. Reopen the file to compare again.",
            );
            requestAnimationFrame(() => passwordInput.current?.focus());
          }}
        >
          {zh ? "放弃预览并重新比较" : "Discard preview and compare again"}
        </button>
      )}
      {!busy && !msg && !stale && tracked && !result.coverage.equal && (
        <Link to="/app/settings#export" onClick={selectAll}>
          {zh ? "创建最新备份" : "Create updated backup"}
        </Link>
      )}
      <p>
        Open a trusted .will file here. Merge keeps unrelated records. Items
        deleted before tracking began or outside its limits can return.
      </p>
      {!review && (
        <>
          <p>
            No backup selected. Open a file locally to compare it with this
            browser. Nothing is imported on selection.
          </p>
          <label className="row">
            <input
              type="checkbox"
              checked={!!log}
              onChange={(e) => {
                if (e.target.checked) set(key, "[]");
                else if (
                  confirm("Turn off tracking and clear local deletion history?")
                )
                  set(key, "");
              }}
            />
            Remember deletions on this device (experimental)
          </label>
          <p>
            Keeps up to 500 record IDs, categories and deletion dates for 90
            days. Excludes full replacements and automatic revision cleanup.
            Stored locally outside backups. Turning it off clears the history.
          </p>
        </>
      )}
      <fieldset disabled={busy} style={{ minWidth: 0, border: 0, padding: 0 }}>
        {!review || !plan ? (
          fileField()
        ) : (
          <>
            <h3>Review before importing</h3>
            <p>
              Preview only. No records have been imported. Changes on the
              missing device after this backup are unknown.
            </p>
            <details>
              <summary>What this backup leaves out</summary>
              <p>
                {review.image.version === 1
                  ? "Legacy category coverage is unknown."
                  : "Excluded categories · " +
                    (kinds
                      .filter(
                        (k) =>
                          !(
                            review.image.version === 2 &&
                            review.image.coverage.includes(k)
                          ),
                      )
                      .join(", ") || "None")}
              </p>
              <p>
                Hosted gallery and processed photo backups are separate. Keep
                original photos independently.
              </p>
              <p>
                Settings, deletion history, recovery evidence, drafts, unsaved
                edits, credentials, provider grants and the PC companion setup
                are excluded.
              </p>
            </details>
            <p>
              Version {review.image.version} ·{" "}
              {status.format(review.image.created)} · {review.image.rows.length}{" "}
              {review.image.rows.length === 1 ? "record" : "records"}
            </p>
            <p>
              {isComplete(review.image)
                ? "All categories included"
                : review.image.version === 1
                  ? "Legacy file · category coverage unknown · merge only"
                  : "Partial file · merge only"}
            </p>
            {review.image.version === 2 && (
              <details>
                <summary>Included categories</summary>
                {review.image.coverage.join(", ")}
              </details>
            )}
            {isComplete(review.image) && (
              <label className="row">
                <input
                  type="checkbox"
                  checked={full}
                  onChange={(e) => {
                    // Preserve merge choices for this preview only.
                    replace(e.target.checked);
                    stage("start");
                    type("");
                    edit("");
                    allowReplacement([]);
                    report("");
                  }}
                />
                Replace the entire workspace instead
              </label>
            )}
            {full ? (
              <p role="alert">
                All categories will be replaced. Records absent from the file
                will be deleted, including categories with no incoming records.
              </p>
            ) : (
              <p>
                Choose categories to merge. Conflicts keep the local version
                unless selected.
              </p>
            )}
            <div className="grid">
              {plan.counts.map((c) => (
                <article key={c.kind}>
                  {!full && c.file ? (
                    <label className="row">
                      <input
                        type="checkbox"
                        checked={selected.includes(c.kind)}
                        onChange={(e) => {
                          select(
                            e.target.checked
                              ? [...selected, c.kind]
                              : selected.filter((k) => k !== c.kind),
                          );
                        }}
                      />
                      Merge {c.kind}
                    </label>
                  ) : (
                    <strong>{c.kind}</strong>
                  )}
                  <p>
                    Local {c.local} · File {c.file}
                  </p>
                  <p>
                    In this file only {c.incomingOnly} · In this browser only{" "}
                    {c.localOnly} · Different {c.different} · Same {c.same}
                  </p>
                  <small>
                    Add {c.add} · Update {c.update} · Conflicts {c.conflicts} ·
                    Skip {c.skip} · Delete {c.remove}
                  </small>
                </article>
              ))}
            </div>
            <p role="status">
              Planned changes · {plan.additions.length} additions ·{" "}
              {plan.updates.length} updates · {plan.removed.length} removals ·{" "}
              {review.image.rows.length - plan.writes.length} file records
              skipped
            </p>
            {plan.uncertain.length > 0 && !full && !plan.writes.length && (
              <p lang={zh ? "zh-Hans" : "en"}>
                {zh
                  ? "尚未选择记录。请先检查仅存在于文件中的记录。"
                  : "0 records selected. Review file-only items to continue."}
              </p>
            )}
            {plan.uncertain.length > 0 && (
              <IncomingReview
                key={String(masked)}
                rows={plan.uncertain}
                included={includedIds}
                include={include}
                full={full}
                masked={masked}
              />
            )}
            {plan.revivals.length > 0 && (
              <p>
                Previously deleted here. Keep deleted by default. Restore from
                file only if you want these items back.
              </p>
            )}
            {plan.revivals.map((r) => (
              <label className="row" key={r.id}>
                <input
                  type="checkbox"
                  checked={take.includes(r.id)}
                  onChange={(e) =>
                    allow(
                      e.target.checked
                        ? [...take, r.id]
                        : take.filter((id) => id !== r.id),
                    )
                  }
                />
                Restore previously deleted {r.kind} ·{" "}
                {masked ? r.id.slice(0, 8) : r.v.title} · {past.get(r.id)}
              </label>
            ))}
            {plan.conflicts.map((r) => (
              <article key={r.id}>
                <label className="row">
                  {!full && (
                    <>
                      <input
                        type="checkbox"
                        checked={take.includes(r.id)}
                        onChange={(e) => {
                          const map = new Map(choices);
                          map.delete(r.id);
                          compose(map);
                          allow(
                            e.target.checked
                              ? [...take, r.id]
                              : take.filter((id) => id !== r.id),
                          );
                        }}
                      />
                    </>
                  )}{" "}
                  {full ? "Replacing with" : "Use incoming"} {r.kind} ·{" "}
                  {masked ? r.id.slice(0, 8) : r.v.title} · {r.updated} over
                  local {originals.get(r.id)?.updated}
                </label>
                <Comparison
                  key={String(masked)}
                  local={originals.get(r.id)!}
                  incoming={r}
                  whole={full || take.includes(r.id)}
                  choice={full ? undefined : choices.get(r.id)}
                  choose={
                    full || take.includes(r.id)
                      ? undefined
                      : (choice) => compose(new Map(choices).set(r.id, choice))
                  }
                />
              </article>
            ))}
            {plan.warnings.map((text) => (
              <p key={text} role="status">
                {text}
              </p>
            ))}
            {plan.errors.map((s) => (
              <p role="alert" key={s}>
                {s}. Review linked categories before continuing.
              </p>
            ))}
            {full &&
              (checkpoint === "verified" ? (
                <label>
                  Type REPLACE to confirm deletion
                  <input
                    value={confirmText}
                    onChange={(e) => type(e.target.value)}
                  />
                </label>
              ) : (
                <>
                  <p>
                    Save a copy of the current workspace first. Use a passphrase
                    of at least 12 characters and keep it separately.
                  </p>
                  {fileField(true)}
                </>
              ))}
            <div className="row">
              <button
                disabled={
                  !ready ||
                  (!full && !plan.writes.length) ||
                  !!plan.errors.length
                }
                onClick={commit}
              >
                {full ? "Confirm full replacement" : "Confirm merge"}
              </button>
              <button
                onClick={() => {
                  reset();
                  report("Preview discarded. No records changed.");
                }}
              >
                Discard transfer
              </button>
            </div>
          </>
        )}
      </fieldset>
      {imported && <ReceiverReview />}
    </details>
  );
}
