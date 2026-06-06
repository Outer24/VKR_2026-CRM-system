import { useRef, useState } from 'react';
import { DOCUMENT_TYPES, getDocumentTypeName } from '../../constants/documentTypes';
import { validateUploadFile } from '../../utils/fileValidation';
import { LocalFilePreview } from '../ui/LocalFilePreview';
import { Button } from '../ui/Button';
import styles from './StepDocumentsSection.module.css';

let nextLocalId = 1;

export function StepDocumentsSection({ stepId, allowedTypeIds, documents, onChange }) {
  const [documentTypeId, setDocumentTypeId] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const allowedTypes = DOCUMENT_TYPES.filter((t) => allowedTypeIds.includes(t.id));

  const handleAdd = () => {
    if (!documentTypeId) {
      setError('Выберите тип документа');
      return;
    }
    const fileError = validateUploadFile(file);
    if (fileError) {
      setError(fileError);
      return;
    }
    onChange([
      ...documents,
      {
        localId: `step-${stepId}-${nextLocalId++}`,
        stepId,
        documentTypeId: Number(documentTypeId),
        file,
        fileName: file.name,
      },
    ]);
    setDocumentTypeId('');
    setFile(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemove = (localId) => {
    onChange(documents.filter((d) => d.localId !== localId));
  };

  const handleRemoveSelected = () => {
    setFile(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const stepDocuments = documents.filter((d) => d.stepId === stepId);

  return (
    <section className={styles.section}>
      <h4 className={styles.title}>Подтверждающие документы</h4>
      <p className={styles.hint}>PDF, JPG или PNG, до 10 МБ. Можно добавить несколько файлов.</p>

      {stepDocuments.length > 0 && (
        <ul className={styles.list}>
          {stepDocuments.map((doc) => (
            <li key={doc.localId} className={styles.listItem}>
              <span>
                <strong>{getDocumentTypeName(doc.documentTypeId)}</strong>
                <span className={styles.fileName}>{doc.fileName}</span>
              </span>
              <Button variant="secondary" type="button" onClick={() => handleRemove(doc.localId)}>
                Удалить
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className={styles.addRow}>
        <label className={styles.field}>
          Тип документа
          <select
            value={documentTypeId}
            onChange={(e) => {
              setDocumentTypeId(e.target.value);
              setError('');
            }}
          >
            <option value="">Выберите тип</option>
            {allowedTypes.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <label className={styles.field}>
          Файл
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) => {
              setFile(e.target.files?.[0] || null);
              setError('');
            }}
          />
        </label>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      {file && <LocalFilePreview file={file} onRemove={handleRemoveSelected} />}

      <Button type="button" variant="secondary" className={styles.addBtn} onClick={handleAdd} disabled={!file}>
        Добавить документ
      </Button>
    </section>
  );
}
