export const DOCUMENT_TYPES = [
  { id: 1, name: 'Паспорт' },
  { id: 2, name: 'Аттестат или диплом' },
  { id: 3, name: 'СНИЛС' },
  { id: 4, name: 'Результаты ЕГЭ' },
  { id: 5, name: 'Медицинская справка' },
  { id: 6, name: 'Документы особых прав' },
  { id: 7, name: 'Фотография' },
  { id: 8, name: 'Согласие на обработку персональных данных' },
];

export function getDocumentTypeName(id) {
  return DOCUMENT_TYPES.find((t) => t.id === Number(id))?.name ?? 'Документ';
}
