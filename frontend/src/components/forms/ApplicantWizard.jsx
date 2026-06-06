import { useState } from 'react';
import {
  APPLICANT_WIZARD_STEPS,
  EGE_SUBJECT_SUGGESTIONS,
  SCHOOL_SUBJECT_SUGGESTIONS,
} from '../../constants/applicantWizard';
import {
  createEgeResult,
  createSchoolGrade,
  validateApplicantStep,
} from '../../utils/applicantForm';
import { Button } from '../ui/Button';
import { FormField, FormInput, FormSelect, FormTextarea } from './FormField';
import { StepDocumentsSection } from './StepDocumentsSection';
import formStyles from './ApplicantForm.module.css';
import styles from './ApplicantWizard.module.css';

export function ApplicantWizard({
  data,
  errors,
  onDataChange,
  onErrorsChange,
  pendingDocuments,
  onDocumentsChange,
  onComplete,
  saving,
}) {
  const [step, setStep] = useState(1);
  const current = APPLICANT_WIZARD_STEPS.find((s) => s.id === step);

  const set = (field) => (e) => onDataChange({ ...data, [field]: e.target.value });
  const setChecked = (field) => (e) => onDataChange({ ...data, [field]: e.target.checked });

  const updateSchoolGrade = (index, field, value) => {
    const rows = [...(data.schoolGrades || [])];
    rows[index] = { ...rows[index], [field]: value };
    onDataChange({ ...data, schoolGrades: rows });
  };

  const updateEgeResult = (index, field, value) => {
    const rows = [...(data.egeResults || [])];
    rows[index] = { ...rows[index], [field]: value };
    onDataChange({ ...data, egeResults: rows });
  };

  const goNext = () => {
    const stepErrors = validateApplicantStep(step, data);
    if (Object.keys(stepErrors).length) {
      onErrorsChange(stepErrors);
      return;
    }
    onErrorsChange({});
    setStep((s) => Math.min(s + 1, APPLICANT_WIZARD_STEPS.length));
  };

  const goBack = () => {
    onErrorsChange({});
    setStep((s) => Math.max(s - 1, 1));
  };

  const handleFinish = () => {
    const stepErrors = validateApplicantStep(5, data);
    if (Object.keys(stepErrors).length) {
      onErrorsChange(stepErrors);
      return;
    }
    onComplete();
  };

  const renderStepFields = () => {
    switch (step) {
      case 1:
        return (
          <section className={formStyles.grid}>
            <FormField label="ФИО" required error={errors.fullName}>
              <FormInput value={data.fullName} onChange={set('fullName')} error={errors.fullName} />
            </FormField>
            <FormField label="Дата рождения" required error={errors.birthDate}>
              <FormInput type="date" value={data.birthDate} onChange={set('birthDate')} error={errors.birthDate} />
            </FormField>
            <FormField label="Пол">
              <FormSelect value={data.gender} onChange={set('gender')}>
                <option value="male">Мужской</option>
                <option value="female">Женский</option>
              </FormSelect>
            </FormField>
            <FormField label="Гражданство">
              <FormInput value={data.citizenship} onChange={set('citizenship')} />
            </FormField>
            <FormField label="Телефон" required error={errors.phone}>
              <FormInput value={data.phone} onChange={set('phone')} error={errors.phone} />
            </FormField>
            <FormField label="Email" required error={errors.email} className={formStyles.fullWidth}>
              <FormInput type="email" value={data.email} onChange={set('email')} error={errors.email} />
            </FormField>
          </section>
        );

      case 2:
        return (
          <section className={formStyles.grid}>
            <FormField label="СНИЛС" error={errors.snils}>
              <FormInput value={data.snils} onChange={set('snils')} placeholder="11 цифр" error={errors.snils} />
            </FormField>
            <FormField label="Серия паспорта">
              <FormInput value={data.passportSeries} onChange={set('passportSeries')} />
            </FormField>
            <FormField label="Номер паспорта">
              <FormInput value={data.passportNumber} onChange={set('passportNumber')} />
            </FormField>
            <FormField label="Дата выдачи">
              <FormInput type="date" value={data.passportIssueDate} onChange={set('passportIssueDate')} />
            </FormField>
            <FormField label="Код подразделения">
              <FormInput value={data.passportDepartmentCode} onChange={set('passportDepartmentCode')} />
            </FormField>
            <FormField label="Кем выдан" className={formStyles.fullWidth}>
              <FormInput value={data.passportIssuedBy} onChange={set('passportIssuedBy')} />
            </FormField>
            <FormField label="Адрес регистрации" className={formStyles.fullWidth}>
              <FormTextarea value={data.registrationAddress} onChange={set('registrationAddress')} rows={2} />
            </FormField>
          </section>
        );

      case 3:
        return (
          <>
            <section className={formStyles.grid}>
              <FormField label="Уровень образования">
                <FormSelect value={data.educationLevel} onChange={set('educationLevel')}>
                  <option value="Среднее общее">Среднее общее</option>
                  <option value="Среднее профессиональное">Среднее профессиональное</option>
                  <option value="Высшее">Высшее</option>
                </FormSelect>
              </FormField>
              <FormField label="Год окончания">
                <FormInput
                  type="number"
                  min="1990"
                  max="2030"
                  value={data.graduationYear}
                  onChange={set('graduationYear')}
                />
              </FormField>
              <FormField label="Учебное заведение" className={formStyles.fullWidth}>
                <FormInput value={data.educationInstitution} onChange={set('educationInstitution')} />
              </FormField>
            </section>

            <section className={styles.dynamicSection}>
              <div className={styles.dynamicHeader}>
                <h4>Оценки по предметам</h4>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    onDataChange({
                      ...data,
                      schoolGrades: [...(data.schoolGrades || []), createSchoolGrade()],
                    })
                  }
                >
                  + Добавить предмет
                </Button>
              </div>
              {(data.schoolGrades || []).length === 0 && (
                <p className={styles.emptyHint}>Нажмите «Добавить предмет», чтобы указать оценки из аттестата.</p>
              )}
              {(data.schoolGrades || []).map((row, index) => (
                <div key={`school-${index}`} className={styles.dynamicRow}>
                  <FormField label="Предмет" error={errors[`schoolGrades.${index}.subject`]}>
                    <FormInput
                      list={`school-subjects-${index}`}
                      value={row.subject}
                      onChange={(e) => updateSchoolGrade(index, 'subject', e.target.value)}
                      error={errors[`schoolGrades.${index}.subject`]}
                    />
                    <datalist id={`school-subjects-${index}`}>
                      {SCHOOL_SUBJECT_SUGGESTIONS.map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                  </FormField>
                  <FormField label="Оценка" error={errors[`schoolGrades.${index}.grade`]}>
                    <FormInput
                      value={row.grade}
                      onChange={(e) => updateSchoolGrade(index, 'grade', e.target.value)}
                      placeholder="5"
                      error={errors[`schoolGrades.${index}.grade`]}
                    />
                  </FormField>
                  <Button
                    type="button"
                    variant="secondary"
                    className={styles.removeRowBtn}
                    onClick={() =>
                    onDataChange({
                      ...data,
                      schoolGrades: data.schoolGrades.filter((_, i) => i !== index),
                    })
                    }
                  >
                    Удалить
                  </Button>
                </div>
              ))}
            </section>
          </>
        );

      case 4:
        return (
          <section className={styles.dynamicSection}>
            <div className={styles.dynamicHeader}>
              <h4>Результаты ЕГЭ</h4>
              <Button
                type="button"
                variant="secondary"
                onClick={() =>
                  onDataChange({
                    ...data,
                    egeResults: [...(data.egeResults || []), createEgeResult()],
                  })
                }
              >
                + Добавить предмет
              </Button>
            </div>
            {(data.egeResults || []).length === 0 && (
              <p className={styles.emptyHint}>Добавьте предметы и баллы ЕГЭ (при наличии).</p>
            )}
            {(data.egeResults || []).map((row, index) => (
              <div key={`ege-${index}`} className={styles.dynamicRow}>
                <FormField label="Предмет" error={errors[`egeResults.${index}.subject`]}>
                  <FormInput
                    list={`ege-subjects-${index}`}
                    value={row.subject}
                    onChange={(e) => updateEgeResult(index, 'subject', e.target.value)}
                    error={errors[`egeResults.${index}.subject`]}
                  />
                  <datalist id={`ege-subjects-${index}`}>
                    {EGE_SUBJECT_SUGGESTIONS.map((s) => (
                      <option key={s} value={s} />
                    ))}
                  </datalist>
                </FormField>
                <FormField label="Балл" error={errors[`egeResults.${index}.score`]}>
                  <FormInput
                    type="number"
                    min="0"
                    max="100"
                    value={row.score}
                    onChange={(e) => updateEgeResult(index, 'score', e.target.value)}
                    error={errors[`egeResults.${index}.score`]}
                  />
                </FormField>
                <Button
                  type="button"
                  variant="secondary"
                  className={styles.removeRowBtn}
                  onClick={() =>
                    onDataChange({
                      ...data,
                      egeResults: data.egeResults.filter((_, i) => i !== index),
                    })
                  }
                >
                  Удалить
                </Button>
              </div>
            ))}
          </section>
        );

      case 5:
        return (
          <section className={styles.consentBlock}>
            <label className={styles.consentLabel}>
              <input
                type="checkbox"
                checked={Boolean(data.dataProcessingConsent)}
                onChange={setChecked('dataProcessingConsent')}
              />
              <span>
                Абитуриент даёт согласие на обработку персональных данных в соответствии с законодательством
                Российской Федерации
              </span>
            </label>
            {errors.dataProcessingConsent && (
              <p className={styles.consentError}>{errors.dataProcessingConsent}</p>
            )}
            <p className={styles.consentHint}>
              При необходимости приложите подписанный бланк согласия в блоке документов ниже.
            </p>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div className={styles.wizard}>
      <nav className={styles.steps} aria-label="Этапы регистрации">
        {APPLICANT_WIZARD_STEPS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`${styles.stepItem} ${s.id === step ? styles.stepActive : ''} ${s.id < step ? styles.stepDone : ''}`}
            onClick={() => {
              if (s.id < step) {
                onErrorsChange({});
                setStep(s.id);
              }
            }}
            disabled={s.id > step}
          >
            <span className={styles.stepNum}>{s.id}</span>
            <span className={styles.stepTitle}>{s.title}</span>
          </button>
        ))}
      </nav>

      <header className={styles.stepHeader}>
        <h3>{current?.title}</h3>
        <p>{current?.subtitle}</p>
      </header>

      {renderStepFields()}

      <StepDocumentsSection
        stepId={step}
        allowedTypeIds={current?.documentTypeIds ?? []}
        documents={pendingDocuments}
        onChange={onDocumentsChange}
      />

      <footer className={styles.footer}>
        {step > 1 && (
          <Button type="button" variant="secondary" onClick={goBack} disabled={saving}>
            Назад
          </Button>
        )}
        <div className={styles.footerRight}>
          {step < APPLICANT_WIZARD_STEPS.length ? (
            <Button type="button" onClick={goNext} disabled={saving}>
              Далее
            </Button>
          ) : (
            <Button type="button" onClick={handleFinish} disabled={saving}>
              {saving ? 'Сохранение…' : 'Сохранить абитуриента'}
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}
