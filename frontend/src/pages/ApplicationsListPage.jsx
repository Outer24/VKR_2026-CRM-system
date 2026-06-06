import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { canManageApplications } from '../utils/permissions';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import {
  APPLICATION_STATUS_LABELS,
  getApplicationBadgeVariant,
  formatDate,
} from '../utils/statusHelpers';
import { PdfViewerModal } from '../components/ui/PdfViewerModal';
import tableStyles from '../components/ui/DataTable.module.css';
import styles from './ListPages.module.css';

export function ApplicationsListPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [pdfApp, setPdfApp] = useState(null);

  useEffect(() => {
    setLoading(true);
    api
      .getApplications(statusFilter ? { status: statusFilter } : {})
      .then(setList)
      .finally(() => setLoading(false));
  }, [statusFilter]);

  return (
    <>
      <PageHeader
        title="Заявления"
        subtitle="Все заявления системы"
        actionLabel={canManageApplications(user.role) ? '+ Новое заявление' : undefined}
        onAction={() => navigate('/applications/new')}
      />
      <section className={styles.filters}>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">Все статусы</option>
          {Object.entries(APPLICATION_STATUS_LABELS).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </section>
      <section className={tableStyles.card}>
        {loading ? (
          <p className={tableStyles.loading}>Загрузка…</p>
        ) : (
          <table className={tableStyles.table}>
            <thead>
              <tr>
                <th>№</th>
                <th>Абитуриент</th>
                <th>Программа</th>
                <th>Форма</th>
                <th>Статус</th>
                <th>Дата</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {list.map((app) => (
                <tr key={app.id}>
                  <td>{app.id}</td>
                  <td>
                    <Link to={`/applicants/${app.applicantId}`}>{app.applicantName}</Link>
                  </td>
                  <td>{app.programName}</td>
                  <td>{app.studyForm}</td>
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      {pdfApp && (
        <PdfViewerModal
          applicationId={pdfApp.id}
          title={`Заявление №${pdfApp.id} — ${pdfApp.applicantName}`}
          onClose={() => setPdfApp(null)}
        />
      )}
    </>
  );
}
