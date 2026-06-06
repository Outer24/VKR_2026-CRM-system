import { useState } from 'react';
import { DOCUMENT_STATUS_LABELS } from '../../constants/statuses';
import { DocumentPreviewPanel } from '../ui/DocumentPreviewPanel';
import { DocumentViewerModal } from '../ui/DocumentViewerModal';
import { Modal, ModalActions } from '../ui/Modal';
import modalStyles from '../ui/Modal.module.css';
import styles from './DocumentVerifyModal.module.css';

export function DocumentVerifyModal({ document, onClose, onSave }) {
  const [status, setStatus] = useState(document.status);
  const [comment, setComment] = useState(document.comment || '');
  const [zoomOpen, setZoomOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const title = document.type
    ? `Проверка: ${document.type}`
    : 'Проверка документа';

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({ status, comment });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Modal
        title={title}
        onClose={onClose}
        wide
        extraWide
        footer={
          <ModalActions
            onCancel={onClose}
            onSubmit={handleSave}
            submitLabel={saving ? 'Сохранение…' : 'Сохранить'}
            loading={saving}
          />
        }
      >
        <div className={styles.layout}>
          <section className={styles.form}>
            {document.applicantId && (
              <p className={styles.docMeta}>Абитуриент ID {document.applicantId}</p>
            )}
            <label className={modalStyles.field}>
              Статус
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {Object.entries(DOCUMENT_STATUS_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <label className={modalStyles.field}>
              Комментарий
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Замечания по документу…"
              />
            </label>
          </section>

          <DocumentPreviewPanel
            documentId={document.id}
            fileName={document.fileName}
            onZoom={() => setZoomOpen(true)}
          />
        </div>
      </Modal>

      {zoomOpen && (
        <DocumentViewerModal
          documentId={document.id}
          fileName={document.fileName}
          onClose={() => setZoomOpen(false)}
        />
      )}
    </>
  );
}
