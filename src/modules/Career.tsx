import { useState } from "react";
import { Records, title, date, tags, notes } from "../components/Records";
import { download } from "../database/store";
import { usePref } from "../app/prefs";
export default function Career() {
  const [chosen, pick] = useState<string[]>([]),
    [draft, write] = useState("");
  const hidden = usePref("privacy", "true") === "true";
  return (
    <>
      <p>
        Select achievements to build a résumé on this device. The export
        excludes the compensation field. Manage Privacy mode in Finance.
      </p>
      <Records
        kind="skill"
        caption="Career record"
        fields={[
          title,
          date,
          [
            "type",
            "Track",
            [
              "Front end",
              "AI",
              "Data",
              "Databases",
              "Cloud",
              "Other",
              "Course",
              "Certification",
              "Milestone",
              "Application",
              "Experience",
              "Promotion",
              "Achievement",
              "Training",
              "Reflection",
            ],
          ],
          ["role", "Role / organisation"],
          ["impact", "Résumé contribution", "area"],
          tags,
          [
            "level",
            "Proficiency",
            ["Exploring", "Practising", "Independent", "Advanced"],
          ],
          ["next", "Learning goal"],
          ["evidence", "Project link", "url"],
          ...(!hidden
            ? [
                ["salary", "Monthly salary", "number"] as [
                  string,
                  string,
                  string,
                ],
              ]
            : []),
          notes,
        ]}
        summary={(rows) => (
          <section>
            <h2>Selected résumé</h2>
            <details>
              <summary>Career timeline &amp; skill matrix</summary>
              {["Exploring", "Practising", "Independent", "Advanced"].map(
                (level) => (
                  <p key={level}>
                    {level} ·{" "}
                    {rows
                      .filter((r) => r.v.level === level)
                      .map((r) => r.v.title)
                      .join(", ") || "No skills recorded"}
                  </p>
                ),
              )}
              {!hidden &&
                rows
                  .filter((r) => r.v.salary)
                  .map((r) => (
                    <p key={r.id}>
                      {r.v.date} · RM {r.v.salary} per month
                    </p>
                  ))}
            </details>
            <button
              onClick={() =>
                write(
                  rows
                    .filter((r) => chosen.includes(r.id))
                    .map(
                      ({ v }) =>
                        "• " +
                        [v.date, v.title, v.role, v.impact, v.level, v.evidence]
                          .filter(Boolean)
                          .join(" · "),
                    )
                    .join("\n"),
                )
              }
            >
              Compile selection
            </button>
            <textarea
              aria-label="Resume draft"
              value={draft}
              onChange={(e) => write(e.target.value)}
            />
            <button
              disabled={!draft}
              onClick={() => download("resume.md", draft)}
            >
              Export résumé
            </button>
          </section>
        )}
      >
        {({ id, v }) => (
          <>
            <label className="row">
              <input
                type="checkbox"
                checked={chosen.includes(id)}
                onChange={() =>
                  pick(
                    chosen.includes(id)
                      ? chosen.filter((c) => c !== id)
                      : [...chosen, id],
                  )
                }
              />
              Include in résumé
            </label>
            <p>
              {v.role} · {v.impact} · {v.level} · {v.tags} · {v.next} ·{" "}
              {v.notes}
            </p>
            {/^https:\/\//i.test(v.evidence) && (
              <a href={v.evidence} target="_blank" rel="noreferrer">
                Project evidence ↗
              </a>
            )}
            {!hidden && v.salary && <p>RM {v.salary}</p>}
          </>
        )}
      </Records>
    </>
  );
}
