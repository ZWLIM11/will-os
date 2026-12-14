import { canonical } from "../../design/v1.mjs";
import { set, usePref } from "../app/prefs";
export function Choice({
  name,
  label,
  options,
}: {
  name: string;
  label: string;
  options: string[];
}) {
  const v = usePref(name, options[0]);
  return (
    <label>
      {label}
      <select
        value={name === "theme" ? canonical(v) : v}
        onChange={(e) => set(name, e.target.value)}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
export function Toggle({
  name,
  label,
  initial = false,
}: {
  name: string;
  label: string;
  initial?: boolean;
}) {
  const v = usePref(name, String(initial));
  return (
    <label className="row">
      <input
        type="checkbox"
        checked={v === "true"}
        onChange={(e) => set(name, String(e.target.checked))}
      />
      {label}
    </label>
  );
}
