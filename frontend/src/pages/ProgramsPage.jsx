import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { PageHeader } from '../components/ui/PageHeader';
import { Badge } from '../components/ui/Badge';
import { APPLICATION_STATUS, APPLICATION_STATUS_LABELS } from '../constants/statuses';
import { ROLE_LABELS } from '../constants/roles';
import { getApplicationBadgeVariant } from '../utils/statusHelpers';
import tableStyles from '../components/ui/DataTable.module.css';
import styles from './ProgramsPage.module.css';

const TABS = [
  { id: 'programs', label: 'Образовательные программы' },
  { id: 'documentTypes', label: 'Типы документов' },
  { id: 'applicationStatuses', label: 'Статусы заявлений' },
  { id: 'roles', label: 'Роли пользователей' },
];

const APPLICATION_STATUSES = Object.values(APPLICATION_STATUS).map((code) => ({
  code,
  label: APPLICATION_STATUS_LABELS[code],
}));

export function ProgramsPage() {
  const [tab, setTab] = useState('programs');
  const [programs, setPrograms] = useState([]);
  const [documentTypes, setDocumentTypes] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([api.getPrograms(), api.getDocumentTypes(), api.getRoles()])
      .then(([p, dt, r]) => {
        setPrograms(p);
        setDocumentTypes(dt);
        setRoles(r);
      })
      .finally(() => setLoading(false));
  }, []);

  const activeTab = TABS.find((t) => t.id === tab);

  return (
    <>
      <PageHeader title="Справочники" subtitle="Справочная информация системы" />

      <nav className={styles.tabs} aria-label="Разделы справочников">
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

      <section className={tableStyles.card}>
        <h2 className={styles.sectionTitle}>{activeTab?.label}</h2>

        {loading ? (
          <p className={tableStyles.loading}>Загрузка…</p>
        ) : (
          <>
            {tab === 'programs' && (
              <table className={tableStyles.table}>
                <thead>
                  <tr>
                    <th>Код</th>
                    <th>Название</th>
                    <th>Форма</th>
                    <th>Стоимость</th>
                    <th>Статус</th>
                  </tr>
                </thead>
                <tbody>
                  {programs.map((p) => (
                    <tr key={p.id}>
                      <td>{p.code}</td>
                      <td>{p.name}</td>
                      <td>{p.studyForm}</td>
                      <td>{p.price ? `${p.price.toLocaleString('ru-RU')} ₽` : 'Бюджет'}</td>
                      <td>
                        <Badge variant={p.isActive ? 'success' : 'neutral'}>
                          {p.isActive ? 'Активна' : 'Неактивна'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {tab === 'documentTypes' && (
              <table className={tableStyles.table}>
                <thead>
                  <tr>
                    <th>Название</th>
                    <th>Описание</th>
                  </tr>
                </thead>
                <tbody>
                  {documentTypes.map((t) => (
                    <tr key={t.id}>
                      <td>{t.name}</td>
                      <td>{t.description || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {tab === 'applicationStatuses' && (
              <table className={tableStyles.table}>
                <thead>
                  <tr>
                    <th>Название</th>
                    <th>Отображение</th>
                  </tr>
                </thead>
                <tbody>
                  {APPLICATION_STATUSES.map((s) => (
                    <tr key={s.code}>
                      <td>{s.label}</td>
                      <td>
                        <Badge variant={getApplicationBadgeVariant(s.code)}>{s.label}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {tab === 'roles' && (
              <table className={tableStyles.table}>
                <thead>
                  <tr>
                    <th>Название</th>
                    <th>Описание</th>
                  </tr>
                </thead>
                <tbody>
                  {roles.map((r) => (
                    <tr key={r.id}>
                      <td>{ROLE_LABELS[r.name] || r.description}</td>
                      <td>{r.description || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </section>
    </>
  );
}
