export function fixFilenameEncoding(filename) {
  if (!filename) return filename;

  const hasMojibake = /[ÃÐÑÂ]/.test(filename);
  if (!hasMojibake) return filename;

  try {
    const bytes = Uint8Array.from(filename, (c) => c.charCodeAt(0) & 0xff);
    const decoded = new TextDecoder('utf-8').decode(bytes);
    if (decoded.includes('\uFFFD')) return filename;
    return decoded;
  } catch {
    return filename;
  }
}

export function isImageFileName(fileName) {
  return /\.(jpe?g|png)$/i.test(fileName || '');
}

export function isPdfFileName(fileName) {
  return /\.pdf$/i.test(fileName || '');
}
