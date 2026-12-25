import styles from './Field.module.css';

function Field({ name, label, required = false, error, hint, children }) {
  return (
    <div className={styles.field}>
      <label htmlFor={name} className={styles.label}>
        {label}
        {required && <span className={styles.req} aria-hidden="true"> *</span>}
      </label>
      {children}
      {hint && !error && <p className={styles.hint}>{hint}</p>}
      {error && <p id={`${name}-error`} className={styles.error} role="alert">{error}</p>}
    </div>
  );
}

export default Field;
