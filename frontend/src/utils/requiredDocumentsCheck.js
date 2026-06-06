import { DOCUMENT_TYPES } from '../constants/documentTypes';
import { getRequiredDocumentTypeIdsForProgram } from '../constants/programRequiredDocuments';

export function buildRequiredDocumentsCheck(program, applicantDocuments, requiredTypeIds) {
  const typeIds =
    requiredTypeIds ?? getRequiredDocumentTypeIdsForProgram(program?.id);

  const resolveTypeId = (doc) => {
    if (doc.documentTypeId) return doc.documentTypeId;
    if (!doc.type) return null;
    const exact = DOCUMENT_TYPES.find((t) => t.name === doc.type);
    if (exact) return exact.id;
    const lower = doc.type.toLowerCase();
    const partial = DOCUMENT_TYPES.find(
      (t) =>
        t.name.toLowerCase().includes(lower) || lower.includes(t.name.toLowerCase().split(' ')[0]),
    );
    return partial?.id ?? null;
  };

  const byType = new Map();
  for (const doc of applicantDocuments) {
    const typeId = resolveTypeId(doc);
    if (typeId && !byType.has(typeId)) {
      byType.set(typeId, doc);
    }
  }

  const items = typeIds.map((documentTypeId) => {
    const type = DOCUMENT_TYPES.find((t) => t.id === documentTypeId);
    const existing = byType.get(documentTypeId);
    return {
      documentTypeId,
      documentTypeName: type?.name ?? 'Документ',
      uploaded: Boolean(existing),
      documentId: existing?.id,
      documentStatus: existing?.status,
      fileName: existing?.fileName,
    };
  });

  const missing = items.filter((i) => !i.uploaded).map((i) => i.documentTypeName);

  return {
    programId: program.id,
    programCode: program.code,
    programName: program.name,
    items,
    allUploaded: missing.length === 0,
    missing,
  };
}
