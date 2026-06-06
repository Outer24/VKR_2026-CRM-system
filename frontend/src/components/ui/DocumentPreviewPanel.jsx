import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { fixFilenameEncoding, isImageFileName, isPdfFileName } from '../../utils/filename';
import { Button } from './Button';
import styles from './DocumentPreviewPanel.module.css';

export function DocumentPreviewPanel({
  documentId,
  fileName,
  compact = false,
  onZoom,
}) {
  const [url, setUrl] = useState(null);
  const [blobType, setBlobType] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const displayName = fixFilenameEncoding(fileName);

  useEffect(() => {
    let objectUrl;
    setLoading(true);
    setError('');
    setUrl(null);

    api
      .getDocumentFile(documentId)
      .then((blob) => {
        setBlobType(blob.type);
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      })
      .catch((err) => setError(err.message || 'Не удалось загрузить файл'))
      .finally(() => setLoading(false));

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [documentId]);

  const isImage = blobType.startsWith('image/') || isImageFileName(displayName);
  const isPdf = blobType === 'application/pdf' || isPdfFileName(displayName);

  return (
    <section className={`${styles.panel} ${compact ? styles.compact : ''}`}>
      <header className={styles.header}>
        <p className={styles.fileName} title={displayName}>
          {displayName}
        </p>
        {onZoom && url && !error && (
          <Button variant="secondary" onClick={onZoom}>
            Увеличить
          </Button>
        )}
      </header>
      <div className={styles.viewer}>
        {loading && <p className={styles.loading}>Загрузка…</p>}
        {error && <p className={styles.error}>{error}</p>}
        {url && !error && isPdf && (
          <iframe title={displayName} src={url} className={styles.frame} />
        )}
        {url && !error && isImage && (
          <img src={url} alt={displayName} className={styles.image} />
        )}
        {url && !error && !isPdf && !isImage && (
          <p className={styles.muted}>
            <a href={url} download={displayName}>
              Скачать файл
            </a>
          </p>
        )}
      </div>
    </section>
  );
}
