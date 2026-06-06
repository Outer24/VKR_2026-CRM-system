export const PERSONAL_FIELD_KEYS = [
  'fullName',
  'birthDate',
  'gender',
  'citizenship',
  'snils',
  'passportSeries',
  'passportNumber',
  'passportIssueDate',
  'passportIssuedBy',
  'passportDepartmentCode',
  'registrationAddress',
  'educationLevel',
  'educationInstitution',
  'graduationYear',
] as const;

export type PersonalFieldKey = (typeof PERSONAL_FIELD_KEYS)[number];

export type FieldVerification = {
  status: string;
  comment?: string;
};

export function normalizeFieldStatuses(
  raw: unknown,
): Record<PersonalFieldKey, FieldVerification> {
  const parsed =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Record<string, FieldVerification>)
      : {};

  const result = {} as Record<PersonalFieldKey, FieldVerification>;
  for (const key of PERSONAL_FIELD_KEYS) {
    const entry = parsed[key];
    result[key] = {
      status: entry?.status ?? 'unchecked',
      comment: entry?.comment,
    };
  }
  return result;
}
