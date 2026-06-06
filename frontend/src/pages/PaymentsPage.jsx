import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { canConfirmPayments } from '../utils/permissions';
import { PageHeader } from '../components/ui/PageHeader';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ConfirmPaymentModal } from '../components/forms/ConfirmPaymentModal';
import { PAYMENT_STATUS } from '../constants/statuses';
import {
  PAYMENT_STATUS_LABELS,
  formatDate,
  getPaymentBadgeVariant,
} from '../utils/statusHelpers';
import tableStyles from '../components/ui/DataTable.module.css';

export function PaymentsPage() {
  const { user } = useAuth();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paymentModal, setPaymentModal] = useState(null);

  const load = () => {
    setLoading(true);
    api.getPayments().then(setList).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const totalConfirmed = list
    .filter((p) => p.status === PAYMENT_STATUS.CONFIRMED)
    .reduce((s, p) => s + (p.paidAmount ?? p.amount ?? 0), 0);

  return (
    <>
      <PageHeader title="Оплаты" subtitle="Учёт и подтверждение платежей" />
      <section className={tableStyles.card}>
        {loading ? (
          <p className={tableStyles.loading}>Загрузка…</p>
        ) : (
          <>
            <table className={tableStyles.table}>
              <thead>
                <tr>
                  <th>Абитуриент</th>
                  <th>Заявление</th>
                  <th>Тип</th>
                  <th>Сумма</th>
                  <th>Оплачено</th>
                  <th>Дата</th>
                  <th>Статус</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <Link to={`/applicants/${p.applicantId}`}>Карточка</Link>
                    </td>
                    <td>{p.applicationLabel}</td>
                    <td>{p.type}</td>
                    <td>{p.amount?.toLocaleString('ru-RU')} ₽</td>
                    <td>{(p.paidAmount ?? 0).toLocaleString('ru-RU')} ₽</td>
                    <td>{formatDate(p.paymentDate)}</td>
                    <td>
                      <Badge variant={getPaymentBadgeVariant(p.status)}>
                        {PAYMENT_STATUS_LABELS[p.status]}
                      </Badge>
                    </td>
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
            <p style={{ padding: '16px', fontWeight: 600 }}>
              Итого подтверждено: {totalConfirmed.toLocaleString('ru-RU')} ₽
            </p>
          </>
        )}
      </section>

      {paymentModal && (
        <ConfirmPaymentModal
          payment={paymentModal}
          onClose={() => setPaymentModal(null)}
          onSuccess={load}
        />
      )}
    </>
  );
}
