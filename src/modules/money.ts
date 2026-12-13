import type { Row, Values } from "../database/store";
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
