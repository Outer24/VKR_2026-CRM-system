import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { PageHeader } from '../components/ui/PageHeader';
import { Badge } from '../components/ui/Badge';
import {
  APPLICATION_STATUS_LABELS,
  getApplicationBadgeVariant,
} from '../utils/statusHelpers';
import styles from './DashboardPage.module.css';
import tableStyles from '../components/ui/DataTable.module.css';

export function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDashboard().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className={tableStyles.loading}>Загрузка…</p>;
  if (!data) return null;

  const statusCards = [
    { key: 'new', label: 'Новые' },
    { key: 'on_review', label: 'На проверке' },
    { key: 'needs_clarification', label: 'Требует уточнения' },
    { key: 'needs_payment', label: 'Требует оплаты' },
  ];

  return (
    <>
      <PageHeader title="Домой" subtitle="Обзор системы приёмной комиссии" />
      <section className={styles.grid}>
        {statusCards.map(({ key, label }) => (
          <article key={key} className={styles.card}>
            <span className={styles.cardValue}>{data.applicationsByStatus[key] ?? 0}</span>
            <span className={styles.cardLabel}>{label}</span>
          </article>
        ))}
        <article className={styles.card}>
          <span className={styles.cardValue}>{data.documentsPending}</span>
          <span className={styles.cardLabel}>Документов на проверке</span>
        </article>
        <article className={styles.card}>
          <span className={styles.cardValue}>{data.paymentsAwaiting}</span>
          <span className={styles.cardLabel}>Ожидают оплаты</span>
        </article>
      </section>
      <section className={tableStyles.card}>
        <h2 className={styles.sectionTitle}>Последние заявления</h2>
        <table className={tableStyles.table}>
          <thead>
            <tr>
              <th>Абитуриент</th>
              <th>Программа</th>
              <th>Статус</th>
              <th>Дата</th>
            </tr>
          </thead>
          <tbody>
            {data.recentApplications.map((app) => (
              <tr key={app.id}>
                <td>
                  <Link to={`/applicants/${app.applicantId}`}>{app.applicantName}</Link>
                </td>
                <td>{app.programName}</td>
                <td>
                  <Badge variant={getApplicationBadgeVariant(app.status)}>
                    {APPLICATION_STATUS_LABELS[app.status]}
                  </Badge>
                </td>
                <td>{app.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
