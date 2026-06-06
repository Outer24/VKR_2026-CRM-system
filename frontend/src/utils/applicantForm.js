export const EMPTY_APPLICANT = {
  fullName: '',
  birthDate: '',
  gender: 'male',
  citizenship: 'РФ',
  phone: '',
  email: '',
  snils: '',
  passportSeries: '',
  passportNumber: '',
  passportIssueDate: '',
  passportIssuedBy: '',
  passportDepartmentCode: '',
  registrationAddress: '',
  educationLevel: 'Среднее общее',
  educationInstitution: '',
  graduationYear: new Date().getFullYear(),
  schoolGrades: [],
  egeResults: [],
  dataProcessingConsent: false,
};

export function createSchoolGrade() {
  return { subject: '', grade: '' };
}

export function createEgeResult() {
  return { subject: '', score: '' };
}

export function validateApplicantStep(step, data) {
  const errors = {};

  if (step === 1) {
    if (!data.fullName?.trim()) errors.fullName = 'Укажите ФИО';
    if (!data.birthDate) errors.birthDate = 'Укажите дату рождения';
    if (!data.phone?.trim()) errors.phone = 'Укажите телефон';
    if (!data.email?.trim()) {
      errors.email = 'Укажите email';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.email = 'Некорректный email';
    }
  }

  if (step === 2 && data.snils?.trim()) {
    const digits = data.snils.replace(/\D/g, '');
    if (digits.length !== 11) errors.snils = 'СНИЛС должен содержать 11 цифр';
  }

  if (step === 3) {
    data.schoolGrades?.forEach((row, index) => {
      if (row.subject?.trim() && !row.grade?.trim()) {
        errors[`schoolGrades.${index}.grade`] = 'Укажите оценку';
      }
      if (row.grade?.trim() && !row.subject?.trim()) {
        errors[`schoolGrades.${index}.subject`] = 'Укажите предмет';
      }
    });
  }

  if (step === 4) {
    data.egeResults?.forEach((row, index) => {
      if (row.subject?.trim() && row.score === '') {
        errors[`egeResults.${index}.score`] = 'Укажите балл';
      }
      if (row.score !== '' && row.score != null && !row.subject?.trim()) {
        errors[`egeResults.${index}.subject`] = 'Укажите предмет';
      }
      const score = Number(row.score);
      if (row.score !== '' && row.score != null && (Number.isNaN(score) || score < 0 || score > 100)) {
        errors[`egeResults.${index}.score`] = 'Балл от 0 до 100';
      }
    });
  }

  if (step === 5 && !data.dataProcessingConsent) {
    errors.dataProcessingConsent = 'Необходимо согласие на обработку персональных данных';
  }

  return errors;
}

export function validateApplicant(data) {
  let errors = {};
  for (let step = 1; step <= 5; step += 1) {
    errors = { ...errors, ...validateApplicantStep(step, data) };
  }
  return errors;
}

export function normalizeApplicantPayload(data) {
  return {
    ...data,
    graduationYear: Number(data.graduationYear),
    schoolGrades: (data.schoolGrades || [])
      .filter((r) => r.subject?.trim() && r.grade?.trim())
      .map((r) => ({ subject: r.subject.trim(), grade: r.grade.trim() })),
    egeResults: (data.egeResults || [])
      .filter((r) => r.subject?.trim() && r.score !== '' && r.score != null)
      .map((r) => ({ subject: r.subject.trim(), score: Number(r.score) })),
    dataProcessingConsent: Boolean(data.dataProcessingConsent),
  };
}

export function validateApplication(data) {
  const errors = {};
  if (!data.applicantId) errors.applicantId = 'Выберите абитуриента';
  if (!data.programId) errors.programId = 'Выберите программу';
  if (!data.source) errors.source = 'Укажите источник';
  if (!data.admissionBasis) errors.admissionBasis = 'Укажите основу поступления';
  return errors;
}
