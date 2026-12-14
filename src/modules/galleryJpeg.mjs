// Only accept bounded canvas JPEGs. Reject comments, EXIF, XMP and other
// application segments apart from the short, unextended JFIF header.
export function jpeg(buffer, maxSide) {
  const b = new Uint8Array(buffer);
  if (b[0] !== 255 || b[1] !== 216 || b.at(-2) !== 255 || b.at(-1) !== 217)
    return false;
  const word = (i) => b[i] * 256 + b[i + 1];
  let frame = false,
    scan = false;
  for (let i = 2; i < b.length - 2;) {
    if (b[i++] !== 255) return false;
    const marker = b[i++];
    if (scan && (marker === 0 || (marker >= 208 && marker <= 215))) {
      i = b.indexOf(255, i);
      if (i < 0) return false;
      continue;
    }
    const size = word(i);
    if (!Number.isInteger(size) || size < 2 || i + size > b.length - 2)
      return false;
    if (marker === 224) {
      if (
        size !== 16 ||
        word(i + 2) !== 0x4a46 ||
        word(i + 4) !== 0x4946 ||
        b[i + 6] ||
        word(i + 14)
      )
        return false;
    } else if (marker === 192 || marker === 194) {
      if (
        frame ||
        size < 11 ||
        !word(i + 3) ||
        !word(i + 5) ||
        Math.max(word(i + 3), word(i + 5)) > maxSide
      )
        return false;
      frame = true;
    } else if (marker === 218) {
      if (!frame || size < 8) return false;
      scan = true;
    } else if (![196, 219, 221].includes(marker)) return false;
    i += size;
    if (marker === 218) {
      i = b.indexOf(255, i);
      if (i < 0) return false;
    }
  }
  return frame && scan;
}
