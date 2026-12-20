import { themes } from "../../design/v1.mjs";
import { Choice, Toggle } from "../components/UI";
import changes from "../../CHANGELOG.md?raw";
import { Backup } from "./Backup";
import { DeviceGuide } from "./DeviceGuide";
import { Account } from "../app/Session";
import { Layout } from "./Layout";
export default function Settings() {
  return (
    <>
      <section className="grid">
        <Choice name="theme" label="Theme" options={themes} />
        <Choice
          name="zone"
          label="Time zone"
          options={[
            "Asia/Kuala_Lumpur",
            ...Intl.supportedValuesOf("timeZone").filter(
              (z) => z !== "Asia/Kuala_Lumpur",
            ),
            "UTC",
          ]}
        />
        <Choice
          name="language"
          label="Report language"
          options={["English", "中文"]}
        />
        <Toggle name="compact" label="Compact tables" />
        <Toggle name="motion" label="Reduce motion" />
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
          WILL OS 3.4 · {navigator.onLine ? "Online" : "Offline"}. Workspace
          records are stored in this browser. Gallery Manager saves selected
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
      <Layout />
      <Backup />
    </>
  );
}
