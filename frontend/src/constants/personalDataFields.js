export const PERSONAL_DATA_FIELDS = [
  { key: 'fullName', label: 'ФИО', documentType: 'Паспорт' },
  { key: 'birthDate', label: 'Дата рождения', documentType: 'Паспорт', inputType: 'date' },
  { key: 'gender', label: 'Пол', documentType: 'Паспорт', inputType: 'gender' },
  { key: 'citizenship', label: 'Гражданство', documentType: 'Паспорт' },
  { key: 'snils', label: 'СНИЛС', documentType: 'СНИЛС' },
  {
    key: 'passportSeries',
    label: 'Серия паспорта',
    documentType: 'Паспорт',
    group: 'passport',
  },
  {
    key: 'passportNumber',
    label: 'Номер паспорта',
    documentType: 'Паспорт',
    group: 'passport',
  },
  {
    key: 'passportIssueDate',
    label: 'Дата выдачи',
    documentType: 'Паспорт',
    inputType: 'date',
  },
  { key: 'passportIssuedBy', label: 'Кем выдан', documentType: 'Паспорт' },
  {
    key: 'passportDepartmentCode',
    label: 'Код подразделения',
    documentType: 'Паспорт',
  },
  { key: 'registrationAddress', label: 'Адрес регистрации', documentType: 'Паспорт' },
  {
    key: 'educationLevel',
    label: 'Уровень образования',
    documentType: 'Аттестат или диплом',
  },
  {
    key: 'educationInstitution',
    label: 'Учебное заведение',
    documentType: 'Аттестат или диплом',
  },
  {
    key: 'graduationYear',
    label: 'Год окончания',
    documentType: 'Аттестат или диплом',
    inputType: 'number',
  },
];

export function formatPersonalFieldValue(applicant, field) {
  const raw = applicant[field.key];
  if (raw == null || raw === '') return '—';
  if (field.key === 'gender') return raw === 'male' ? 'Мужской' : 'Женский';
  if (field.inputType === 'date') {
    return typeof raw === 'string' ? raw : String(raw);
  }
  return String(raw);
}

export function getPersonalFieldRawValue(applicant, field) {
  const raw = applicant[field.key];
  if (raw == null || raw === '') return '';
  if (field.key === 'gender') return raw;
  return String(raw);
}
