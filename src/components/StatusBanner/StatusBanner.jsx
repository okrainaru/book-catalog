import styles from './StatusBanner.module.css';

function StatusBanner({ status, text, onRetry, onDismiss }) {
  if (!status || status === 'idle' || status === 'empty') return null;

  const isError = status === 'error';
  const isLoading = status === 'loading';
  const cls = isError
    ? `${styles.banner} ${styles.error}`
    : isLoading
      ? `${styles.banner} ${styles.loading}`
      : `${styles.banner} ${styles.success}`;

  return (
    <div className={cls} role={isError ? 'alert' : 'status'} aria-live="polite">
      <div className={styles.body}>
        {isLoading && <span className={styles.spinner} aria-hidden="true" />}
        <p className={styles.text}>{text}</p>
      </div>
      {(onRetry || onDismiss) && (
        <div className={styles.actions}>
          {onRetry && isError && (
            <button type="button" className="btn btn-primary" onClick={onRetry}>
              Повторить
            </button>
          )}
          {onDismiss && !isLoading && (
            <button type="button" className="btn" onClick={onDismiss}>
              Закрыть
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default StatusBanner;
