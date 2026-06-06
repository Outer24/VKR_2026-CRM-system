import { useEffect, useState } from 'react';
import { isImageFileName, isPdfFileName } from '../../utils/filename';
import { Button } from './Button';
import styles from './LocalFilePreview.module.css';

export function LocalFilePreview({ file, onRemove }) {
  const [url, setUrl] = useState(null);

  useEffect(() => {
    if (!file) {
      setUrl(null);
      return undefined;
    }
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  if (!file || !url) return null;

  const name = file.name;
  const isImage = file.type.startsWith('image/') || isImageFileName(name);
  const isPdf = file.type === 'application/pdf' || isPdfFileName(name);

  return (
    <section className={styles.preview}>
      <header className={styles.header}>
        <p className={styles.fileName} title={name}>
          {name}
        </p>
        {onRemove && (
          <Button variant="secondary" type="button" onClick={onRemove}>
            Удалить файл
          </Button>
        )}
      </header>
      <div className={styles.viewer}>
        {isPdf && (
          <iframe title={name} src={url} className={styles.frame} />
        )}
        {isImage && (
          <img src={url} alt={name} className={styles.image} />
        )}
        {!isPdf && !isImage && (
          <p className={styles.muted}>Предпросмотр недоступен для этого формата</p>
        )}
      </div>
    </section>
  );
}
