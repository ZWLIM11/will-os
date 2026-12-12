import { Choice, Toggle } from "../components/UI";
import changes from "../../CHANGELOG.md?raw";
import { Backup } from "./Backup";
import { Layout } from "./Layout";
export default function Settings() {
  return (
    <>
      <section className="grid">
        <Choice
          name="theme"
          label="Theme"
          options={["Dark", "Light", "System"]}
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
        <h2>Account & privacy</h2>Local demo · No signed-in account. Use
        synthetic records only. Anyone with this browser profile may see local
        data. Ctrl / ⌘ + K opens search.
        <details>
          <summary>Release notes</summary>
          <pre>{changes}</pre>
        </details>
      </section>
      <Toggle
        name="searchRecords"
        label="Include local notes, projects and tasks in search"
      />
      <Layout />
      <Backup />
    </>
  );
}
