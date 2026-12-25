import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BookCover from '../../components/BookCover/BookCover';
import EmptyState from '../../components/EmptyState/EmptyState';
import PageShell from '../../components/PageShell/PageShell';
import StatusBanner from '../../components/StatusBanner/StatusBanner';
import { useBooksContext } from '../../context/BooksContext';
import usePageTitle from '../../hooks/usePageTitle';
import { searchOpenLibraryBooks } from '../../services/booksApi';
import { formatRating } from '../../utils/format';
import styles from './DiscoverPage.module.css';

const QUICK_QUERIES = ['Tolkien', 'Dostoevsky', 'Agatha Christie', 'Clean Code', 'Science fiction'];

function DiscoverPage() {
  usePageTitle('Онлайн-поиск');
  const { books, addBook } = useBooksContext();
  const [params, setParams] = useSearchParams();
  const initialQuery = params.get('q') ?? '';

  const [input, setInput] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [totalFound, setTotalFound] = useState(0);
  // Состояния экрана: idle | loading | success | empty | error
  const [status, setStatus] = useState(initialQuery ? 'loading' : 'idle');
  const [error, setError] = useState('');
  const abortRef = useRef(null);

  const runSearch = useCallback(async (rawQuery) => {
    const query = rawQuery.trim();
    abortRef.current?.abort();

    if (!query) {
      setResults([]);
      setTotalFound(0);
      setError('');
      setStatus('idle');
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setStatus('loading');
    setError('');

    try {
      const data = await searchOpenLibraryBooks(query, { limit: 12, signal: controller.signal });
      setResults(data.books);
      setTotalFound(data.totalFound);
      setStatus(data.books.length > 0 ? 'success' : 'empty');
    } catch (err) {
      if (err.name === 'AbortError') return;
      setResults([]);
      setTotalFound(0);
      setError(err.message || 'Ошибка при обращении к Open Library API.');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    if (initialQuery) {
      runSearch(initialQuery);
    }
    return () => abortRef.current?.abort();
  }, [initialQuery, runSearch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    const next = new URLSearchParams(params);
    if (trimmed) next.set('q', trimmed);
    else next.delete('q');
    setParams(next, { replace: true });
    runSearch(trimmed);
  };

  const handleQuickQuery = (q) => {
    setInput(q);
    const next = new URLSearchParams(params);
    next.set('q', q);
    setParams(next, { replace: true });
    runSearch(q);
  };

  const existingIds = new Set(books.map((b) => b.id));
  const existingTitles = new Set(books.map((b) => b.title.trim().toLowerCase()));

  const isInCatalog = (book) => existingIds.has(book.id) || existingTitles.has(book.title.trim().toLowerCase());

  const handleAdd = (book) => {
    if (isInCatalog(book)) return;
    addBook(book);
  };

  const lead = status === 'success'
    ? `Найдено в Open Library: ${totalFound} (показаны первые ${results.length})`
    : 'Живой поиск книг через Open Library REST API';

  return (
    <PageShell
      title="Онлайн-поиск"
      lead={lead}
      actions={<Link to="/catalog" className="btn">Открыть каталог</Link>}
      top={
        <div className={styles.top}>
          <form className={styles.searchForm} role="search" onSubmit={handleSubmit}>
            <label htmlFor="api-q" className="visually-hidden">Запрос к Open Library</label>
            <input
              id="api-q"
              type="search"
              className={`input input-pill ${styles.searchInput}`}
              placeholder="Например: Dune, Tolkien или Булгаков"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={status === 'loading'}>
              {status === 'loading' ? 'Ищем...' : 'Найти'}
            </button>
          </form>

          <div className={styles.chips} role="group" aria-label="Быстрые запросы">
            {QUICK_QUERIES.map((q) => (
              <button key={q} type="button" className={styles.chip} onClick={() => handleQuickQuery(q)}>
                {q}
              </button>
            ))}
          </div>
        </div>
      }
    >
      {status === 'loading' && (
        <StatusBanner status="loading" text="Загружаем книги из Open Library API..." />
      )}

      {status === 'error' && (
        <StatusBanner
          status="error"
          text={error}
          onRetry={() => runSearch(input)}
        />
      )}

      {status === 'idle' && (
        <EmptyState
          title="Введите название или автора"
          text="Поиск обращается к открытому REST API Open Library. Найденную книгу можно добавить в личный каталог одним кликом."
        >
          <button type="button" className="btn btn-primary" onClick={() => handleQuickQuery('Tolkien')}>
            Показать пример: Tolkien
          </button>
        </EmptyState>
      )}

      {status === 'empty' && (
        <EmptyState
          title="В Open Library ничего не найдено"
          text="Попробуйте изменить запрос, написать название на английском или выбрать один из быстрых запросов выше."
        >
          <button type="button" className="btn btn-primary" onClick={() => handleQuickQuery('Dune')}>
            Искать «Dune»
          </button>
        </EmptyState>
      )}

      {status === 'success' && (
        <>
          <StatusBanner
            status="success"
            text={`Успешно загружено ${results.length} записей из Open Library API.`}
          />
          <ul className={styles.grid}>
            {results.map((book) => {
              const added = isInCatalog(book);
              return (
                <li key={book.id} className={styles.card}>
                  <BookCover book={book} />
                  <div className={styles.info}>
                    <h2 className={styles.title}>{book.title}</h2>
                    <p className={styles.author}>{book.author}</p>
                    <p className={styles.meta}>
                      <span>{book.genre}, {book.year}</span>
                      {book.rating > 0 && <span className={styles.rating}>★ {formatRating(book.rating)}</span>}
                    </p>
                    <button
                      type="button"
                      className={added ? 'btn' : 'btn btn-primary'}
                      disabled={added}
                      onClick={() => handleAdd(book)}
                    >
                      {added ? 'Уже в каталоге' : 'В каталог'}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </PageShell>
  );
}

export default DiscoverPage;
