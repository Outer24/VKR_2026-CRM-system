import { FormField, FormSelect } from './FormField';
import { RequiredDocumentsChecklist } from './RequiredDocumentsChecklist';
import {
  APPLICATION_SOURCE_LABELS,
  ADMISSION_BASIS_LABELS,
} from '../../constants/applicationOptions';
import styles from './ApplicationForm.module.css';

export function ApplicationForm({
  data,
  errors,
  onChange,
  applicants = [],
  programs = [],
  lockApplicant = false,
  requiredDocumentsCheck = null,
  requiredDocumentsLoading = false,
}) {
  const set = (field) => (e) => onChange({ ...data, [field]: e.target.value });

  const onProgramChange = (e) => {
    const programId = Number(e.target.value);
    const program = programs.find((p) => p.id === programId);
    onChange({
      ...data,
      programId,
      studyForm: program?.studyForm || data.studyForm,
    });
  };

  return (
    <div className={styles.container}>
      <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
        <FormField label="Абитуриент" required error={errors.applicantId}>
          <FormSelect
            value={data.applicantId}
            onChange={set('applicantId')}
            disabled={lockApplicant}
            error={errors.applicantId}
          >
            <option value="">Выберите абитуриента</option>
            {applicants.map((a) => (
              <option key={a.id} value={a.id}>
                {a.fullName}
              </option>
            ))}
          </FormSelect>
        </FormField>

        <FormField label="Образовательная программа" required error={errors.programId}>
          <FormSelect value={data.programId} onChange={onProgramChange} error={errors.programId}>
            <option value="">Выберите программу</option>
            {programs.filter((p) => p.isActive).map((p) => (
              <option key={p.id} value={p.id}>
                {p.code} — {p.name}
              </option>
            ))}
          </FormSelect>
        </FormField>

        <FormField label="Форма обучения">
          <FormSelect value={data.studyForm} onChange={set('studyForm')}>
            <option value="Очная">Очная</option>
            <option value="Заочная">Заочная</option>
            <option value="Очно-заочная">Очно-заочная</option>
          </FormSelect>
        </FormField>

        <FormField label="Источник подачи" required error={errors.source}>
          <FormSelect value={data.source} onChange={set('source')} error={errors.source}>
            <option value="">Выберите источник</option>
            {Object.entries(APPLICATION_SOURCE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </FormSelect>
        </FormField>

        <FormField label="Основа поступления" required error={errors.admissionBasis}>
          <FormSelect value={data.admissionBasis} onChange={set('admissionBasis')} error={errors.admissionBasis}>
            <option value="">Выберите основу</option>
            {Object.entries(ADMISSION_BASIS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </FormSelect>
        </FormField>
      </form>
      {data.applicantId && data.programId && (
        <RequiredDocumentsChecklist
          check={requiredDocumentsCheck}
          loading={requiredDocumentsLoading}
          applicantId={data.applicantId}
        />
      )}
    </div>
  );
}
