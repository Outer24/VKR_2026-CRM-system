/** Multer передаёт UTF-8 имена как latin1 — типичная проблема с кириллицей. */
export function fixFilenameEncoding(filename: string): string {
  if (!filename) return filename;

  const hasMojibake = /[ÃÐÑÂ]/.test(filename);
  if (!hasMojibake) return filename;

  const decoded = Buffer.from(filename, 'latin1').toString('utf8');
  if (decoded.includes('\uFFFD')) return filename;

  return decoded;
}
