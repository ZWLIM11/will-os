import { Choice, Toggle } from "../components/UI";
import changes from "../../CHANGELOG.md?raw";
import { Backup } from "./Backup";
import { Account } from "../app/Session";
import { Layout } from "./Layout";
export default function Settings() {
  return (
    <>
      <section className="grid">
        <Choice
          name="theme"
          label="Theme"
          options={["Dark", "Obsidian", "Light", "Ivory", "Silver", "System"]}
        />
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
      <section>
        <h2>Account & privacy</h2>
        <Account />
        <p>
          Anyone with this browser profile may see local data. Ctrl / ⌘ + K
          opens search. Arrow keys move between results, Enter opens one and
          Escape returns to the previous control. Privacy mode masks previews
          and financial data. Records in opened apps remain readable. Visual
          masking does not encrypt data.
        </p>
        <p>
          Version 2.0 development · {navigator.onLine ? "Online" : "Offline"} ·
          local IndexedDB. Google and Codex are disconnected by default.{" "}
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
