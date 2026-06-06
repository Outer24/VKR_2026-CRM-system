import { Document, DocumentType, Program, ProgramRequiredDocument } from '@prisma/client';

export type RequiredDocumentItem = {
  documentTypeId: number;
  documentTypeName: string;
  uploaded: boolean;
  documentId?: number;
  documentStatus?: string;
  fileName?: string;
};

export type RequiredDocumentsCheck = {
  programId: number;
  programCode: string;
  programName: string;
  items: RequiredDocumentItem[];
  allUploaded: boolean;
  missing: string[];
};

type RequiredRow = ProgramRequiredDocument & { documentType: DocumentType };
type ApplicantDoc = Document & { documentType?: DocumentType };

export function buildRequiredDocumentsCheck(
  program: Program,
  required: RequiredRow[],
  applicantDocuments: ApplicantDoc[],
): RequiredDocumentsCheck {
  const byType = new Map<number, ApplicantDoc>();
  for (const doc of applicantDocuments) {
    if (!byType.has(doc.documentTypeId)) {
      byType.set(doc.documentTypeId, doc);
    }
  }

  const items: RequiredDocumentItem[] = required.map((row) => {
    const existing = byType.get(row.documentTypeId);
    return {
      documentTypeId: row.documentTypeId,
      documentTypeName: row.documentType.name,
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
