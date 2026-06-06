import { useState, useEffect } from 'react';
import { api } from '../../api/client';
import { validateUploadFile } from '../../utils/fileValidation';
import { Modal, ModalActions } from '../ui/Modal';
import modalStyles from '../ui/Modal.module.css';

export function ConfirmPaymentModal({ payment, onClose, onSuccess, applicantName }) {
  const [paidAmount, setPaidAmount] = useState(String(payment.amount || ''));
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().slice(0, 10));
  const [comment, setComment] = useState('');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [applicant, setApplicant] = useState(null);

  useEffect(() => {
    if (!payment?.applicantId || applicantName) return;
    api.getApplicant(payment.applicantId).then(setApplicant).catch(() => setApplicant(null));
  }, [payment, applicantName]);

  const handleSubmit = async () => {
    const amount = Number(paidAmount);
    if (!amount || amount <= 0) {
      setError('Укажите сумму оплаты');
      return;
    }
    if (!paymentDate) {
      setError('Укажите дату оплаты');
      return;
    }
    if (!file) {
      setError('Прикрепите платёжный документ');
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
      formData.append('paymentId', payment.id);
      formData.append('paidAmount', amount);
      formData.append('paymentDate', paymentDate);
      formData.append('comment', comment);
      formData.append('file', file);
      await api.confirmPayment(formData);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || 'Ошибка подтверждения');
    } finally {
      setLoading(false);
    }
  };

  const displayName = applicantName ?? applicant?.fullName ?? 'Загрузка…';

  return (
    <Modal
      title="Подтвердить оплату"
      onClose={onClose}
      footer={
        <ModalActions
          onCancel={onClose}
          onSubmit={handleSubmit}
          submitLabel={loading ? 'Сохранение…' : 'Подтвердить'}
          loading={loading}
        />
      }
    >
      <p className={modalStyles.paymentInfo}>
        Абитуриент: {displayName}
      </p>
      <p className={modalStyles.paymentInfo}>
        {payment.applicationLabel} — {payment.type}
      </p>
      {error && <p className={modalStyles.submitError}>{error}</p>}
      <label className={modalStyles.field}>
        Сумма, ₽
        <input
          type="number"
          min="0"
          value={paidAmount}
          onChange={(e) => setPaidAmount(e.target.value)}
        />
      </label>
      <label className={modalStyles.field}>
        Дата оплаты
        <input type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} />
      </label>
      <label className={modalStyles.field}>
        Платёжный документ (обязательно)
        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          onChange={(e) => {
            setFile(e.target.files?.[0] || null);
            setError('');
          }}
        />
      </label>
      <label className={modalStyles.field}>
        Комментарий
        <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Подтверждено бухгалтерией" />
      </label>
    </Modal>
  );
}
