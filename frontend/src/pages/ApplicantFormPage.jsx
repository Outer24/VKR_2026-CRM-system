import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { ApplicantForm } from '../components/forms/ApplicantForm';
import { ApplicantWizard } from '../components/forms/ApplicantWizard';
import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import {
  EMPTY_APPLICANT,
  normalizeApplicantPayload,
  validateApplicant,
} from '../utils/applicantForm';
import styles from './FormPage.module.css';

export function ApplicantFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [data, setData] = useState({ ...EMPTY_APPLICANT });
  const [errors, setErrors] = useState({});
  const [pendingDocuments, setPendingDocuments] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    setLoading(true);
    api
      .getApplicant(id)
      .then((a) => {
        setData({
          ...EMPTY_APPLICANT,
          ...a,
          graduationYear: a.graduationYear ?? new Date().getFullYear(),
          schoolGrades: a.schoolGrades?.length ? a.schoolGrades : [],
          egeResults: a.egeResults?.length
            ? a.egeResults.map((r) => ({ ...r, score: String(r.score) }))
            : [],
          dataProcessingConsent: Boolean(a.dataProcessingConsent),
        });
      })
      .catch(() => setSubmitError('Не удалось загрузить данные'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const uploadPendingDocuments = async (applicantId) => {
    for (const doc of pendingDocuments) {
      const formData = new FormData();
      formData.append('applicantId', applicantId);
      formData.append('documentTypeId', doc.documentTypeId);
      formData.append('file', doc.file);
      await api.uploadDocument(formData);
    }
  };

  const saveApplicant = async (addAnother = false) => {
    const validation = validateApplicant(data);
    setErrors(validation);
    if (Object.keys(validation).length) return;

    setSaving(true);
    setSubmitError('');
    try {
      const payload = normalizeApplicantPayload(data);
      if (isEdit) {
        await api.updateApplicant(id, payload);
        navigate(`/applicants/${id}`);
      } else {
        const created = await api.createApplicant(payload);
        if (pendingDocuments.length) {
          await uploadPendingDocuments(created.id);
        }
        if (addAnother) {
          setData({ ...EMPTY_APPLICANT });
          setErrors({});
          setPendingDocuments([]);
        } else {
          navigate(`/applicants/${created.id}`);
        }
      }
    } catch (err) {
      setSubmitError(err.message || 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  const handleWizardComplete = () => saveApplicant(false);

  if (loading) return <p className={styles.loading}>Загрузка…</p>;

  return (
    <>
      <Link to={isEdit ? `/applicants/${id}` : '/applicants'} className={styles.back}>
        ← Назад
      </Link>
      <PageHeader
        title={isEdit ? 'Редактирование абитуриента' : 'Новый абитуриент'}
        subtitle={
          isEdit
            ? data.fullName
            : 'Заполните данные по шагам. На каждом этапе можно приложить документы.'
        }
      />
      {submitError && <p className={styles.submitError}>{submitError}</p>}
      <section className={styles.card}>
        {isEdit ? (
          <>
            <ApplicantForm data={data} errors={errors} onChange={setData} />
            <footer className={styles.footer}>
              <Button variant="secondary" type="button" onClick={() => navigate(`/applicants/${id}`)}>
                Отмена
              </Button>
              <Button type="button" disabled={saving} onClick={() => saveApplicant(false)}>
                {saving ? 'Сохранение…' : 'Сохранить'}
              </Button>
            </footer>
          </>
        ) : (
          <ApplicantWizard
            data={data}
            errors={errors}
            onDataChange={setData}
            onErrorsChange={setErrors}
            pendingDocuments={pendingDocuments}
            onDocumentsChange={setPendingDocuments}
            onComplete={handleWizardComplete}
            saving={saving}
          />
        )}
      </section>
    </>
  );
}
