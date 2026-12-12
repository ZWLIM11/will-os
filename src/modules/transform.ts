export type Column = {
  name: string;
  type: string;
  required: boolean;
  fallback: string;
};
export const column = (name: string): Column => ({
  name,
  type: "Text",
  required: false,
  fallback: "",
});
export function clean(value: string, col: Column) {
  const s = value.trim().replace(/\s+/g, " ") || col.fallback;
  if (col.type === "Number" && /^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s))
    return s.replaceAll(",", "");
  if (col.type === "Date" && /^\d{2}\/\d{2}\/\d{4}$/.test(s))
    return s.split("/").reverse().join("-");
  return s;
}
export function valid(s: string, c: Column) {
  if (!s.trim()) return !c.required;
  if (c.type === "Number")
    return /^-?\d+(\.\d+)?$/.test(s) && Number.isFinite(Number(s));
  if (c.type === "Date")
    return (
      /^\d{4}-\d{2}-\d{2}$/.test(s) &&
      !isNaN(Date.parse(s)) &&
      new Date(s).toISOString().startsWith(s)
    );
  return true;
}
export function compare(a: string[][], b: string[][], key: number) {
  const keys = new Set(a.map((r) => r[key]));
  const incoming = new Map(b.map((r) => [r[key], r]));
  return {
    added: b.filter((r) => !keys.has(r[key])),
    missing: a.filter((r) => !incoming.has(r[key])),
    changed: a.filter(
      (r) =>
        incoming.has(r[key]) &&
        JSON.stringify(r) !== JSON.stringify(incoming.get(r[key])),
    ),
  };
}
