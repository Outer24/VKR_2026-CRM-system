import { Link } from 'react-router-dom';
import { DOCUMENT_STATUS_LABELS } from '../../constants/statuses';
import { Badge } from '../ui/Badge';
import styles from './RequiredDocumentsChecklist.module.css';

export function RequiredDocumentsChecklist({ check, loading, applicantId }) {
  if (!check && !loading) return null;

  if (loading) {
    return <p className={styles.loading}>Проверка документов…</p>;
  }

  if (!check?.items?.length) {
    return (
      <p className={styles.empty}>
        Для выбранного направления не задан список обязательных документов.
      </p>
    );
  }

  return (
    <section className={styles.panel}>
      <header className={styles.header}>
        <h3>Обязательные документы направления</h3>
        <p>
          {check.programCode} — {check.programName}
        </p>
      </header>

      {!check.allUploaded && (
        <p className={styles.warning}>
          Не все обязательные документы загружены. При сохранении заявления абитуриенту будет
          отправлено уведомление со списком недостающих документов, статус — «Требует уточнения».
        </p>
      )}

      {check.allUploaded && (
        <p className={styles.success}>Все обязательные документы уже загружены у абитуриента.</p>
      )}

      <ul className={styles.list}>
        {check.items.map((item) => (
          <li key={item.documentTypeId} className={styles.item}>
            <span className={styles.docName}>{item.documentTypeName}</span>
            {item.uploaded ? (
              <span className={styles.statusGroup}>
                <Badge variant="success">Загружен</Badge>
                {item.documentStatus && (
                  <span className={styles.docMeta}>
                    {DOCUMENT_STATUS_LABELS[item.documentStatus] ?? item.documentStatus}
                    {item.fileName ? ` · ${item.fileName}` : ''}
                  </span>
                )}
              </span>
            ) : (
              <Badge variant="warning">Не загружен</Badge>
            )}
          </li>
        ))}
      </ul>

      {applicantId && !check.allUploaded && (
        <p className={styles.hint}>
          <Link to={`/applicants/${applicantId}?tab=documents`}>
            Перейти к загрузке документов абитуриента
          </Link>
        </p>
      )}
    </section>
  );
}
