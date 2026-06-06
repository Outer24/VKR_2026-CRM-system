import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  canEditApplicants,
  canManageApplications,
  canVerifyDocuments,
  canUploadDocuments,
  canConfirmPayments,
} from '../utils/permissions';
import { UploadDocumentModal } from '../components/forms/UploadDocumentModal';
import { ConfirmPaymentModal } from '../components/forms/ConfirmPaymentModal';
import { PersonalDataFieldModal } from '../components/forms/PersonalDataFieldModal';
import {
  PERSONAL_DATA_FIELDS,
  formatPersonalFieldValue,
  getPersonalFieldRawValue,
} from '../constants/personalDataFields';
import { PdfViewerModal } from '../components/ui/PdfViewerModal';
import { DocumentFileLink } from '../components/ui/DocumentFileLink';
import { PAYMENT_STATUS } from '../constants/statuses';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { DocumentVerifyModal } from '../components/forms/DocumentVerifyModal';
import { Modal, ModalActions } from '../components/ui/Modal';
import modalStyles from '../components/ui/Modal.module.css';
import {
  APPLICATION_STATUS_LABELS,
  DOCUMENT_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  DOCUMENT_SUMMARY_LABELS,
  formatDate,
  formatDateTime,
  getApplicationBadgeVariant,
  getDocumentBadgeVariant,
  getPaymentBadgeVariant,
  getDocumentSummaryBadgeVariant,
} from '../utils/statusHelpers';
import tableStyles from '../components/ui/DataTable.module.css';
import styles from './ApplicantCardPage.module.css';

const TABS = [
  { id: 'data', label: 'Данные' },
  { id: 'documents', label: 'Документы' },
  { id: 'applications', label: 'Заявления' },
  { id: 'payments', label: 'Оплаты' },
  { id: 'history', label: 'История' },
];

export function ApplicantCardPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [applicant, setApplicant] = useState(null);
  const [summary, setSummary] = useState(null);
  const [tab, setTab] = useState(searchParams.get('tab') || 'data');
  const [documents, setDocuments] = useState([]);
  const [applications, setApplications] = useState([]);
  const [payments, setPayments] = useState([]);
  const [history, setHistory] = useState([]);
  const [docModal, setDocModal] = useState(null);
  const [appModal, setAppModal] = useState(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [pdfApp, setPdfApp] = useState(null);
  const [paymentModal, setPaymentModal] = useState(null);
  const [fieldModal, setFieldModal] = useState(null);

  const loadApplicant = () => {
    api.getApplicant(id).then(setApplicant);
    api.getApplicantSummary(id).then(setSummary);
  };

  const reloadDocuments = () => {
    api.getDocuments({ applicantId: id }).then(setDocuments);
    loadApplicant();
  };

  const reloadPayments = () => {
    api.getPayments({ applicantId: id }).then(setPayments);
    api.getApplications({ applicantId: id }).then(setApplications);
  };

  useEffect(() => {
    loadApplicant();
  }, [id]);

  useEffect(() => {
    const t = searchParams.get('tab');
    if (t && TABS.some((x) => x.id === t)) setTab(t);
  }, [searchParams]);

  useEffect(() => {
    if (tab === 'data' || tab === 'documents') {
      api.getDocuments({ applicantId: id }).then(setDocuments);
    }
    if (tab === 'applications') api.getApplications({ applicantId: id }).then(setApplications);
    if (tab === 'payments') api.getPayments({ applicantId: id }).then(setPayments);
    if (tab === 'history') {
      api.getApplications({ applicantId: id }).then(async (apps) => {
        if (!apps.length) {
          setHistory([]);
          return;
        }
        const entries = await Promise.all(apps.map((a) => api.getHistory(a.id)));
        const merged = entries
          .flat()
          .sort((a, b) => new Date(b.changedAt) - new Date(a.changedAt));
        setHistory(merged);
      });
    }
  }, [tab, id]);

  const saveDocStatus = async ({ status, comment }) => {
    const updated = await api.updateDocumentStatus(docModal.id, { status, comment });
    setDocuments((prev) =>
      prev.map((d) => (d.id === updated.id ? { ...d, ...updated } : d)),
    );
    loadApplicant();
  };

  const saveAppStatus = async () => {
    await api.updateApplicationStatus(appModal.id, {
      status: appModal.status,
      comment: appModal.comment,
    });
    setAppModal(null);
    api.getApplications({ applicantId: id }).then(setApplications);
  };

  if (!applicant) return <p className={tableStyles.loading}>Загрузка…</p>;

  return (
    <>
      <Link to="/applicants" className={styles.back}>
        ← Назад к списку
      </Link>
      <header className={styles.hero}>
        <section>
          <h1>{applicant.fullName}</h1>
          <p className={styles.contacts}>
            {applicant.phone} · {applicant.email} · создан {formatDate(applicant.createdAt)}
          </p>
        </section>
        <Badge variant={getDocumentSummaryBadgeVariant(applicant.documentSummary)}>
          {DOCUMENT_SUMMARY_LABELS[applicant.documentSummary]}
        </Badge>
        {canEditApplicants(user.role) && (
          <Button variant="secondary" onClick={() => navigate(`/applicants/${id}/edit`)}>
            Редактировать
          </Button>
        )}
      </header>

      <nav className={styles.tabs}>
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={tab === t.id ? styles.tabActive : styles.tab}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {summary && tab === 'data' && (
        <>
          <section className={styles.dataGrid}>
            <article className={styles.panel}>
              <h3>Персональные данные</h3>
              <dl className={styles.dl}>
                {PERSONAL_DATA_FIELDS.map((field) => {
                  const fieldStatus = applicant.fieldStatuses?.[field.key] ?? {
                    status: 'unchecked',
                  };
                  const compareDoc = documents.find((d) => d.type === field.documentType);
                  return (
                    <div key={field.key} className={styles.fieldRow}>
                      <dt>{field.label}</dt>
                      <dd className={styles.fieldValue}>
                        <span>{formatPersonalFieldValue(applicant, field)}</span>
                        <div className={styles.fieldActions}>
                          <Badge variant={getDocumentBadgeVariant(fieldStatus.status)}>
                            {DOCUMENT_STATUS_LABELS[fieldStatus.status]}
                          </Badge>
                          {canVerifyDocuments(user.role) && (
                            <Button
                              variant="ghost"
                              onClick={() =>
                                setFieldModal({
                                  field,
                                  compareDoc,
                                  initialValue: getPersonalFieldRawValue(applicant, field),
                                  initialStatus: fieldStatus.status,
                                  initialComment: fieldStatus.comment || '',
                                })
                              }
                            >
                              Редактировать
                            </Button>
                          )}
                        </div>
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </article>
          </section>
          <section className={styles.summaryRow}>
            <article className={styles.summaryCard}>
              <strong>{summary.applicationsCount}</strong>
              <span>Заявлений</span>
            </article>
            <article className={styles.summaryCard}>
              <strong>{summary.documentsCount}</strong>
              <span>Документов</span>
            </article>
            <article className={styles.summaryCard}>
              <strong>{summary.paymentsCount}</strong>
              <span>Оплат</span>
            </article>
            <article className={styles.summaryCard}>
              <strong>{formatDateTime(summary.lastChange?.at)}</strong>
              <span>{summary.lastChange?.by}</span>
            </article>
          </section>
        </>
      )}

      {tab === 'documents' && (
        <section className={tableStyles.card}>
          <header className={styles.tabHeader}>
            <h3>Документы</h3>
            {canUploadDocuments(user.role) && (
              <Button onClick={() => setUploadOpen(true)}>+ Загрузить документ</Button>
            )}
          </header>
          <table className={tableStyles.table}>
            <thead>
              <tr>
                <th>Тип</th>
                <th>Файл</th>
                <th>Статус</th>
                <th>Дата</th>
                <th>Комментарий</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {documents.map((d) => (
                <tr key={d.id}>
                  <td>{d.type}</td>
                  <td>
                    <DocumentFileLink documentId={d.id} fileName={d.fileName} />
                  </td>
                  <td>
                    <Badge variant={getDocumentBadgeVariant(d.status)}>
                      {DOCUMENT_STATUS_LABELS[d.status]}
                    </Badge>
                  </td>
                  <td>{formatDate(d.uploadedAt)}</td>
                  <td>{d.comment || '—'}</td>
                  <td>
                    {canVerifyDocuments(user.role) && (
                      <Button variant="ghost" onClick={() => setDocModal({ ...d, status: d.status, comment: d.comment || '' })}>
                        Проверить
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {tab === 'applications' && (
        <section className={tableStyles.card}>
          <header className={styles.tabHeader}>
            <h3>Заявления</h3>
            {canManageApplications(user.role) && (
              <Button onClick={() => navigate(`/applicants/${id}/applications/new`)}>
                + Добавить заявление
              </Button>
            )}
          </header>
          <table className={tableStyles.table}>
            <thead>
              <tr>
                <th>№</th>
                <th>Программа</th>
                <th>Форма</th>
                <th>Источник</th>
                <th>Ответственный</th>
                <th>Статус</th>
                <th>Дата</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app.id}>
                  <td>{app.id}</td>
                  <td>{app.programName}</td>
                  <td>{app.studyForm}</td>
                  <td>{app.source}</td>
                  <td>{app.responsibleUserName || '—'}</td>
                  <td>
                    <Badge variant={getApplicationBadgeVariant(app.status)}>
                      {APPLICATION_STATUS_LABELS[app.status]}
                    </Badge>
                  </td>
                  <td>{formatDate(app.createdAt)}</td>
                  <td>
                    <Button variant="ghost" onClick={() => setPdfApp(app)}>
                      Открыть
                    </Button>
                    {canManageApplications(user.role) && (
                      <Button variant="ghost" onClick={() => setAppModal({ ...app, status: app.status, comment: '' })}>
                        Статус
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {tab === 'payments' && (
        <section className={tableStyles.card}>
          <header className={styles.tabHeader}>
            <h3>Оплаты</h3>
          </header>
          <table className={tableStyles.table}>
            <thead>
              <tr>
                <th>Заявление</th>
                <th>Тип</th>
                <th>Сумма</th>
                <th>Дата</th>
                <th>Статус</th>
                <th>Комментарий</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td>{p.applicationLabel}</td>
                  <td>{p.type}</td>
                  <td>{p.amount?.toLocaleString('ru-RU')} ₽</td>
                  <td>{formatDate(p.paymentDate)}</td>
                  <td>
                    <Badge variant={getPaymentBadgeVariant(p.status)}>
                      {PAYMENT_STATUS_LABELS[p.status]}
                    </Badge>
                  </td>
                  <td>{p.comment || '—'}</td>
                  <td>
                    {canConfirmPayments(user.role) &&
                      (p.status === PAYMENT_STATUS.AWAITING || p.status === PAYMENT_STATUS.PARTIAL) && (
                        <Button variant="ghost" onClick={() => setPaymentModal(p)}>
                          Подтвердить
                        </Button>
                      )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {tab === 'history' && (
        <section className={tableStyles.card}>
          <table className={tableStyles.table}>
            <thead>
              <tr>
                <th>Заявление</th>
                <th>Было</th>
                <th>Стало</th>
                <th>Комментарий</th>
                <th>Кто</th>
                <th>Когда</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan={6}>История изменений пуста</td>
                </tr>
              ) : (
              history.map((h) => (
                <tr key={h.id}>
                  <td>№{h.applicationId}</td>
                  <td>{APPLICATION_STATUS_LABELS[h.oldStatus]}</td>
                  <td>{APPLICATION_STATUS_LABELS[h.newStatus]}</td>
                  <td>{h.comment}</td>
                  <td>{h.changedBy}</td>
                  <td>{formatDateTime(h.changedAt)}</td>
                </tr>
              )))}
            </tbody>
          </table>
        </section>
      )}

      {docModal && (
        <DocumentVerifyModal
          document={docModal}
          onClose={() => setDocModal(null)}
          onSave={saveDocStatus}
        />
      )}

      {uploadOpen && (
        <UploadDocumentModal
          applicantId={id}
          onClose={() => setUploadOpen(false)}
          onSuccess={reloadDocuments}
        />
      )}

      {pdfApp && (
        <PdfViewerModal
          applicationId={pdfApp.id}
          title={`Заявление №${pdfApp.id}`}
          onClose={() => setPdfApp(null)}
        />
      )}

      {paymentModal && (
        <ConfirmPaymentModal
          payment={paymentModal}
          applicantName={applicant.fullName}
          onClose={() => setPaymentModal(null)}
          onSuccess={reloadPayments}
        />
      )}

      {fieldModal && (
        <PersonalDataFieldModal
          applicantId={id}
          field={fieldModal.field}
          initialValue={fieldModal.initialValue}
          initialStatus={fieldModal.initialStatus}
          initialComment={fieldModal.initialComment}
          compareDocument={fieldModal.compareDoc}
          onClose={() => setFieldModal(null)}
          onSaved={setApplicant}
        />
      )}

      {appModal && (
        <Modal
          title="Изменить статус заявления"
          onClose={() => setAppModal(null)}
          footer={
            <ModalActions onCancel={() => setAppModal(null)} onSubmit={saveAppStatus} />
          }
        >
          <label className={modalStyles.field}>
            Статус
            <select
              value={appModal.status}
              onChange={(e) => setAppModal({ ...appModal, status: e.target.value })}
            >
              {Object.entries(APPLICATION_STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </label>
          <label className={modalStyles.field}>
            Комментарий
            <textarea
              value={appModal.comment}
              onChange={(e) => setAppModal({ ...appModal, comment: e.target.value })}
            />
          </label>
        </Modal>
      )}
    </>
  );
}
