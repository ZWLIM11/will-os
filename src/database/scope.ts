import { useRows, type Kind, type Row } from "./store";
export function usePermitted(kinds: Kind[]): Row[] {
  return useRows(kinds).filter((r) => kinds.includes(r.kind));
}
