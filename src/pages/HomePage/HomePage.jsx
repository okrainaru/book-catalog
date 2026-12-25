import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import BookCover from '../../components/BookCover/BookCover';
import GenreTabs from '../../components/GenreTabs/GenreTabs';
import { useBooksContext } from '../../context/BooksContext';
import { buildGenreTabs } from '../../utils/genreTabs';
import { pluralBooks } from '../../utils/format';
import usePageTitle from '../../hooks/usePageTitle';
import styles from './HomePage.module.css';

function HomePage() {
  usePageTitle('');
  const { books, favoritesCount } = useBooksContext();
  const rowRef = useRef(null);
  const [genre, setGenre] = useState('all');

  const tabs = buildGenreTabs(books);
  const activeGenre = tabs.some((t) => t.value === genre) ? genre : 'all';
  const shown = activeGenre === 'all' ? books : books.filter((b) => b.genre === activeGenre);
  const topRated = [...books].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 4);

  const scrollRow = (direction) => {
    rowRef.current?.scrollBy({ left: direction * 320, behavior: 'smooth' });
  };

  return (
    <>
      <section className={styles.hero}>
        <div className="container">
          <Link to="/favorites" className={styles.notice}>
            <span className={styles.noticeIcon} aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" /></svg>
            </span>
            <span className={styles.noticeText}>
              <strong>{favoritesCount > 0 ? `В избранном ${pluralBooks(favoritesCount)}` : 'Избранное пока пусто'}</strong>
              <small>{favoritesCount > 0 ? 'Откройте, чтобы вернуться к ним' : 'Нажмите на сердечко у книги, чтобы сохранить её'}</small>
            </span>
          </Link>

          <h1 className={styles.title}>
            У вас {pluralBooks(shown.length)}
            <br />
            {activeGenre === 'all' ? 'в каталоге' : activeGenre}
          </h1>

          <div className={styles.rowHead}>
            <h2 className={styles.rowTitle}>{activeGenre === 'all' ? 'Все книги' : activeGenre}</h2>
            <div className={styles.pager}>
              <button type="button" aria-label="Прокрутить назад" onClick={() => scrollRow(-1)}>‹</button>
              <span>{pluralBooks(shown.length)}</span>
              <button type="button" aria-label="Прокрутить вперёд" onClick={() => scrollRow(1)}>›</button>
            </div>
          </div>

          {shown.length > 0 ? (
            <ul ref={rowRef} className={styles.row}>
              {shown.map((book) => (
                <li key={book.id}>
                  <Link to={`/books/${book.id}`} className={styles.coverLink} aria-label={`${book.title}, ${book.author}`}>
                    <BookCover book={book} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>Книг пока нет. <Link to="/books/new" className={styles.inline}>Добавьте первую</Link></p>
          )}

          <GenreTabs tabs={tabs} value={activeGenre} onChange={setGenre} />
        </div>
      </section>

      <section className="sheet">
        <div className={`container ${styles.sheetGrid}`}>
          <div className={styles.sheetText}>
            <div className={styles.chips}>
              <Link to="/favorites" className={styles.chip}>Коллекции</Link>
              <Link to="/catalog" className={styles.chip}>Книги</Link>
            </div>
            <h2 className={styles.sheetTitle}>Осенние чтения</h2>
            <p className={styles.sheetSub}>Самые популярные книги</p>
            <p className={styles.big} aria-label={`Книг в каталоге: ${books.length}`}>
              {books.length}
              <span className={styles.bigNote}>всего</span>
            </p>
            <Link to="/catalog" className="btn btn-primary">Открыть каталог</Link>
          </div>

          <ul className={styles.topGrid} aria-label="Лучшие по рейтингу">
            {topRated.map((book) => (
              <li key={book.id}>
                <Link to={`/books/${book.id}`} aria-label={`${book.title}, ${book.author}`}>
                  <BookCover book={book} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

export default HomePage;
