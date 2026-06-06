import styles from './PageHeader.module.css';
import { Button } from './Button';

export function PageHeader({ title, subtitle, actionLabel, onAction, children }) {
  return (
    <header className={styles.header}>
      <div>
        <h1 className={styles.title}>{title}</h1>
        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      </div>
      <div className={styles.actions}>
        {children}
        {actionLabel && onAction && <Button onClick={onAction}>{actionLabel}</Button>}
      </div>
    </header>
  );
}
