import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { useHostedOwner } from "./Session";
import {
  acknowledgeSync,
  applySync,
  linkSyncDevice,
  OutdatedReview,
  readSyncDevice,
  readSyncRows,
  sameRows,
  subscribeWorkspace,
  unlinkSyncDevice,
  type Row,
} from "../database/store";
import {
  createSyncCode,
  fingerprints,
  importSyncCode,
  mergeRows,
  openRemote,
  publishRows,
  syncRequest,
  type Conflict,
  type Resolution,
} from "../database/sync";

type Review = { local: Row[]; revision: number; conflicts: Conflict[] };
type Choices = Record<string, Resolution>;
type SyncState = {
  linked: boolean;
  busy: boolean;
  status: string;
  review?: Review;
  connect: (code: string, generated: boolean) => Promise<boolean>;
  disconnect: () => Promise<void>;
  run: (choices?: Choices) => Promise<void>;
};
const Context = createContext<SyncState | undefined>(undefined);

export function SyncProvider({ children }: { children: ReactNode }) {
  return useHostedOwner() ? <HostedSync>{children}</HostedSync> : children;
}

function HostedSync({ children }: { children: ReactNode }) {
  const device = useLiveQuery(readSyncDevice, [], null);
  const linked = Boolean(device);
  const [review, setReview] = useState<Review>();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const active = useRef<AbortController | null>(null);
  const cycle = useRef<(choices?: Choices) => Promise<void>>(async () => {});

  async function perform<T>(action: (signal: AbortSignal) => Promise<T>) {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    const timeout = window.setTimeout(() => controller.abort("timeout"), 20000);
    try {
      return await action(controller.signal);
    } catch (error) {
      if (controller.signal.reason === "unmounted") return;
      setStatus(
        error instanceof OutdatedReview
          ? "Records changed during sync. Checking again shortly."
          : error instanceof Error && error.name === "Error"
            ? error.message
            : "Sync paused. Your records are saved here.",
      );
    } finally {
      window.clearTimeout(timeout);
      active.current = null;
      if (controller.signal.reason !== "unmounted") setBusy(false);
    }
  }

  async function connect(code: string, generated: boolean) {
    return (
      (await perform(async (signal) => {
        const key = await importSyncCode(code);
        const remote = await openRemote(key, signal);
        if (!remote.revision && !generated)
          throw new Error(
            "Connect the first device with a generated code before pairing another device.",
          );
        signal.throwIfAborted();
        await linkSyncDevice(key);
        setStatus("Connected. Checking for changes…");
        return true;
      })) === true
    );
  }

  async function disconnect() {
    await perform(async () => {
      await unlinkSyncDevice();
      setReview(undefined);
      setStatus(
        "Disconnected here. Your local records and encrypted cloud copy are kept.",
      );
    });
  }

  async function run(choices?: Choices) {
    if (!linked || (review && !choices)) return;
    if (!navigator.onLine) {
      setStatus("Offline. Changes stay here until you reconnect.");
      return;
    }
    await perform(async (signal) => {
      const current = await readSyncDevice();
      if (!current) return;
      const local = await readSyncRows();
      const localPrints = await fingerprints(local);
      const head = await syncRequest("HEAD", signal);
      if (head.revision < current.revision)
        throw new Error(
          "The cloud copy is older than expected. Sync is paused.",
        );
      if (
        head.revision > 0 &&
        head.revision === current.revision &&
        Object.keys(localPrints).length ===
          Object.keys(current.baseline).length &&
        Object.entries(localPrints).every(
          ([id, value]) => current.baseline[id] === value,
        )
      ) {
        setReview(undefined);
        setStatus("Up to date");
        return;
      }
      const cloud = await openRemote(current.key, signal);
      if (cloud.revision < current.revision || cloud.revision < head.revision)
        throw new Error(
          "The cloud copy is older than expected. Sync is paused.",
        );
      const checkedChoices =
        review?.revision === cloud.revision && sameRows(review.local, local)
          ? choices
          : undefined;
      const cloudPrints = await fingerprints(cloud.rows);
      const next = mergeRows(
        local,
        cloud.rows,
        current.baseline,
        localPrints,
        cloudPrints,
        checkedChoices,
      );
      if (next.conflicts.length) {
        setReview({
          local,
          revision: cloud.revision,
          conflicts: next.conflicts,
        });
        setStatus("Review changes to continue sync.");
        return;
      }
      setReview(undefined);
      // Record the fetched baseline with the local merge. A rejected upload
      // can then be retried against the next cloud revision without data loss.
      await applySync(
        current,
        local,
        next.rows,
        { revision: cloud.revision, baseline: cloudPrints },
        signal,
      );
      if (!cloud.revision || !sameRows(next.rows, cloud.rows)) {
        const revision = await publishRows(
          next.rows,
          current.key,
          cloud.revision,
          signal,
        );
        await acknowledgeSync(
          current.id,
          cloud.revision,
          revision,
          await fingerprints(next.rows),
          signal,
        );
      }
      setStatus("Up to date");
    });
  }
  useEffect(() => {
    cycle.current = run;
  });
  useEffect(() => () => active.current?.abort("unmounted"), []);
  useEffect(() => {
    if (!linked) return;
    let timer = 0;
    const check = () => {
      if (document.visibilityState === "visible") void cycle.current();
    };
    const schedule = () => {
      clearTimeout(timer);
      timer = window.setTimeout(check, 2500);
    };
    schedule();
    const stop = subscribeWorkspace(schedule);
    const poll = window.setInterval(check, 45000);
    window.addEventListener("online", check);
    window.addEventListener("offline", check);
    window.addEventListener("pageshow", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      stop();
      clearTimeout(timer);
      clearInterval(poll);
      window.removeEventListener("online", check);
      window.removeEventListener("offline", check);
      window.removeEventListener("pageshow", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [linked]);
  return (
    <Context.Provider
      value={{ linked, busy, status, review, connect, disconnect, run }}
    >
      {children}
    </Context.Provider>
  );
}

function ConflictReview({
  review,
  busy,
  resolve,
}: {
  review: Review;
  busy: boolean;
  resolve: (choices: Choices) => Promise<void>;
}) {
  const [choices, setChoices] = useState<Choices>({});
  useEffect(() => {
    setChoices({});
  }, [review]);
  return (
    <details>
      <summary>Review {review.conflicts.length} conflicting records</summary>
      {review.conflicts.map(({ id, local, cloud }) => (
        <fieldset key={id}>
          <legend>{local?.kind ?? cloud?.kind}</legend>
          {(
            [
              ["local", "This device", local],
              ["cloud", "Cloud copy", cloud],
            ] as const
          ).map(([value, label, record]) => (
            <div key={value} className="sync-version">
              <label className="sync-choice">
                <input
                  type="radio"
                  name={id}
                  checked={choices[id] === value}
                  onChange={() =>
                    setChoices((old) => ({ ...old, [id]: value }))
                  }
                />
                <span>
                  <strong>{label}</strong>
                  <br />
                  {record ? (
                    <>
                      {record.v.title}
                      <br />
                      <small>{new Date(record.updated).toLocaleString()}</small>
                    </>
                  ) : (
                    "Deleted"
                  )}
                </span>
              </label>
              {record && (
                <details>
                  <summary>View {label.toLowerCase()} details</summary>
                  <dl>
                    {Object.entries(record.v)
                      .filter(
                        ([field, text]) =>
                          text !==
                          (value === "local" ? cloud : local)?.v[field],
                      )
                      .map(([field, text]) => (
                        <div key={field}>
                          <dt>{field}</dt>
                          <dd>
                            {text.length > 1200
                              ? text.slice(0, 1200) + "…"
                              : text || "Empty"}
                          </dd>
                        </div>
                      ))}
                  </dl>
                </details>
              )}
            </div>
          ))}
        </fieldset>
      ))}
      <button
        type="button"
        disabled={busy || review.conflicts.some(({ id }) => !choices[id])}
        onClick={() => void resolve(choices)}
      >
        Apply choices
      </button>
    </details>
  );
}

export function SyncSettings() {
  const sync = useContext(Context);
  const [code, setCode] = useState("");
  const [generated, setGenerated] = useState(false);
  if (!sync) return null;
  return (
    <section id="workspace-sync" className="sync-settings">
      <h2>Device sync</h2>
      <p>
        Sync tasks, notes, finances and other workspace records between your
        devices. WILL OS encrypts records before upload. Files, gallery
        originals, drafts and preferences stay where you saved them. Sync runs
        while the workspace is open and signed in.
      </p>
      {sync.linked ? (
        <div className="row">
          <button
            disabled={sync.busy || !!sync.review}
            onClick={() => void sync.run()}
          >
            Sync now
          </button>
          <button disabled={sync.busy} onClick={() => void sync.disconnect()}>
            Disconnect this device
          </button>
        </div>
      ) : (
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            if (await sync.connect(code, generated)) {
              setCode("");
              setGenerated(false);
            }
          }}
        >
          <p>
            Generate a code on your first device. Save it privately, then enter
            the same code on your other device. The first sync combines records
            from both devices.
          </p>
          <label>
            Sync code
            <input
              value={code}
              type={generated ? "text" : "password"}
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              minLength={64}
              maxLength={64}
              onChange={(event) => {
                setCode(event.target.value);
                setGenerated(false);
              }}
            />
          </label>
          {generated && (
            <p>
              Copy this code before connecting. You’ll need it to connect
              another device.
            </p>
          )}
          <div className="row">
            <button
              type="button"
              disabled={sync.busy}
              onClick={() => {
                setCode(createSyncCode());
                setGenerated(true);
              }}
            >
              Generate sync code
            </button>
            <button type="submit" disabled={sync.busy}>
              Connect this device
            </button>
          </div>
        </form>
      )}
      <p role="status">
        {sync.busy
          ? "Syncing…"
          : sync.status || (sync.linked ? "Connected" : "Off on this device")}
      </p>
      {sync.review && (
        <ConflictReview
          review={sync.review}
          busy={sync.busy}
          resolve={sync.run}
        />
      )}
    </section>
  );
}
