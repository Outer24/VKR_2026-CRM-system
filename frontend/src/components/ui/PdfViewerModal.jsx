import { useEffect, useRef, useState } from 'react';
import { api } from '../../api/client';
import { Button } from './Button';
import { Modal } from './Modal';
import styles from './PdfViewerModal.module.css';

function isPdfBlob(blob) {
  return blob.type === 'application/pdf' || blob.type === 'application/octet-stream';
}

export function PdfViewerModal({ applicationId, title, onClose }) {
  const iframeRef = useRef(null);
  const [blob, setBlob] = useState(null);
  const [url, setUrl] = useState(null);
  const [isPdf, setIsPdf] = useState(false);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');

  const fileName = `zayavlenie-${applicationId}.pdf`;

  useEffect(() => {
    let objectUrl;
    api
      .getApplicationPdf(applicationId)
      .then((data) => {
        setBlob(data);
        const pdf = isPdfBlob(data);
        setIsPdf(pdf);
        objectUrl = URL.createObjectURL(data);
        setUrl(objectUrl);
      })
      .catch((err) => setError(err.message || 'Не удалось загрузить заявление'))
      .finally(() => setLoading(false));

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [applicationId]);

  const downloadPdfBlob = () => {
    if (!blob) return;
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
  };

  const downloadFromHtml = async () => {
    const doc = iframeRef.current?.contentDocument;
    const body = doc?.body;
    if (!body) {
      setError('Документ ещё не загрузился');
      return;
    }

    setDownloading(true);
    setError('');
    try {
      const { default: html2pdf } = await import('html2pdf.js');
      await html2pdf()
        .set({
          margin: [12, 14, 12, 14],
          filename: fileName,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, logging: false },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        })
        .from(body)
        .save();
    } catch (err) {
      setError(err.message || 'Не удалось сформировать PDF');
    } finally {
      setDownloading(false);
    }
  };

  const handleDownload = () => {
    if (isPdf) {
      downloadPdfBlob();
      return;
    }
    downloadFromHtml();
  };

  const footer = (
    <>
      <Button variant="secondary" type="button" onClick={onClose}>
        Закрыть
      </Button>
      <Button type="button" onClick={handleDownload} disabled={loading || downloading || !!error}>
        {downloading ? 'Формирование PDF…' : 'Скачать PDF'}
      </Button>
    </>
  );

  return (
    <Modal
      title={title || `Заявление №${applicationId}`}
      onClose={onClose}
      fullscreen
      layer="top"
      footer={footer}
    >
      <section className={styles.viewer}>
        {loading && <p className={styles.message}>Формирование документа…</p>}
        {error && <p className={styles.error}>{error}</p>}
        {url && !error && (
          <iframe
            ref={iframeRef}
            title={title || `Заявление №${applicationId}`}
            src={url}
            className={styles.frame}
          />
        )}
      </section>
    </Modal>
  );
}
