import { useEffect } from 'react';
import styles from './Modal.module.css';
import { Button } from './Button';

export function Modal({
  title,
  children,
  onClose,
  footer,
  wide = false,
  extraWide = false,
  fullscreen = false,
  layer = 'default',
}) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className={
        layer === 'top' ? `${styles.overlay} ${styles.overlayTop}` : styles.overlay
      }
      onClick={onClose}
      role="presentation"
    >
      <div
        className={[
          styles.modal,
          fullscreen && styles.modalFullscreen,
          !fullscreen && extraWide && styles.modalExtraWide,
          !fullscreen && wide && styles.modalWide,
        ]
          .filter(Boolean)
          .join(' ')}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className={styles.header}>
          <h2>{title}</h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Закрыть">
            ×
          </button>
        </div>
        <div className={fullscreen ? `${styles.body} ${styles.bodyFullscreen}` : styles.body}>
          {children}
        </div>
        {footer ? <div className={styles.footer}>{footer}</div> : null}
      </div>
    </div>
  );
}

export function ModalActions({ onCancel, onSubmit, submitLabel = 'Сохранить', loading }) {
  return (
    <>
      <Button variant="secondary" type="button" onClick={onCancel}>
        Отмена
      </Button>
      <Button type="button" onClick={onSubmit} disabled={loading}>
        {submitLabel}
      </Button>
    </>
  );
}
