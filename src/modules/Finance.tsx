import { Records, title, date, notes, type Field } from "../components/Records";
import { Toggle } from "../components/UI";
import { sheet, type Row, type Values } from "../database/store";
import { day, usePref } from "../app/prefs";
export function sen(value: string) {
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(value || "0")) throw Error("Amount");
  const [whole, fraction = ""] = (value || "0").split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}
export function net(v: Values) {
  return (
    sen(v.amount) +
    (v.type === "Salary"
      ? sen(v.fixed) + sen(v.variable) - sen(v.deductions)
      : 0)
  );
}
export function cash(rows: Row[]) {
  const sum = (...types: string[]) =>
    rows
      .filter((r) => types.includes(r.v.type))
      .reduce((n, r) => n + net(r.v), 0);
  return {
    income: sum("Salary", "Income"),
    expenses: sum("Expense"),
    budget: sum("Budget"),
    worth: sum("Asset") - sum("Liability"),
  };
}
export const rm = (n: number) => "RM " + (n / 100).toFixed(2);
const fields: Field[] = [
  title,
  date,
  [
    "type",
    "Type",
    [
      "Expense",
      "Income",
      "Salary",
      "Budget",
      "Savings goal",
      "Emergency fund",
      "Asset",
      "Liability",
      "Subscription",
      "Worth snapshot",
      "EPF contribution",
    ],
  ],
  ["category", "Category"],
  ["amount", "Amount / target / gross (MYR)", "number", true],
  ["fixed", "Fixed allowance", "number"],
  ["variable", "Variable allowance", "number"],
  ["deductions", "Manual deductions", "number"],
  ["saved", "Already saved", "number"],
  ["cycle", "Renewal cycle"],
  notes,
];
export default function Finance() {
  const masked = usePref("privacy", "true") === "true";
  return (
    <>
      <Toggle name="privacy" initial label="Privacy mode" />
      <p>
        Use renewal dates for subscriptions. Log paid renewals separately as
        expenses. Salary uses manual deductions only, including any EPF, SOCSO,
        EIS and PCB. No statutory estimates.
      </p>
      <Records
        kind="finance"
        caption="Entry"
        fields={fields}
        masked={masked}
        validate={(v) => {
          try {
            net(v);
            for (const key of ["saved", "fixed", "variable", "deductions"])
              sen(v[key]);
            return sen(v.amount) > 0 ? "" : "Enter a positive amount";
          } catch {
            return "Use up to nine digits and two decimal places";
          }
        }}
        summary={(rows) => {
          const { income, expenses, budget, worth } = cash(rows);
          function exportRows(format: string) {
            void sheet(
              [
                [...fields.map((f) => f[1]), "Net MYR"],
                ...rows.map(({ v }) => [
                  ...fields.map(([k, , t]) =>
                    t === "number" && v[k] ? Number(v[k]) : (v[k] ?? ""),
                  ),
                  net(v) / 100,
                ]),
              ],
              format,
              "ledger",
            ).catch(() => alert("Export failed"));
          }
          return (
            <section>
              <Reports rows={rows} />
              <small>Filtered totals · {rows.length} entries</small>
              <div className="grid">
                {Object.entries({
                  Income: income,
                  Expenses: expenses,
                  Balance: income - expenses,
                  "Net worth": worth,
                }).map(([key, value]) => (
                  <div key={key}>
                    {key}
                    <h2>{rm(value)}</h2>
                  </div>
                ))}
              </div>
              {[...new Set(rows.map((r) => r.v.date.slice(0, 7)))].map((m) => {
                const t = cash(rows.filter((r) => r.v.date.startsWith(m)));
                return (
                  <p key={m}>
                    {m} · {rm(t.expenses)} spent / {rm(t.budget)} budget{" "}
                    <progress
                      aria-label={m}
                      max={t.budget || 1}
                      value={t.expenses}
                    />
                  </p>
                );
              })}
              {[
                ...new Set(
                  rows
                    .filter((r) => r.v.type === "Expense")
                    .map((r) => r.v.category),
                ),
              ].map((c) => (
                <p key={c}>
                  {c || "Other"} ·{" "}
                  {rm(cash(rows.filter((r) => r.v.category === c)).expenses)} of{" "}
                  {rm(expenses)}
                </p>
              ))}
              <div className="row">
                Budget remaining · {rm(budget - expenses)}
                {["CSV", "XLSX"].map((f) => (
                  <button key={f} onClick={() => exportRows(f)}>
                    Export {f}
                  </button>
                ))}
              </div>
            </section>
          );
        }}
      >
        {({ v }) => (
          <>
            <p>
              {rm(net(v))} · {v.category} {v.cycle} {v.notes}{" "}
              {v.type === "Subscription" && v.date <= day()
                ? "· Renewal due"
                : ""}
            </p>
            {v.saved && (
              <label>
                Saved {rm(sen(v.saved))}
                <progress value={Number(v.saved)} max={Number(v.amount)} />
              </label>
            )}
          </>
        )}
      </Records>
    </>
  );
}

export function Reports({ rows }: { rows: Row[] }) {
  const periods = [
    ...new Set(
      rows.flatMap((r) => [r.v.date.slice(0, 4), r.v.date.slice(0, 7)]),
    ),
  ]
    .sort()
    .reverse();
  const records = periods.map((period) => {
    const group = rows.filter((r) => r.v.date.startsWith(period)),
      t = cash(group);
    return [
      period,
      rm(t.income),
      rm(t.expenses),
      rm(t.income - t.expenses),
      rm(
        group
          .filter((r) => r.v.type === "EPF contribution")
          .reduce((s, r) => s + sen(r.v.amount), 0),
      ),
    ];
  });
  const headers = ["Period", "Income", "Spending", "Balance", "EPF"];
  return (
    <details>
      <summary>Annual and monthly reports</summary>
      <p>
        Filtered entries in MYR. EPF uses recorded contributions. To track net
        worth, enter a total balance snapshot for each date. No statutory
        projections.
      </p>
      <div style={{ overflowX: "auto" }}>
        <table>
          <caption>Cash flow and contribution history</caption>
          <thead>
            <tr>
              {headers.map((k) => (
                <th key={k}>{k}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {records.map((row) => (
              <tr key={row[0]}>
                {row.map((s, i) => (
                  <td key={i}>{s}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        disabled={!rows.length}
        onClick={() =>
          sheet([headers, ...records], "CSV", "cash-flow").catch(() =>
            alert("Export failed"),
          )
        }
      >
        Save report CSV
      </button>
      <h3>Net worth snapshots</h3>
      {rows
        .filter((r) => r.v.type === "Worth snapshot")
        .map((r) => (
          <p key={r.id}>
            {r.v.date} · {rm(sen(r.v.amount) - sen(r.v.deductions))} ·{" "}
            {r.v.title}
          </p>
        ))}
      <p>
        For each snapshot use Amount for total assets and Manual deductions for
        outstanding liabilities.
      </p>
    </details>
  );
}
