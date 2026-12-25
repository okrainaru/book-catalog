import { Link } from 'react-router-dom';
import BookCover from '../BookCover/BookCover';
import FavoriteButton from '../FavoriteButton/FavoriteButton';
import { formatRating } from '../../utils/format';
import styles from './BookListItem.module.css';

// Строка списка: больше данных в одной строке (описание, страницы).
function BookListItem({ book, onToggleFavorite }) {
  return (
    <article className={styles.row}>
      <Link to={`/books/${book.id}`} className={styles.link}>
        <div className={styles.cover}><BookCover book={book} /></div>
        <div className={styles.info}>
          <h3 className={styles.title}>{book.title}</h3>
          <p className={styles.author}>{book.author}</p>
          <p className={styles.meta}>
            {book.genre}, {book.year}, {book.pages} стр.
            {book.rating > 0 && <span className={styles.rating}> ★ {formatRating(book.rating)}</span>}
          </p>
          <p className={styles.desc}>{book.description}</p>
        </div>
      </Link>
      <FavoriteButton
        active={book.favorite}
        title={book.title}
        onToggle={() => onToggleFavorite(book.id)}
      />
    </article>
  );
}

export default BookListItem;
