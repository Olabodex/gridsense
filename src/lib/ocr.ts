export function numericCandidate(text: string): string | null {
  const value = text.trim();
  // Never infer a missing decimal point or select one of several numbers.
  return /^\d{1,6}(?:\.\d{1,3})?$/.test(value) ? value : null;
}
export function imageDimensions(
  bytes: Uint8Array,
): { width: number; height: number } | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (
    bytes.length >= 24 &&
    bytes[0] === 137 &&
    bytes[1] === 80 &&
    bytes[2] === 78 &&
    bytes[3] === 71
  )
    return { width: view.getUint32(16), height: view.getUint32(20) };
  if (bytes[0] === 255 && bytes[1] === 216) {
    let i = 2;
    while (i + 4 < bytes.length) {
      if (bytes[i] !== 255) return null;
      const marker = bytes[i + 1];
      if (marker === 218 || marker === 217) return null;
      const length = view.getUint16(i + 2);
      if (length < 2 || i + length + 2 > bytes.length) return null;
      if (
        [
          192, 193, 194, 195, 197, 198, 199, 201, 202, 203, 205, 206, 207,
        ].includes(marker) &&
        length >= 7
      )
        return { height: view.getUint16(i + 5), width: view.getUint16(i + 7) };
      i += 2 + length;
    }
  }
  return null;
}
