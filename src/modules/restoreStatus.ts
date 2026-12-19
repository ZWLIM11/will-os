import type { Library } from "./Gallery";

export function restoreStatus(
  library: Pick<Library, "photos" | "receipts" | "revision">,
  revision: number,
  id: string,
) {
  const present = (target: string) =>
    library.photos.some((p) => p.id === target);
  const matches = library.receipts?.filter(
    ([op, , source]) => (source ?? op) === id,
  );
  if (present(id) || matches?.some(([, target]) => present(target)))
    return "Present";
  if (matches?.length) return "Previously restored, now missing";
  if (
    !library.receipts ||
    library.revision < revision ||
    library.revision - revision >= 200
  )
    return "Needs a catalogue check";
  return "Ready to restore";
}
