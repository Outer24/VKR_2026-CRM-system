import styles from './FormField.module.css';

export function FormField({ label, error, required, children, className = '' }) {
  return (
    <label className={`${styles.field} ${className}`}>
      <span className={styles.label}>
        {label}
        {required && <span className={styles.required}>*</span>}
      </span>
      {children}
      {error && <span className={styles.error}>{error}</span>}
    </label>
  );
}

export function FormInput({ error, className = '', ...props }) {
  return <input className={`${styles.input} ${error ? styles.inputError : ''} ${className}`} {...props} />;
}

export function FormSelect({ error, className = '', children, ...props }) {
  return (
    <select className={`${styles.input} ${error ? styles.inputError : ''} ${className}`} {...props}>
      {children}
    </select>
  );
}

export function FormTextarea({ error, className = '', ...props }) {
  return <textarea className={`${styles.input} ${error ? styles.inputError : ''} ${className}`} {...props} />;
}
