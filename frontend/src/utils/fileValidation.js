const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const ALLOWED_EXT = ['.pdf', '.jpg', '.jpeg', '.png'];
const MAX_SIZE_MB = 10;

export function validateUploadFile(file) {
  if (!file) return 'Выберите файл';
  const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
  if (!ALLOWED_EXT.includes(ext) && !ALLOWED_TYPES.includes(file.type)) {
    return 'Допустимые форматы: PDF, JPG, PNG';
  }
  if (file.size > MAX_SIZE_MB * 1024 * 1024) {
    return `Максимальный размер файла: ${MAX_SIZE_MB} МБ`;
  }
  return null;
}
