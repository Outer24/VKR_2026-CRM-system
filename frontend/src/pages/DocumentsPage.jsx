import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { canVerifyDocuments } from '../utils/permissions';
import { PageHeader } from '../components/ui/PageHeader';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { DocumentVerifyModal } from '../components/forms/DocumentVerifyModal';
import { DOCUMENT_STATUS_LABELS } from '../constants/statuses';
import { formatDate, getDocumentBadgeVariant } from '../utils/statusHelpers';
import { DocumentFileLink } from '../components/ui/DocumentFileLink';
import tableStyles from '../components/ui/DataTable.module.css';

export function DocumentsPage() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [modal, setModal] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.getDocuments().then(setList).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const save = async ({ status, comment }) => {
    const updated = await api.updateDocumentStatus(modal.id, { status, comment });
    setList((prev) => prev.map((d) => (d.id === updated.id ? { ...d, ...updated } : d)));
    setModal(null);
  };

  return (
    <>
      <PageHeader title="Документы" subtitle="Очередь проверки документов" />
      <section className={tableStyles.card}>
        {loading ? (
          <p className={tableStyles.loading}>Загрузка…</p>
        ) : (
          <table className={tableStyles.table}>
            <thead>
              <tr>
                <th>Абитуриент</th>
                <th>Тип</th>
                <th>Файл</th>
                <th>Статус</th>
                <th>Дата</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.map((d) => (
                <tr key={d.id}>
                  <td>
                    <Link to={`/applicants/${d.applicantId}`}>ID {d.applicantId}</Link>
                  </td>
                  <td>{d.type}</td>
                  <td>
                    <DocumentFileLink documentId={d.id} fileName={d.fileName} />
                  </td>
                  <td>
                    <Badge variant={getDocumentBadgeVariant(d.status)}>{DOCUMENT_STATUS_LABELS[d.status]}</Badge>
                  </td>
                  <td>{formatDate(d.uploadedAt)}</td>
                  <td>
                    {canVerifyDocuments(user.role) && (
                      <Button variant="ghost" onClick={() => setModal({ ...d, comment: d.comment || '' })}>
                        Проверить
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      {modal && (
        <DocumentVerifyModal
          document={modal}
          onClose={() => setModal(null)}
          onSave={save}
        />
      )}
    </>
  );
}
