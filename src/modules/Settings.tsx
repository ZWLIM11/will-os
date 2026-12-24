import {
  ShieldCheck,
  SlidersHorizontal,
  HardDrive,
  Smartphone,
  RefreshCw,
} from "lucide-react";
import { themes } from "../../design/v1.mjs";
import { DisplayPreferences } from "./BrowserPreferences";
import { Choice, Toggle } from "../components/UI";
import changes from "../../CHANGELOG.md?raw";
import { Backup } from "./Backup";
import { DeviceGuide } from "./DeviceGuide";
import { SyncSettings } from "../app/Sync";
import { Account, useHostedOwner } from "../app/Session";
import { Layout } from "./Layout";
export default function Settings() {
  const hosted = useHostedOwner();
  return (
    <>
      <div
        className="settings-jumps"
        role="group"
        aria-label="Jump to settings section"
      >
        {(
          [
            ["devices", "Lost device", Smartphone],
            ["sessions", "Privacy", ShieldCheck],
            ["layout-title", "Layout", SlidersHorizontal],
            ["workspace-sync", "Device sync", RefreshCw],
            ["recovery", "Recovery", HardDrive],
          ] as const
        )
          .filter(([id]) => id !== "workspace-sync" || hosted)
          .map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => {
                const el = document.getElementById(id);
                if (!el) return;
                el.tabIndex = -1;
                el.focus({ preventScroll: true });
                el.scrollIntoView({ block: "start", behavior: "instant" });
              }}
            >
              <Icon aria-hidden="true" />
              {label}
            </button>
          ))}
      </div>
      <section className="grid">
        <h2>Display & language</h2>
        <Choice name="theme" label="Theme" options={themes} />
        <DisplayPreferences />
      </section>
      <section id="devices">
        <DeviceGuide />
        <h2 id="sessions">Account & privacy</h2>
        <Account />
        <p>
          Anyone with this browser profile may see local data. Ctrl / ⌘ + K
          opens search. Arrow keys move between results, Enter opens one and
          Escape returns to the previous control. Privacy mode masks previews
          and financial data. Records in opened apps remain readable. Visual
          masking does not encrypt data.
        </p>
        <p>
          WILL OS 3.6 · {navigator.onLine ? "Online" : "Offline"}. Workspace
          records are saved on this device. Gallery Manager saves selected
          copies to Cloudflare. Check the Codex Command Center for your
          connection status.{" "}
          <a
            href="https://github.com/ZWLIM11/will-os/releases"
            rel="noreferrer"
            target="_blank"
          >
            Releases ↗
          </a>
        </p>
        <details>
          <summary>Release notes</summary>
          <pre>{changes}</pre>
        </details>
      </section>
      <Toggle
        name="searchRecords"
        label="Include local notes, projects, journals and tasks in search"
      />
      <SyncSettings />
      <Layout />
      <Backup />
    </>
  );
}
