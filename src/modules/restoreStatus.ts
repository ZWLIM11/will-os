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

export function uploadStatus(
  library: Pick<Library, "photos" | "receipts" | "revision">,
  revision: number,
  id: string,
) {
  const match = library.receipts?.find(([op]) => op === id);
  if (match)
    return library.photos.some((p) => p.id === match[1]) ? "found" : "removed";
  if (
    !library.receipts ||
    !Number.isSafeInteger(revision) ||
    !Number.isSafeInteger(library.revision) ||
    library.revision < revision ||
    library.revision - revision >= 200
  )
    return "unknown";
  return "retry";
}
