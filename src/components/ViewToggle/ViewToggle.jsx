import styles from './ViewToggle.module.css';

const OPTIONS = [
  { value: 'cards', label: 'Карточки' },
  { value: 'list', label: 'Список' },
];

function ViewToggle({ value, onChange }) {
  return (
    <div className={styles.group} role="group" aria-label="Вид каталога">
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className={value === opt.value ? `${styles.btn} ${styles.active}` : styles.btn}
          aria-pressed={value === opt.value}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export default ViewToggle;
