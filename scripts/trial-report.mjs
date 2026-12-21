const tasks = [
  "Laptop unavailable during retrieval",
  "Practice copy retrieved",
  "Separate practice proof retrieved",
  "Fresh disposable phone profile",
  "Native file picker",
  "Large text",
  "Screen reader",
  "Keyboard controls",
  "Lock and resume outside the recovery check",
];
export const worksheet = `
<section id="worksheet">
<h2>3　Record one phone trial</h2>
<p>Start timing before retrieval. Stop after cleanup. Leave untested steps unknown. Record blocked attempts too. Keep the recovery check in the foreground.</p>
<p>Your answers stay on this page until you choose to download a Markdown report. A practice result cannot confirm phone access, account access or recovery of a personal backup.</p>
${tasks
  .map(
    (label) => `<label>${label}<select autocomplete="off">
<option>Unknown</option><option>Yes</option><option>No</option><option>Blocked</option>
</select></label>`,
  )
  .join("")}
<label>Total time including retrieval (seconds, optional)
<input type="number" min="1" max="86400" step="1" inputmode="numeric" autocomplete="off"></label>
<button id="save-report" disabled>Download trial report</button>
</section>`;

// Inline only in the offline practice kit. Never serialize the page, file
// inputs, browser identity or free-form user text.
export function trialReport(labels) {
  const sheet = document.querySelector("#worksheet");
  const save = document.querySelector("#save-report");
  const seconds = sheet.querySelector("input");
  const choices = sheet.querySelectorAll("select");
  const allowed = ["Unknown", "Yes", "No", "Blocked"];
  save.disabled = false;
  save.onclick = () => {
    if (!seconds.reportValidity()) return;
    const out = document.querySelector("output");
    const number = (value) =>
      Number.isSafeInteger(value) && value >= 0 ? String(value) : "Unknown";
    const metrics = JSON.parse(out.dataset.metrics || "{}");
    const checked = Number.isFinite(metrics.elapsedMs);
    const outcome = checked
      ? "Synthetic records, rollback and cleanup checked"
      : out.textContent.startsWith("Incomplete")
        ? "Incomplete"
        : "Unverified";
    const lines = [
      "# WILL OS V3.6 · Offline practice trial",
      "",
      "Synthetic exercise only. No automatic phone acceptance. Account access and ordinary backup recovery require separate trials.",
      "",
      "## Local exercise",
      "",
      "- Result · " + outcome,
      "- Check duration in ms · " + number(metrics.elapsedMs),
      "- Unlock in ms · " + number(metrics.unlockMs),
      "- Storage remaining before in bytes · " + number(metrics.before),
      "- Storage remaining while staged in bytes · " + number(metrics.staged),
      "- Peak sampled JS heap in bytes · " + number(metrics.heap),
      "- Process memory and battery · Unknown",
      "",
      "## Self-reported observations",
      "",
      ...labels.map(
        (label, i) =>
          "- " +
          label +
          " · " +
          (allowed[choices[i].selectedIndex] ?? "Unknown"),
      ),
      "- Total time in seconds · " + number(seconds.valueAsNumber),
      "",
    ];
    const link = document.createElement("a");
    link.download = "WILL_OS_V36_TRIAL.md";
    link.href = URL.createObjectURL(
      new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" }),
    );
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  };
}
export const reportScript = `(${trialReport.toString()})(${JSON.stringify(tasks)});`;
