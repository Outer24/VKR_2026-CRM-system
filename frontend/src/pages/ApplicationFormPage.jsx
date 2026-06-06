import { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client';
import { ApplicationForm } from '../components/forms/ApplicationForm';
import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import {
  APPLICATION_SOURCE,
  ADMISSION_BASIS,
} from '../constants/applicationOptions';
import { validateApplication } from '../utils/applicantForm';
import styles from './FormPage.module.css';

const EMPTY_APPLICATION = {
  applicantId: '',
  programId: '',
  studyForm: 'Очная',
  source: APPLICATION_SOURCE.PERSONAL_ACCOUNT,
  admissionBasis: ADMISSION_BASIS.BUDGET,
};

export function ApplicationFormPage() {
  const { applicantId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState({
    ...EMPTY_APPLICATION,
    applicantId: applicantId || '',
  });
  const [errors, setErrors] = useState({});
  const [applicants, setApplicants] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitInfo, setSubmitInfo] = useState('');
  const [requiredDocumentsCheck, setRequiredDocumentsCheck] = useState(null);
  const [requiredDocumentsLoading, setRequiredDocumentsLoading] = useState(false);

  useEffect(() => {
    Promise.all([api.getApplicants(), api.getPrograms()])
      .then(([a, p]) => {
        setApplicants(a);
        setPrograms(p);
      })
      .finally(() => setLoading(false));
  }, []);

  const loadRequiredDocumentsCheck = useCallback((applicantIdVal, programIdVal) => {
    const aid = Number(applicantIdVal);
    const pid = Number(programIdVal);
    if (!aid || !pid || Number.isNaN(aid) || Number.isNaN(pid)) {
      setRequiredDocumentsCheck(null);
      return;
    }
    setRequiredDocumentsLoading(true);
    api
      .checkApplicationRequiredDocuments(aid, pid)
      .then(setRequiredDocumentsCheck)
      .catch(() => setRequiredDocumentsCheck(null))
      .finally(() => setRequiredDocumentsLoading(false));
  }, []);

  useEffect(() => {
    loadRequiredDocumentsCheck(data.applicantId, data.programId);
  }, [data.applicantId, data.programId, loadRequiredDocumentsCheck]);

  const handleSave = async (addAnother = false) => {
    const payload = {
      ...data,
      applicantId: Number(data.applicantId),
      programId: Number(data.programId),
    };
    const validation = validateApplication(payload);
    setErrors(validation);
    if (Object.keys(validation).length) return;

    setSaving(true);
    setSubmitError('');
    setSubmitInfo('');
    try {
      const created = await api.createApplication(payload);
      if (created.missingDocumentsNotificationSent) {
        setSubmitInfo(
          `Заявление создано. На email абитуриента отправлен список недостающих документов (${created.requiredDocuments?.missing?.length ?? 0}).`,
        );
      }
      if (addAnother) {
        setData({
          ...EMPTY_APPLICATION,
          applicantId: applicantId || '',
        });
        setErrors({});
        setRequiredDocumentsCheck(null);
        if (!created.missingDocumentsNotificationSent) setSubmitInfo('');
      } else if (created.missingDocumentsNotificationSent) {
        setTimeout(() => {
          navigate(`/applicants/${created.applicantId}?tab=applications`, { replace: true });
        }, 2500);
      } else {
        navigate(`/applicants/${created.applicantId}?tab=applications`, { replace: true });
      }
    } catch (err) {
      setSubmitError(err.message || 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className={styles.loading}>Загрузка…</p>;

  const backLink = applicantId ? `/applicants/${applicantId}` : '/applications';

  return (
    <>
      <Link to={backLink} className={styles.back}>
        ← Назад
      </Link>
      <PageHeader title="Новое заявление на направление" subtitle="Создание заявления абитуриента" />
      {submitError && <p className={styles.submitError}>{submitError}</p>}
      {submitInfo && <p className={styles.submitInfo}>{submitInfo}</p>}
      <section className={styles.card}>
        <ApplicationForm
          data={data}
          errors={errors}
          onChange={setData}
          applicants={applicants}
          programs={programs}
          lockApplicant={Boolean(applicantId)}
          requiredDocumentsCheck={requiredDocumentsCheck}
          requiredDocumentsLoading={requiredDocumentsLoading}
        />
        <footer className={styles.footer}>
          <Button variant="secondary" type="button" onClick={() => navigate(backLink)}>
            Отмена
          </Button>
          <Button variant="secondary" type="button" disabled={saving} onClick={() => handleSave(true)}>
            Сохранить и добавить ещё
          </Button>
          <Button type="button" disabled={saving} onClick={() => handleSave(false)}>
            {saving ? 'Сохранение…' : 'Сохранить'}
          </Button>
        </footer>
      </section>
    </>
  );
}
