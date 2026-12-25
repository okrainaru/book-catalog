import styles from './GenreTabs.module.css';

// Фильтр по жанру в виде вкладок со счётчиками. tabs: [{ value, label, count }]
function GenreTabs({ tabs, value, onChange }) {
  return (
    <div className={styles.tabs} role="group" aria-label="Жанры">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          className={tab.value === value ? `${styles.tab} ${styles.active}` : styles.tab}
          aria-pressed={tab.value === value}
          onClick={() => onChange(tab.value)}
        >
          {tab.label}
          <span className={styles.count}>{tab.count}</span>
        </button>
      ))}
    </div>
  );
}

export default GenreTabs;
