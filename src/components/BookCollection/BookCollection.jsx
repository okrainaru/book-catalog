import BookCard from '../BookCard/BookCard';
import BookListItem from '../BookListItem/BookListItem';
import styles from './BookCollection.module.css';

// Единая точка вывода списка книг: view = 'cards' | 'list' (два варианта для исследования).
function BookCollection({ books, view = 'cards', onToggleFavorite }) {
  const isList = view === 'list';
  return (
    <ul className={isList ? styles.list : styles.grid}>
      {books.map((book) => (
        <li key={book.id}>
          {isList
            ? <BookListItem book={book} onToggleFavorite={onToggleFavorite} />
            : <BookCard book={book} onToggleFavorite={onToggleFavorite} />}
        </li>
      ))}
    </ul>
  );
}

export default BookCollection;
