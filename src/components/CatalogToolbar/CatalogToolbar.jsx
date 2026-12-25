import ViewToggle from '../ViewToggle/ViewToggle';
import styles from './CatalogToolbar.module.css';

function CatalogToolbar({ query, sort, view, onChange, onViewChange, onReset, canReset }) {
  return (
    <form className={styles.toolbar} role="search" onSubmit={(e) => e.preventDefault()}>
      <div className={styles.search}>
        <label htmlFor="q" className="visually-hidden">Поиск по названию или автору</label>
        <input
          id="q"
          type="search"
          className="input input-pill"
          placeholder="Название или автор"
          value={query}
          onChange={(e) => onChange('q', e.target.value)}
        />
      </div>

      <div className={styles.sort}>
        <label htmlFor="sort" className="visually-hidden">Сортировка</label>
        <select id="sort" className="input input-pill" value={sort} onChange={(e) => onChange('sort', e.target.value)}>
          <option value="title">По названию</option>
          <option value="author">По автору</option>
          <option value="year">Сначала новые</option>
          <option value="rating">По рейтингу</option>
        </select>
      </div>

      <ViewToggle value={view} onChange={onViewChange} />
      {canReset && <button type="button" className="btn" onClick={onReset}>Сбросить</button>}
    </form>
  );
}

export default CatalogToolbar;
