import { Link } from 'react-router-dom';
import BookCover from '../BookCover/BookCover';
import FavoriteButton from '../FavoriteButton/FavoriteButton';
import { formatRating } from '../../utils/format';
import styles from './BookCard.module.css';

// Карточка содержит только то, что нужно для первичного выбора.
function BookCard({ book, onToggleFavorite }) {
  return (
    <article className={styles.card}>
      <FavoriteButton
        className={styles.fav}
        active={book.favorite}
        title={book.title}
        onToggle={() => onToggleFavorite(book.id)}
      />
      <Link to={`/books/${book.id}`} className={styles.link}>
        <BookCover book={book} />
        <div className={styles.body}>
          <h3 className={styles.title}>{book.title}</h3>
          <p className={styles.author}>{book.author}</p>
          <p className={styles.meta}>
            <span>{book.genre}, {book.year}</span>
            {book.rating > 0 && <span className={styles.rating}>★ {formatRating(book.rating)}</span>}
          </p>
        </div>
      </Link>
    </article>
  );
}

export default BookCard;
