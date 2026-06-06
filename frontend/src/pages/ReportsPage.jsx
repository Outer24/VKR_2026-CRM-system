import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import {
  APPLICATION_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  getApplicationBadgeVariant,
  getPaymentBadgeVariant,
} from '../utils/statusHelpers';
import { buildReportParams, getTodayDate, getYearStartDate } from '../utils/reportFilters';
import { downloadCsv } from '../utils/csvExport';
import tableStyles from '../components/ui/DataTable.module.css';
import styles from './ReportsPage.module.css';

export function ReportsPage() {
  const [tab, setTab] = useState('applications');
  const [from, setFrom] = useState(getYearStartDate);
  const [to, setTo] = useState(getTodayDate);
  const [statusFilter, setStatusFilter] = useState('');
  const [applications, setApplications] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(() => {
    const params = buildReportParams({ from, to, status: statusFilter });
    setLoading(true);
    const req =
      tab === 'applications'
        ? api.getReportsApplications(params).then(setApplications)
        : api.getReportsPayments(params).then(setPayments);
    req.finally(() => setLoading(false));
  }, [tab, from, to, statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const handleTabChange = (nextTab) => {
    setTab(nextTab);
    setStatusFilter('');
  };

  const handleResetDates = () => {
    setFrom('');
    setTo('');
  };

  const handleResetFilters = () => {
    setFrom(getYearStartDate());
    setTo(getTodayDate());
    setStatusFilter('');
  };

  const statusLabels = tab === 'applications' ? APPLICATION_STATUS_LABELS : PAYMENT_STATUS_LABELS;

  const handleExport = () => {
    if (tab === 'applications') {
      downloadCsv(
        'otchet-zayavleniya.csv',
        applications.map((r) => ({
          ID: r.id,
          Абитуриент: r.applicantName,
          Программа: r.programName,
          Статус: APPLICATION_STATUS_LABELS[r.status],
          Дата: r.createdAt,
        })),
      );
    } else {
      downloadCsv(
        'otchet-oplaty.csv',
        payments.map((r) => ({
          ID: r.id,
          Заявление: r.applicationLabel,
          Сумма: r.amount,
          Оплачено: r.paidAmount,
          Статус: PAYMENT_STATUS_LABELS[r.status],
          Дата: r.paymentDate,
        })),
      );
    }
  };

  return (
    <>
      <PageHeader title="Отчётность" subtitle="Отчёты по заявлениям и оплатам">
        <Button variant="secondary" onClick={handleExport}>
          Экспорт CSV
        </Button>
      </PageHeader>

      <section className={styles.filters}>
        <nav className={styles.tabs}>
          <button
            type="button"
            className={tab === 'applications' ? styles.tabActive : styles.tab}
            onClick={() => handleTabChange('applications')}
          >
            По заявлениям
          </button>
          <button
            type="button"
            className={tab === 'payments' ? styles.tabActive : styles.tab}
            onClick={() => handleTabChange('payments')}
          >
            По оплатам
          </button>
        </nav>

        <label>
          Статус
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Все статусы</option>
            {Object.entries(statusLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>

        <label>
          С
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label>
          По
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </label>

        <Button onClick={load}>Применить</Button>
        <Button variant="secondary" onClick={handleResetDates}>
          Без дат
        </Button>
        <Button variant="secondary" onClick={handleResetFilters}>
          Сбросить
        </Button>

        <p className={styles.hint}>
          {!from && !to
            ? 'Период не задан — отображаются все записи по выбранным фильтрам.'
            : `Период: ${from || '…'} — ${to || '…'}`}
        </p>
      </section>

      <section className={tableStyles.card}>
        {loading ? (
          <p className={tableStyles.loading}>Загрузка…</p>
        ) : tab === 'applications' ? (
          <table className={tableStyles.table}>
            <thead>
              <tr>
                <th>№</th>
                <th>Абитуриент</th>
                <th>Программа</th>
                <th>Статус</th>
                <th>Дата</th>
              </tr>
            </thead>
            <tbody>
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={5}>Нет данных за выбранный период</td>
                </tr>
              ) : (
                applications.map((r) => (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td>{r.applicantName}</td>
                    <td>{r.programName}</td>
                    <td>
                      <Badge variant={getApplicationBadgeVariant(r.status)}>
                        {APPLICATION_STATUS_LABELS[r.status]}
                      </Badge>
                    </td>
                    <td>{r.createdAt}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        ) : (
          <table className={tableStyles.table}>
            <thead>
              <tr>
                <th>№</th>
                <th>Заявление</th>
                <th>Сумма</th>
                <th>Оплачено</th>
                <th>Статус</th>
                <th>Дата</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={6}>Нет данных за выбранный период</td>
                </tr>
              ) : (
                payments.map((r) => (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td>{r.applicationLabel}</td>
                    <td>{r.amount?.toLocaleString('ru-RU')} ₽</td>
                    <td>{(r.paidAmount ?? 0).toLocaleString('ru-RU')} ₽</td>
                    <td>
                      <Badge variant={getPaymentBadgeVariant(r.status)}>
                        {PAYMENT_STATUS_LABELS[r.status]}
                      </Badge>
                    </td>
                    <td>{r.paymentDate}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
