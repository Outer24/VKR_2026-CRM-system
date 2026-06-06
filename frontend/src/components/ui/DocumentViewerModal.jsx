import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { fixFilenameEncoding, isImageFileName, isPdfFileName } from '../../utils/filename';
import { Modal } from './Modal';
import styles from './PdfViewerModal.module.css';

export function DocumentViewerModal({ documentId, fileName, onClose }) {
  const [url, setUrl] = useState(null);
  const [blobType, setBlobType] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const displayName = fixFilenameEncoding(fileName);

  useEffect(() => {
    let objectUrl;
    api
      .getDocumentFile(documentId)
      .then((blob) => {
        setBlobType(blob.type);
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch((err) => setError(err.message || 'Не удалось открыть файл'))
      .finally(() => setLoading(false));

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [documentId]);

  const isImage =
    blobType.startsWith('image/') || isImageFileName(displayName);
  const isPdf =
    blobType === 'application/pdf' || isPdfFileName(displayName);

  return (
    <Modal title={displayName || 'Документ'} onClose={onClose} fullscreen layer="top">
      <section className={styles.viewer}>
        {loading && <p>Загрузка файла…</p>}
        {error && <p className={styles.error}>{error}</p>}
        {url && !error && isPdf && (
          <iframe title={displayName} src={url} className={styles.frame} />
        )}
        {url && !error && isImage && (
          <img src={url} alt={displayName} className={styles.image} />
        )}
        {url && !error && !isPdf && !isImage && (
          <p>
            <a href={url} download={displayName}>
              Скачать файл
            </a>
          </p>
        )}
      </section>
    </Modal>
  );
}
