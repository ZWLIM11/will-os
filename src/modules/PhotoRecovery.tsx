import { PhotoPreview } from "../components/PhotoPreview";
import { Thumb, CatalogueCheck } from "./PhotoCheck";
import { restoreStatus } from "./restoreStatus";
import { useEffect, useRef, useState } from "react";
import { useFresh } from "../app/Session";
import type { Library } from "./Gallery";
import { exportPhotos, openPhotos } from "./photoBackup";

type Photos = Awaited<ReturnType<typeof openPhotos>>["photos"];
export default function PhotoRecovery({
  library,
  check,
  locked,
  wait,
  empty,
  stage,
}: {
  library: Library;
  check: () => void;
  locked: boolean;
  wait: (b: boolean) => void;
  empty: boolean;
  stage: (p: Photos) => void;
}) {
  const [pass, setPass] = useState(""),
    [ids, choose] = useState<string[]>([]),
    [msg, say] = useState("");
  const [checked, show] = useState<Awaited<ReturnType<typeof openPhotos>>>();
  const verify = useFresh();
  const recovered =
    checked?.photos.map((p) => ({
      id: p.id,
      title: p.title,
      alt: p.alt,
      source: p.prepared.image,
    })) || [];
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => active.current?.abort(), []);
  const selected = library.photos
    .filter((p) => ids.includes(p.id))
    .map((p) => p.id);
  async function run(file?: File) {
    const controller = new AbortController();
    active.current = controller;
    wait(true);
    say("");
    try {
      if (file) {
        show(undefined);
        say("Checking the encrypted file…");
        const doc = await openPhotos(file, pass);
        if (controller.signal.aborted) return;
        show(doc);
        const status = (p: Photos[number]) =>
          restoreStatus(library, doc.revision, p.id);
        const missing = doc.photos.filter(
          (p) => status(p) === "Ready to restore",
        );
        const skipped = doc.photos.filter(
          (p) => status(p) === "Present",
        ).length;
        if (missing.length) stage(missing);
        say(
          "Verified " +
            doc.created.slice(0, 10) +
            " · revision " +
            doc.revision +
            ". " +
            skipped +
            " already present. " +
            missing.length +
            " staged for local review. Nothing uploaded.",
        );
      } else {
        if (
          !(await verify("Back up selected gallery photos")) ||
          controller.signal.aborted
        )
          return;
        say("Preparing encrypted copies…");
        const blob = await exportPhotos(
          library,
          selected,
          pass,
          controller.signal,
        );
        if (controller.signal.aborted) return;
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download =
          "gallery-" +
          new Date().toISOString().replaceAll(":", "-") +
          ".willphotos";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
        say(
          "Download requested. Reopen the file here to verify it before relying on it.",
        );
        choose([]);
      }
    } catch {
      say(
        file
          ? "Unable to verify this file. Check your passphrase and backup. Nothing was restored."
          : "Backup stopped. Check the catalogue, sign-in and connection before trying again.",
      );
    } finally {
      setPass("");
      wait(false);
      active.current = null;
    }
  }
  return (
    <details>
      <summary>Back up or recover photos</summary>
      <p>
        Save up to 10 processed photos, thumbnails and details per encrypted
        file. Keep your originals separately. Allow 17 MB per file. You’ll need
        this passphrase to recover it.
      </p>
      <fieldset disabled={locked}>
        <legend>Encrypted gallery file</legend>
        <label>
          Gallery file passphrase
          <input
            type="password"
            autoComplete="new-password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            placeholder="At least 12 characters"
          />
        </label>
        {library.photos.map((p) => (
          <label className="row" key={p.id}>
            <input
              type="checkbox"
              checked={selected.includes(p.id)}
              disabled={!selected.includes(p.id) && selected.length >= 10}
              onChange={(e) =>
                choose(
                  e.target.checked
                    ? [...selected, p.id]
                    : selected.filter((id) => id !== p.id),
                )
              }
            />
            Export copy · {p.title} ({p.published ? "public" : "draft"})
          </label>
        ))}
        <button
          disabled={pass.length < 12 || !selected.length}
          onClick={() => void run()}
        >
          Download encrypted photos
        </button>
        <p>
          Open a file to check it. New photos go into local review above. Check
          earlier restores individually. Uploading adds private drafts with new
          links. Existing photos stay as they are.
        </p>
        {!empty && <p>Finish your local queue before opening a backup.</p>}
        <label>
          Open photo backup
          <input
            type="file"
            accept=".willphotos"
            disabled={!empty || pass.length < 12}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void run(file);
            }}
          />
        </label>
        {checked && (
          <div>
            <h3>Photo recovery review</h3>
            {checked.photos.map((p, i) => {
              const state = restoreStatus(library, checked.revision, p.id);
              return (
                <article className="queue-review" key={p.id}>
                  <PhotoPreview photos={recovered} id={p.id}>
                    <Thumb image={p.prepared.thumb} />
                  </PhotoPreview>
                  <strong>
                    Photo {i + 1} · {p.title}
                  </strong>
                  <p>{state}</p>
                  {state === "Needs a catalogue check" && (
                    <CatalogueCheck library={library} check={check} />
                  )}
                  {state === "Needs a catalogue check" && (
                    <p>
                      History may be incomplete. Use Check catalogue and compare
                      the hosted photos before staging another copy.
                    </p>
                  )}
                  {state !== "Present" && (
                    <button
                      disabled={!empty || !library.receipts}
                      onClick={() => {
                        if (
                          state === "Needs a catalogue check" &&
                          !confirm(
                            "Have you checked the current gallery for a matching photo? Another copy could be a duplicate.",
                          )
                        )
                          return;
                        if (
                          state === "Previously restored, now missing" &&
                          !confirm(
                            "Create a new private copy of this removed photo? It will have a new operation ID and will not be published.",
                          )
                        )
                          return;
                        stage([p]);
                        say("1 staged for local review. Nothing uploaded.");
                      }}
                    >
                      Stage new private copy · {i + 1}
                    </button>
                  )}
                </article>
              );
            })}
            <button
              onClick={() => {
                show(undefined);
                say("");
              }}
            >
              Close photo review
            </button>
          </div>
        )}
      </fieldset>
      <p role="status">{msg}</p>
    </details>
  );
}
