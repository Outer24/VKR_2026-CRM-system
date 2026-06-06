/** Обязательные типы документов для каждой программы (mock / fallback) */
export const PROGRAM_REQUIRED_DOCUMENT_TYPE_IDS = {
  default: [1, 2, 3, 4, 7, 8],
};

export function getRequiredDocumentTypeIdsForProgram(programId) {
  return PROGRAM_REQUIRED_DOCUMENT_TYPE_IDS[programId] ?? PROGRAM_REQUIRED_DOCUMENT_TYPE_IDS.default;
}
