import styles from './Button.module.css';

export function Button({ children, variant = 'primary', type = 'button', className = '', disabled, ...props }) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`${styles.btn} ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
