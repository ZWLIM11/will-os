// Draw only decoded pixels. Never put the original file or its name in a request.
function encode(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) =>
        b?.type === "image/jpeg"
          ? resolve(b)
          : reject(Error("JPEG encoding failed.")),
      "image/jpeg",
      quality,
    ),
  );
}
// Browsers may add application segments such as an ICC profile to a new JPEG.
// Keep the encoded pixels and coding tables, dropping APP and comment segments.
async function pixelsOnly(jpeg: Blob) {
  const bytes = new Uint8Array(await jpeg.arrayBuffer());
  const parts: Blob[] = [jpeg.slice(0, 2)];
  for (let i = 2; i < bytes.length - 4;) {
    const marker = bytes[i + 1];
    if (bytes[i] !== 255) break;
    if (marker === 218)
      return new Blob([...parts, jpeg.slice(i)], { type: "image/jpeg" });
    const end = i + 2 + bytes[i + 2] * 256 + bytes[i + 3];
    if (end < i + 4 || end >= bytes.length) break;
    if (!(marker >= 224 && marker <= 239) && marker !== 254)
      parts.push(jpeg.slice(i, end));
    i = end;
  }
  throw Error("Could not prepare a clean JPEG copy.");
}
async function resize(photo: ImageBitmap, side: number, max: number) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw Error("This browser can’t prepare a preview.");
  for (let i = 0; i < 5; i++) {
    const scale = Math.min(1, side / Math.max(photo.width, photo.height));
    canvas.width = Math.max(1, Math.round(photo.width * scale));
    canvas.height = Math.max(1, Math.round(photo.height * scale));
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(photo, 0, 0, canvas.width, canvas.height);
    const jpeg = await encode(canvas, 0.9 - i * 0.055);
    if (jpeg.size <= max) return pixelsOnly(jpeg);
    side = Math.floor(side * 0.8);
  }
  throw Error("Choose a smaller image.");
}
export async function preparePhoto(source: Blob) {
  if (
    !["image/jpeg", "image/webp", "image/png"].includes(source.type) ||
    source.size > 20000000
  )
    throw Error("Choose a JPEG, PNG or WebP up to 20 MB.");
  const photo = await createImageBitmap(source).catch(() => {
    throw Error("This image could not be opened. Try another file.");
  });
  try {
    if (photo.width * photo.height > 60000000)
      throw Error("Choose an image up to 60 megapixels.");
    const image = await resize(photo, 2400, 1500000);
    const thumb = await resize(photo, 400, 90000);
    return { image, thumb };
  } finally {
    photo.close();
  }
}
