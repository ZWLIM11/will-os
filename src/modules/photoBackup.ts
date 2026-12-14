import { z } from "zod";
import { encryptBytes, decryptBytes } from "../database/crypto";
import { jpeg } from "./galleryJpeg.mjs";
import type { Library } from "./Gallery";

const encoder = new TextEncoder();
const domain = encoder.encode("WILL-PhotoLibrary/1");
const api = "/api/gallery/owner";
const part = (max: number) =>
  z.strictObject({
    size: z.int().positive().max(max),
    sha256: z.string().regex(/^[0-9a-f]{64}$/),
  });
const entry = z.strictObject({
  id: z.string().regex(/^[0-9a-f]{32}$/),
  position: z.int().min(0).max(99),
  title: z.string().trim().min(1).max(90),
  alt: z.string().trim().min(1).max(240),
  caption: z.string().max(500),
  category: z.enum(["Nature", "Food", "Street", "Travel", "City"]),
  published: z.boolean(),
  image: part(1500000),
  thumb: part(90000),
});
const manifest = z
  .strictObject({
    format: z.literal("WILL-PhotoLibrary"),
    version: z.literal(1),
    revision: z.int().nonnegative(),
    created: z.iso.datetime(),
    photos: z.array(entry).min(1).max(10),
  })
  .refine(
    ({ photos }) =>
      new Set(photos.map((p) => p.id)).size === photos.length &&
      photos.every((p, i) => !i || p.position > photos[i - 1].position),
  );

async function digest(data: ArrayBuffer) {
  return Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", data)),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
}
async function read(path: string, signal: AbortSignal) {
  const response = await fetch(api + path, {
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.any([signal, AbortSignal.timeout(20000)]),
  });
  if (!response.ok) throw Error();
  return response;
}

export async function exportPhotos(
  library: Library,
  ids: string[],
  password: string,
  signal: AbortSignal,
) {
  if (!ids.length || ids.length > 10) throw Error();
  const photos = [],
    blocks: ArrayBuffer[] = [];
  for (const [position, p] of library.photos.entries()) {
    if (!ids.includes(p.id)) continue;
    async function get(thumb: boolean) {
      const data = await (
        await read("/" + p.id + (thumb ? "/thumb" : ""), signal)
      ).arrayBuffer();
      if (
        data.byteLength > (thumb ? 90000 : 1500000) ||
        !jpeg(data, thumb ? 400 : 2400)
      )
        throw Error();
      blocks.push(data);
      return { size: data.byteLength, sha256: await digest(data) };
    }
    photos.push({
      ...p,
      position,
      image: await get(false),
      thumb: await get(true),
    });
  }
  if (
    photos.length !== ids.length ||
    (await (await read("", signal)).json()).revision !== library.revision
  )
    throw Error();
  const header = encoder.encode(
    JSON.stringify(
      manifest.parse({
        format: "WILL-PhotoLibrary",
        version: 1,
        revision: library.revision,
        created: new Date().toISOString(),
        photos,
      }),
    ),
  );
  if (header.length > 100000) throw Error();
  const size = new ArrayBuffer(4);
  new DataView(size).setUint32(0, header.length);
  const bytes = await new Blob([size, header, ...blocks]).arrayBuffer();
  return encryptBytes(new Uint8Array(bytes), password, domain);
}
export async function openPhotos(file: Blob, password: string) {
  if (file.size > 16000048 || file.size < 49) throw Error();
  const bytes = await decryptBytes(file, password, domain);
  const length = new DataView(bytes).getUint32(0);
  if (length > 100000 || 4 + length > bytes.byteLength) throw Error();
  const doc = manifest.parse(
    JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(
        bytes.slice(4, 4 + length),
      ),
    ),
  );
  let offset = 4 + length;
  const photos = [];
  for (const { image, thumb, ...p } of doc.photos) {
    async function extract(part: typeof image, side: number) {
      const data = bytes.slice(offset, offset + part.size);
      offset += part.size;
      if (
        data.byteLength !== part.size ||
        !jpeg(data, side) ||
        (await digest(data)) !== part.sha256
      )
        throw Error();
      const blob = new Blob([data], { type: "image/jpeg" });
      const bitmap = await createImageBitmap(blob);
      bitmap.close();
      return blob;
    }
    photos.push({
      ...p,
      prepared: {
        image: await extract(image, 2400),
        thumb: await extract(thumb, 400),
      },
    });
  }
  if (offset !== bytes.byteLength) throw Error();
  return { ...doc, photos };
}
