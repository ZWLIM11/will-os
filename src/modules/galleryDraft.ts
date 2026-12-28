import type { Row } from "../database/store";
import type { Library } from "./Gallery";
import { uploadStatus } from "./restoreStatus";
import { preparePhoto } from "./galleryImages";
export const url = "/api/gallery/owner";
export function blob(source: File | Row) {
  if (source instanceof File) return source;
  const file = source.v.file;
  if (!/^data:image\/(jpeg|png|webp);base64,/.test(file))
    throw Error("Invalid archive photo.");
  const [header, raw] = file.split(",");
  return new Blob([Uint8Array.from(atob(raw), (c) => c.charCodeAt(0))], {
    type: header.slice(5, -7),
  });
}
export async function send(body: FormData) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "X-Will-Intent": "gallery" },
    body,
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw Error(String(response.status));
  return (await response.json()) as Library;
}
export function reason(e: unknown) {
  const code = e instanceof Error ? e.message : "";
  if (code === "409")
    return "Gallery changed. Check the catalogue, review and try again.";
  if (["401", "428", "403"].includes(code))
    return "Sign in again or verify access and review the catalogue.";
  if (code === "413") return "Check the remaining space and file size.";
  if (["400", "415"].includes(code))
    return "Review this image and its details.";
  return "Outcome unknown. Check the catalogue before retrying.";
}

export async function saveGalleryCopy(
  source: Library["photos"][number],
  revision: number,
  edit: File,
  operation: string,
) {
  const clean = await preparePhoto(edit);
  const body = new FormData();
  body.set("action", "draft");
  body.set("id", "");
  body.set("operation", operation);
  body.set("revision", String(revision));
  body.set(
    "title",
    source.title
      .slice(0, 83)
      .replace(/[\uD800-\uDBFF]$/, "")
      .trimEnd() + " · edit",
  );
  for (const key of ["alt", "category", "caption"] as const)
    body.set(key, source[key]);
  body.set("image", clean.image, "photo.jpg");
  body.set("thumb", clean.thumb, "preview.jpg");
  let state: Library;
  try {
    state = await send(body);
  } catch (err) {
    // A lost response may have committed. Check this operation before retrying.
    const problem = reason(err);
    try {
      const result = await fetch(url, {
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      });
      if (!result.ok) throw Error();
      state = await result.json();
    } catch {
      throw Error(problem);
    }
    if (uploadStatus(state, revision, operation) !== "found")
      throw Error(problem);
  }
  const receipt = state.receipts?.find(([op]) => op === operation);
  const draft = receipt && state.photos.find((p) => p.id === receipt[1]);
  if (!draft || draft.published || draft.id === source.id)
    throw Error("Couldn’t confirm the draft. Check Gallery before retrying.");
  return { state, id: draft.id };
}
