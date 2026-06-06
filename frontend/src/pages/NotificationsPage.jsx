import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { PageHeader } from '../components/ui/PageHeader';
import { Badge } from '../components/ui/Badge';
import { formatDateTime } from '../utils/statusHelpers';
import tableStyles from '../components/ui/DataTable.module.css';

const TYPE_LABELS = {
  application_created: 'Заявление создано',
  application_status_changed: 'Статус заявления',
  missing_documents: 'Недостающие документы',
  document_status_changed: 'Статус документа',
  payment_confirmed: 'Оплата подтверждена',
};

function getStatusVariant(status) {
  if (status === 'sent') return 'success';
  if (status === 'failed') return 'danger';
  return 'neutral';
}

export function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getNotifications()
      .then(setItems)
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHeader
        title="Уведомления"
        subtitle="Журнал email-уведомлений абитуриентам"
      />

      <section className={tableStyles.card}>
        {loading ? (
          <p className={tableStyles.loading}>Загрузка…</p>
        ) : (
          <table className={tableStyles.table}>
            <thead>
              <tr>
                <th>№</th>
                <th>Абитуриент</th>
                <th>Заявление</th>
                <th>Тип</th>
                <th>Email</th>
                <th>Тема</th>
                <th>Статус</th>
                <th>Отправлено</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={8}>Уведомлений пока нет</td>
                </tr>
              ) : (
                items.map((n) => (
                  <tr key={n.id}>
                    <td>{n.id}</td>
                    <td>{n.applicantName}</td>
                    <td>№{n.applicationId}</td>
                    <td>{TYPE_LABELS[n.type] || n.type}</td>
                    <td>{n.email}</td>
                    <td>{n.subject}</td>
                    <td>
                      <Badge variant={getStatusVariant(n.status)}>
                        {n.status === 'sent' ? 'Отправлено' : 'Ошибка'}
                      </Badge>
                    </td>
                    <td>{n.sentAt ? formatDateTime(n.sentAt) : '—'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </section>

      {!loading && items.length > 0 && (
        <p style={{ marginTop: '1rem', color: '#64748b', fontSize: '0.875rem' }}>
          Показаны последние {items.length} записей. При отключённом SMTP статус «Ошибка» —
          письмо сохранено в журнале, но не доставлено.
        </p>
      )}
    </>
  );
}
