import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { DOCUMENT_STATUS_LABELS } from '../../constants/statuses';
import { Modal, ModalActions } from '../ui/Modal';
import modalStyles from '../ui/Modal.module.css';
import styles from './PersonalDataFieldModal.module.css';

export function PersonalDataFieldModal({
  applicantId,
  field,
  initialValue,
  initialStatus,
  initialComment,
  compareDocument,
  onClose,
  onSaved,
}) {
  const [value, setValue] = useState(initialValue);
  const [status, setStatus] = useState(initialStatus);
  const [comment, setComment] = useState(initialComment || '');
  const [previewUrl, setPreviewUrl] = useState(null);
  const [previewError, setPreviewError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!compareDocument?.id) return undefined;
    let objectUrl;
    api
      .getDocumentFile(compareDocument.id)
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setPreviewUrl(objectUrl);
      })
      .catch((err) => setPreviewError(err.message || 'Не удалось загрузить документ'));

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [compareDocument?.id]);

  const save = async () => {
    setSaving(true);
    try {
      const updated = await api.updateFieldVerification(applicantId, {
        fieldKey: field.key,
        value,
        status,
        comment,
      });
      onSaved(updated);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const isImage = /\.(jpe?g|png)$/i.test(compareDocument?.fileName || '');
  const isPdf = /\.pdf$/i.test(compareDocument?.fileName || '');

  return (
    <Modal
      title={`Проверка: ${field.label}`}
      onClose={onClose}
      wide
      footer={
        <ModalActions
          onCancel={onClose}
          onSubmit={save}
          submitLabel={saving ? 'Сохранение…' : 'Сохранить'}
          loading={saving}
        />
      }
    >
      <div className={styles.layout}>
        <section className={styles.form}>
          <label className={modalStyles.field}>
            Значение в системе
            {field.inputType === 'gender' ? (
              <select value={value} onChange={(e) => setValue(e.target.value)}>
                <option value="male">Мужской</option>
                <option value="female">Женский</option>
              </select>
            ) : (
              <input
                type={field.inputType === 'date' ? 'date' : field.inputType === 'number' ? 'number' : 'text'}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            )}
          </label>
          <label className={modalStyles.field}>
            Статус подтверждения
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              {Object.entries(DOCUMENT_STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label className={modalStyles.field}>
            Комментарий
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} />
          </label>
        </section>

        <section className={styles.preview}>
          <h4>Документ для сравнения</h4>
          {!compareDocument && (
            <p className={styles.muted}>Документ «{field.documentType}» не загружен</p>
          )}
          {compareDocument && previewError && (
            <p className={styles.error}>{previewError}</p>
          )}
          {compareDocument && previewUrl && isPdf && (
            <iframe title={compareDocument.fileName} src={previewUrl} className={styles.frame} />
          )}
          {compareDocument && previewUrl && isImage && (
            <img src={previewUrl} alt={compareDocument.fileName} className={styles.image} />
          )}
          {compareDocument && previewUrl && !isPdf && !isImage && (
            <a href={previewUrl} download={compareDocument.fileName}>
              Скачать {compareDocument.fileName}
            </a>
          )}
        </section>
      </div>
    </Modal>
  );
}