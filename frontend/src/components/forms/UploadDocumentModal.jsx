import { useRef, useState } from 'react';
import { api } from '../../api/client';
import { DOCUMENT_TYPES } from '../../constants/documentTypes';
import { validateUploadFile } from '../../utils/fileValidation';
import { Modal, ModalActions } from '../ui/Modal';
import { LocalFilePreview } from '../ui/LocalFilePreview';
import modalStyles from '../ui/Modal.module.css';

export function UploadDocumentModal({ applicantId, onClose, onSuccess }) {
  const [documentTypeId, setDocumentTypeId] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleRemoveFile = () => {
    setFile(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async () => {
    if (!documentTypeId) {
      setError('Выберите тип документа');
      return;
    }
    const fileError = validateUploadFile(file);
    if (fileError) {
      setError(fileError);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('applicantId', applicantId);
      formData.append('documentTypeId', documentTypeId);
      formData.append('file', file);
      await api.uploadDocument(formData);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || 'Ошибка загрузки');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Загрузить документ"
      wide={Boolean(file)}
      onClose={onClose}
      footer={
        <ModalActions
          onCancel={onClose}
          onSubmit={handleSubmit}
          submitLabel={loading ? 'Загрузка…' : 'Загрузить'}
          loading={loading}
        />
      }
    >
      {error && <p className={modalStyles.submitError}>{error}</p>}
      <label className={modalStyles.field}>
        Тип документа
        <select value={documentTypeId} onChange={(e) => setDocumentTypeId(e.target.value)}>
          <option value="">Выберите тип</option>
          {DOCUMENT_TYPES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </label>
      <label className={modalStyles.field}>
        Файл (PDF, JPG, PNG, до 10 МБ)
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
      <LocalFilePreview file={file} onRemove={handleRemoveFile} />
    </Modal>
  );
}
