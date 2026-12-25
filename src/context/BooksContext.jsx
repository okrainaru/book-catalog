import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { initialBooks } from '../data/books';
import { fetchBookRatingByIsbn } from '../services/booksApi';

const STORAGE_KEY = 'book-catalog:books';

const BooksContext = createContext(null);

function loadBooksFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const stored = JSON.parse(raw);
      if (Array.isArray(stored)) {
        const initialById = new Map(initialBooks.map((b) => [b.id, b]));
        return stored.map((b) => {
          const initial = initialById.get(b.id);
          return !b.coverUrl && initial?.coverUrl ? { ...b, coverUrl: initial.coverUrl } : b;
        });
      }
    }
  } catch {
    /* поврежденные данные - используем начальный набор */
  }
  return initialBooks;
}

export function BooksProvider({ children }) {
  const [books, setBooks] = useState(loadBooksFromStorage);
  // Состояние обмена с REST API: idle | loading | success | empty | error
  const [status, setStatus] = useState(() => (books.length > 0 ? 'idle' : 'empty'));
  const [error, setError] = useState('');
  const [lastSync, setLastSync] = useState('');
  const [syncMessage, setSyncMessage] = useState('');
  const syncAbortRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    } catch {
      /* хранилище недоступно - работаем в памяти */
    }
  }, [books]);

  useEffect(() => () => {
    syncAbortRef.current?.abort();
  }, []);

  const addBook = useCallback((data) => {
    const id = data.id && !books.some((b) => b.id === data.id)
      ? data.id
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    setBooks((prev) => {
      if (data.id && prev.some((b) => b.id === data.id)) return prev;
      return [{ ...data, id }, ...prev];
    });
    setStatus('success');
    setError('');
    setSyncMessage(`Книга «${data.title}» добавлена в каталог.`);
    return id;
  }, [books]);

  const updateBook = useCallback((id, data) => {
    setBooks((prev) => prev.map((b) => (b.id === id ? { ...b, ...data } : b)));
  }, []);

  const deleteBook = useCallback((id) => {
    setBooks((prev) => {
      const next = prev.filter((b) => b.id !== id);
      if (next.length === 0) setStatus('empty');
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((id) => {
    setBooks((prev) => prev.map((b) => (b.id === id ? { ...b, favorite: !b.favorite } : b)));
  }, []);

  const resetToDefaults = useCallback(() => {
    setBooks(initialBooks);
    setStatus('success');
    setError('');
    setSyncMessage('Восстановлен стартовый набор из 12 книг.');
  }, []);

  // Асинхронная синхронизация рейтингов и данных из Open Library API по ISBN.
  const syncWithApi = useCallback(async () => {
    const withIsbn = books.filter((b) => Boolean(b.isbn));
    if (withIsbn.length === 0) {
      setStatus(books.length === 0 ? 'empty' : 'idle');
      setError('');
      setSyncMessage('В каталоге нет книг с ISBN для обновления из Open Library.');
      return;
    }

    syncAbortRef.current?.abort();
    const controller = new AbortController();
    syncAbortRef.current = controller;

    setStatus('loading');
    setError('');
    setSyncMessage('');

    try {
      const batch = withIsbn.slice(0, 6);
      const updates = new Map();
      let failedCount = 0;
      let lastError = null;

      await Promise.all(
        batch.map(async (book) => {
          try {
            const meta = await fetchBookRatingByIsbn(book.isbn, { signal: controller.signal });
            if (meta?.rating) updates.set(book.id, meta.rating);
          } catch (err) {
            if (err.name === 'AbortError') throw err;
            failedCount += 1;
            lastError = err;
          }
        })
      );

      if (failedCount === batch.length && lastError) {
        throw lastError;
      }

      if (updates.size > 0) {
        setBooks((prev) => prev.map((b) => (updates.has(b.id) ? { ...b, rating: updates.get(b.id) } : b)));
      }

      const stamp = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
      setLastSync(stamp);
      setStatus('success');
      setSyncMessage(
        updates.size > 0
          ? `Обновлены рейтинги Open Library (${updates.size} из ${batch.length}) в ${stamp}.`
          : `Соединение с Open Library успешно (${stamp}), новые рейтинги не найдены.`
      );
    } catch (err) {
      if (err.name === 'AbortError') return;
      setStatus('error');
      setError(err.message || 'Не удалось загрузить данные из Open Library API.');
    }
  }, [books]);

  const dismissNotice = useCallback(() => {
    setError('');
    setSyncMessage('');
    if (status === 'error' || status === 'success') {
      setStatus(books.length > 0 ? 'idle' : 'empty');
    }
  }, [books.length, status]);

  const value = useMemo(() => {
    const favoritesCount = books.filter((b) => b.favorite).length;
    return {
      books,
      favoritesCount,
      status,
      error,
      lastSync,
      syncMessage,
      addBook,
      updateBook,
      deleteBook,
      toggleFavorite,
      resetToDefaults,
      syncWithApi,
      dismissNotice,
    };
  }, [books, status, error, lastSync, syncMessage, addBook, updateBook, deleteBook, toggleFavorite, resetToDefaults, syncWithApi, dismissNotice]);

  return <BooksContext.Provider value={value}>{children}</BooksContext.Provider>;
}

export function useBooksContext() {
  const ctx = useContext(BooksContext);
  if (!ctx) {
    throw new Error('useBooksContext должен использоваться внутри BooksProvider');
  }
  return ctx;
}
