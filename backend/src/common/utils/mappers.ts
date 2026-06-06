import { Applicant, Application, Document, Payment, Program } from '@prisma/client';
import { fixFilenameEncoding } from './filename.util';
import { normalizeFieldStatuses } from './field-statuses.util';

type ApplicantWithCounts = Applicant & {
  _count?: { applications: number; documents?: number };
  documents?: { status: string }[];
};

export function formatDate(d: Date | string | null | undefined) {
  if (!d) return null;
  const date = typeof d === 'string' ? new Date(d) : d;
  return date.toISOString().slice(0, 10);
}

export function computeDocumentSummary(documents: { status: string }[]) {
  if (!documents.length) return 'on_review';
  if (documents.every((d) => d.status === 'confirmed')) return 'all_verified';
  if (documents.some((d) => d.status === 'needs_clarification')) return 'needs_clarification';
  return 'on_review';
}

export function mapApplicant(a: ApplicantWithCounts, documents?: { status: string }[]) {
  const docs = documents ?? a.documents ?? [];
  return {
    id: a.id,
    fullName: a.fullName,
    birthDate: formatDate(a.birthDate),
    gender: a.gender,
    citizenship: a.citizenship,
    snils: a.snils,
    phone: a.phone,
    email: a.email,
    passportSeries: a.passportSeries,
    passportNumber: a.passportNumber,
    passportIssueDate: formatDate(a.passportIssueDate),
    passportIssuedBy: a.passportIssuedBy,
    passportDepartmentCode: a.passportDepartmentCode,
    registrationAddress: a.registrationAddress,
    educationLevel: a.educationLevel,
    educationInstitution: a.educationInstitution,
    graduationYear: a.graduationYear,
    schoolGrades: Array.isArray(a.schoolGrades) ? a.schoolGrades : [],
    egeResults: Array.isArray(a.egeResults) ? a.egeResults : [],
    dataProcessingConsent: a.dataProcessingConsent,
    consentSignedAt: formatDate(a.consentSignedAt),
    createdAt: formatDate(a.createdAt),
    applicationsCount: a._count?.applications ?? 0,
    documentSummary: computeDocumentSummary(docs),
    fieldStatuses: normalizeFieldStatuses(a.fieldStatuses),
  };
}

export function mapApplication(
  app: Application & {
    applicant?: Applicant;
    program?: Program;
    responsibleUser?: { fullName: string } | null;
  },
) {
  return {
    id: app.id,
    applicantId: app.applicantId,
    programId: app.programId,
    source: app.source,
    admissionBasis: app.admissionBasis,
    studyForm: app.studyForm ?? app.program?.studyForm,
    status: app.status,
    createdAt: formatDate(app.createdAt),
    applicantName: app.applicant?.fullName,
    programName: app.program?.name,
    programCode: app.program?.code,
    responsibleUserName: app.responsibleUser?.fullName ?? null,
  };
}

export function mapDocument(
  d: Document & { documentType?: { name: string } },
) {
  return {
    id: d.id,
    applicantId: d.applicantId,
    documentTypeId: d.documentTypeId,
    type: d.documentType?.name ?? 'Документ',
    fileName: fixFilenameEncoding(d.fileName),
    status: d.status,
    comment: d.comment ?? '',
    uploadedAt: formatDate(d.uploadedAt),
  };
}

export function mapPayment(
  p: Payment & { application?: Application & { applicant?: Applicant; program?: Program } },
) {
  const program = p.application?.program;
  const label = program
    ? `${program.name} (${program.studyForm?.toLowerCase()})`
    : `Заявление №${p.applicationId}`;
  return {
    id: p.id,
    applicationId: p.applicationId,
    applicantId: p.application?.applicantId,
    applicationLabel: label,
    type: p.paymentType,
    amount: p.totalAmount,
    requiredAmount: p.requiredAmount,
    paidAmount: p.paidAmount,
    remainingAmount: p.remainingAmount,
    paymentDate: formatDate(p.paymentDate),
    status: p.status,
    fileName: p.paymentDocumentPath ? p.paymentDocumentPath.split('/').pop() : null,
    comment: p.comment ?? '',
  };
}

export function mapProgram(p: Program) {
  return {
    id: p.id,
    code: p.code,
    name: p.name,
    studyForm: p.studyForm,
    price: p.price,
    isActive: p.isActive,
  };
}
