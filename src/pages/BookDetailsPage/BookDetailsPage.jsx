import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import BookCover from '../../components/BookCover/BookCover';
import BookCollection from '../../components/BookCollection/BookCollection';
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog';
import FavoriteButton from '../../components/FavoriteButton/FavoriteButton';
import PageShell from '../../components/PageShell/PageShell';
import NotFoundPage from '../NotFoundPage/NotFoundPage';
import { useBooksContext } from '../../context/BooksContext';
import { formatRating } from '../../utils/format';
import usePageTitle from '../../hooks/usePageTitle';
import styles from './BookDetailsPage.module.css';

function BookDetailsPage() {
  const { books, toggleFavorite, deleteBook } = useBooksContext();
  const { id } = useParams();
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const book = books.find((b) => b.id === id);
  usePageTitle(book ? book.title : 'Книга не найдена');

  if (!book) {
    return <NotFoundPage title="Книга не найдена" text="Возможно, она была удалена." />;
  }

  const similar = books.filter((b) => b.genre === book.genre && b.id !== book.id).slice(0, 4);

  const handleDelete = () => {
    deleteBook(book.id);
    navigate('/catalog');
  };

  return (
    <PageShell size="md" back={{ to: '/catalog', label: 'Каталог' }} title={book.title} lead={book.author}>
      <article className={styles.layout}>
        <div className={styles.cover}>
          <BookCover book={book} />
        </div>

        <div className={styles.info}>
          <p className={styles.genre}>{book.genre}</p>

          <dl className={styles.facts}>
            <div><dt>Год издания</dt><dd>{book.year}</dd></div>
            <div><dt>Страниц</dt><dd>{book.pages}</dd></div>
            {book.rating > 0 && <div><dt>Рейтинг</dt><dd>★ {formatRating(book.rating)}</dd></div>}
            {book.isbn && <div><dt>ISBN</dt><dd>{book.isbn}</dd></div>}
          </dl>

          <p className={styles.desc}>{book.description}</p>

          <div className={styles.actions}>
            <FavoriteButton
              active={book.favorite}
              title={book.title}
              onToggle={() => toggleFavorite(book.id)}
            />
            <Link to={`/books/${book.id}/edit`} className="btn btn-primary">Редактировать</Link>
            <button type="button" className="btn btn-danger" onClick={() => setConfirmOpen(true)}>Удалить</button>
          </div>
        </div>
      </article>

      {similar.length > 0 && (
        <section className={styles.similar} aria-labelledby="similar-title">
          <h2 id="similar-title" className="section-title">Ещё в жанре «{book.genre}»</h2>
          <BookCollection books={similar} onToggleFavorite={toggleFavorite} />
        </section>
      )}

      {confirmOpen && (
        <ConfirmDialog
          title="Удалить книгу?"
          text={`«${book.title}» будет удалена из каталога. Это действие нельзя отменить.`}
          confirmLabel="Удалить"
          onConfirm={handleDelete}
          onCancel={() => setConfirmOpen(false)}
        />
      )}
    </PageShell>
  );
}

export default BookDetailsPage;
