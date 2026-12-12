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
        Select achievements for a local résumé. Compensation is kept in a
        separate field and excluded. Change privacy mode in Finance.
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
            ],
          ],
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
            <button
              onClick={() =>
                write(
                  rows
                    .filter((r) => chosen.includes(r.id))
                    .map(
                      ({ v }) =>
                        "• " +
                        [v.date, v.title, v.level, v.evidence].join(" · "),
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
              {v.level} · {v.tags} · {v.next} · {v.notes}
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
