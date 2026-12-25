import { useState } from 'react';
import { pickPalette } from '../../utils/coverColors';
import styles from './BookCover.module.css';

// Если coverUrl не задан или не загрузился, рисуем обложку из названия и автора.
function BookCover({ book }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const hasImage = Boolean(book.coverUrl) && failedUrl !== book.coverUrl;
  const [from, to, text] = pickPalette(book.title);

  return (
    <div className={styles.cover} style={{ '--from': from, '--to': to, '--text': text }}>
      {hasImage ? (
        <img
          className={styles.img}
          src={book.coverUrl}
          alt={`Обложка книги «${book.title}»`}
          loading="lazy"
          onError={() => setFailedUrl(book.coverUrl)}
        />
      ) : (
        <div className={styles.generated} aria-hidden="true">
          <span className={styles.title}>{book.title}</span>
          <span className={styles.author}>{book.author}</span>
        </div>
      )}
    </div>
  );
}

export default BookCover;
