import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useBooksContext } from '../../context/BooksContext';
import styles from './Header.module.css';

function Header() {
  const { favoritesCount } = useBooksContext();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const linkClass = ({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link);

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.logo} onClick={close}>
          Книжная полка
        </Link>

        <button
          type="button"
          className={styles.burger}
          aria-expanded={open}
          aria-controls="main-nav"
          aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
          onClick={() => setOpen((prev) => !prev)}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>

        <nav id="main-nav" className={open ? `${styles.nav} ${styles.open}` : styles.nav} aria-label="Основная навигация">
          <NavLink to="/" end className={linkClass} onClick={close}>Главная</NavLink>
          <NavLink to="/catalog" className={linkClass} onClick={close}>Каталог</NavLink>
          <NavLink to="/discover" className={linkClass} onClick={close}>Онлайн</NavLink>
          <NavLink to="/favorites" className={linkClass} onClick={close}>
            Избранное
            {favoritesCount > 0 && <span className={styles.badge} aria-label={`книг: ${favoritesCount}`}>{favoritesCount}</span>}
          </NavLink>
          <Link to="/books/new" className={`btn btn-primary ${styles.add}`} onClick={close}>Добавить книгу</Link>
        </nav>
      </div>
    </header>
  );
}

export default Header;
