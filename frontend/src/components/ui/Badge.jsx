import styles from './Badge.module.css';

const VARIANT_MAP = {
  success: styles.success,
  warning: styles.warning,
  danger: styles.danger,
  info: styles.info,
  neutral: styles.neutral,
};

export function Badge({ children, variant = 'neutral' }) {
  return <span className={`${styles.badge} ${VARIANT_MAP[variant] || VARIANT_MAP.neutral}`}>{children}</span>;
}
