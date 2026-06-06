import { EGE_SUBJECT_SUGGESTIONS, SCHOOL_SUBJECT_SUGGESTIONS } from '../../constants/applicantWizard';
import { createEgeResult, createSchoolGrade } from '../../utils/applicantForm';
import { Button } from '../ui/Button';
import { FormField, FormInput, FormSelect, FormTextarea } from './FormField';
import styles from './ApplicantForm.module.css';
import wizardStyles from './ApplicantWizard.module.css';

export function ApplicantForm({ data, errors, onChange }) {
  const set = (field) => (e) => onChange({ ...data, [field]: e.target.value });
  const setChecked = (field) => (e) => onChange({ ...data, [field]: e.target.checked });

  const updateSchoolGrade = (index, field, value) => {
    const rows = [...(data.schoolGrades || [])];
    rows[index] = { ...rows[index], [field]: value };
    onChange({ ...data, schoolGrades: rows });
  };

  const updateEgeResult = (index, field, value) => {
    const rows = [...(data.egeResults || [])];
    rows[index] = { ...rows[index], [field]: value };
    onChange({ ...data, egeResults: rows });
  };

  return (
    <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
      <section className={styles.section}>
        <h3>Основные данные</h3>
        <section className={styles.grid}>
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
          <FormField label="Email" required error={errors.email} className={styles.fullWidth}>
            <FormInput type="email" value={data.email} onChange={set('email')} error={errors.email} />
          </FormField>
        </section>
      </section>

      <section className={styles.section}>
        <h3>Паспортные данные и СНИЛС</h3>
        <section className={styles.grid}>
          <FormField label="СНИЛС" error={errors.snils}>
            <FormInput value={data.snils} onChange={set('snils')} placeholder="11 цифр" error={errors.snils} />
          </FormField>
          <FormField label="Серия">
            <FormInput value={data.passportSeries} onChange={set('passportSeries')} />
          </FormField>
          <FormField label="Номер">
            <FormInput value={data.passportNumber} onChange={set('passportNumber')} />
          </FormField>
          <FormField label="Дата выдачи">
            <FormInput type="date" value={data.passportIssueDate} onChange={set('passportIssueDate')} />
          </FormField>
          <FormField label="Код подразделения">
            <FormInput value={data.passportDepartmentCode} onChange={set('passportDepartmentCode')} />
          </FormField>
          <FormField label="Кем выдан" className={styles.fullWidth}>
            <FormInput value={data.passportIssuedBy} onChange={set('passportIssuedBy')} />
          </FormField>
          <FormField label="Адрес регистрации" className={styles.fullWidth}>
            <FormTextarea value={data.registrationAddress} onChange={set('registrationAddress')} rows={2} />
          </FormField>
        </section>
      </section>

      <section className={styles.section}>
        <h3>Образование</h3>
        <section className={styles.grid}>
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
          <FormField label="Учебное заведение" className={styles.fullWidth}>
            <FormInput value={data.educationInstitution} onChange={set('educationInstitution')} />
          </FormField>
        </section>

        <section className={wizardStyles.dynamicSection}>
          <div className={wizardStyles.dynamicHeader}>
            <h4>Оценки по предметам</h4>
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                onChange({
                  ...data,
                  schoolGrades: [...(data.schoolGrades || []), createSchoolGrade()],
                })
              }
            >
              + Добавить предмет
            </Button>
          </div>
          {(data.schoolGrades || []).map((row, index) => (
            <div key={`school-${index}`} className={wizardStyles.dynamicRow}>
              <FormField label="Предмет" error={errors[`schoolGrades.${index}.subject`]}>
                <FormInput
                  list={`edit-school-${index}`}
                  value={row.subject}
                  onChange={(e) => updateSchoolGrade(index, 'subject', e.target.value)}
                />
                <datalist id={`edit-school-${index}`}>
                  {SCHOOL_SUBJECT_SUGGESTIONS.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </FormField>
              <FormField label="Оценка" error={errors[`schoolGrades.${index}.grade`]}>
                <FormInput
                  value={row.grade}
                  onChange={(e) => updateSchoolGrade(index, 'grade', e.target.value)}
                />
              </FormField>
              <Button
                type="button"
                variant="secondary"
                className={wizardStyles.removeRowBtn}
                onClick={() =>
                  onChange({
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
      </section>

      <section className={styles.section}>
        <h3>Результаты ЕГЭ</h3>
        <section className={wizardStyles.dynamicSection}>
          <div className={wizardStyles.dynamicHeader}>
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                onChange({
                  ...data,
                  egeResults: [...(data.egeResults || []), createEgeResult()],
                })
              }
            >
              + Добавить предмет
            </Button>
          </div>
          {(data.egeResults || []).map((row, index) => (
            <div key={`ege-${index}`} className={wizardStyles.dynamicRow}>
              <FormField label="Предмет" error={errors[`egeResults.${index}.subject`]}>
                <FormInput
                  list={`edit-ege-${index}`}
                  value={row.subject}
                  onChange={(e) => updateEgeResult(index, 'subject', e.target.value)}
                />
                <datalist id={`edit-ege-${index}`}>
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
                />
              </FormField>
              <Button
                type="button"
                variant="secondary"
                className={wizardStyles.removeRowBtn}
                onClick={() =>
                  onChange({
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
      </section>

      <section className={styles.section}>
        <h3>Согласия</h3>
        <section className={wizardStyles.consentBlock}>
          <label className={wizardStyles.consentLabel}>
            <input
              type="checkbox"
              checked={Boolean(data.dataProcessingConsent)}
              onChange={setChecked('dataProcessingConsent')}
            />
            <span>Согласие на обработку персональных данных</span>
          </label>
          {errors.dataProcessingConsent && (
            <p className={wizardStyles.consentError}>{errors.dataProcessingConsent}</p>
          )}
        </section>
      </section>
    </form>
  );
}
