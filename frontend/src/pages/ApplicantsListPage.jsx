import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { canEditApplicants } from '../utils/permissions';
import { PageHeader } from '../components/ui/PageHeader';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import {
  DOCUMENT_SUMMARY_LABELS,
  formatDate,
  getDocumentSummaryBadgeVariant,
  maskPhone,
} from '../utils/statusHelpers';
import tableStyles from '../components/ui/DataTable.module.css';
import styles from './ApplicantsListPage.module.css';

export function ApplicantsListPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .getApplicants(search ? { search } : {})
      .then(setList)
      .catch((err) => {
        setList([]);
        setError(err.message || 'Не удалось загрузить абитуриентов');
      })
      .finally(() => setLoading(false));
  }, [search]);

  return (
    <>
      <PageHeader
        title="Абитуриенты"
        actionLabel={canEditApplicants(user.role) ? '+ Добавить абитуриента' : undefined}
        onAction={() => navigate('/applicants/new')}
      >
        <input
          type="search"
          placeholder="Поиск по ФИО, телефону, email"
          className={styles.search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </PageHeader>
      <section className={tableStyles.card}>
        {loading ? (
          <p className={tableStyles.loading}>Загрузка…</p>
        ) : error ? (
          <p className={tableStyles.error}>{error}</p>
        ) : (
          <table className={tableStyles.table}>
            <thead>
              <tr>
                <th>ФИО</th>
                <th>Телефон</th>
                <th>Email</th>
                <th>Заявлений</th>
                <th>Статус документов</th>
                <th>Дата создания</th>
              </tr>
            </thead>
            <tbody>
              {list.length === 0 && (
                <tr>
                  <td colSpan={6}>Абитуриенты не найдены</td>
                </tr>
              )}
              {list.map((a) => (
                <tr key={a.id}>
                  <td>
                    <Link to={`/applicants/${a.id}`} className={styles.nameLink}>
                      {a.fullName}
                    </Link>
                  </td>
                  <td>{maskPhone(a.phone)}</td>
                  <td>{a.email}</td>
                  <td>{a.applicationsCount}</td>
                  <td>
                    <Badge variant={getDocumentSummaryBadgeVariant(a.documentSummary)}>
                      {DOCUMENT_SUMMARY_LABELS[a.documentSummary]}
                    </Badge>
                  </td>
                  <td>{formatDate(a.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
