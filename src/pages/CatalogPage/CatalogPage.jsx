import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BookCollection from '../../components/BookCollection/BookCollection';
import CatalogToolbar from '../../components/CatalogToolbar/CatalogToolbar';
import EmptyState from '../../components/EmptyState/EmptyState';
import GenreTabs from '../../components/GenreTabs/GenreTabs';
import PageShell from '../../components/PageShell/PageShell';
import StatusBanner from '../../components/StatusBanner/StatusBanner';
import { useBooksContext } from '../../context/BooksContext';
import { buildGenreTabs } from '../../utils/genreTabs';
import { pluralBooks } from '../../utils/format';
import usePageTitle from '../../hooks/usePageTitle';
import styles from './CatalogPage.module.css';

const SORTERS = {
  title: (a, b) => a.title.localeCompare(b.title, 'ru'),
  author: (a, b) => a.author.localeCompare(b.author, 'ru'),
  year: (a, b) => b.year - a.year,
  rating: (a, b) => (b.rating || 0) - (a.rating || 0),
};

function CatalogPage() {
  usePageTitle('Каталог');
  const {
    books,
    status,
    error,
    syncMessage,
    toggleFavorite,
    syncWithApi,
    resetToDefaults,
    dismissNotice,
  } = useBooksContext();
  // Поиск, жанр и сортировка хранятся в адресе: ссылку на результат можно сохранить.
  const [params, setParams] = useSearchParams();
  // Вид (карточки/список) — локальное состояние. Два варианта для исследовательского вопроса.
  const [view, setView] = useState('cards');

  const query = params.get('q') ?? '';
  const genre = params.get('genre') ?? 'all';
  const sort = params.get('sort') ?? 'title';

  const tabs = buildGenreTabs(books);
  const activeGenre = tabs.some((t) => t.value === genre) ? genre : 'all';

  const setParam = (key, value, defaultValue = '') => {
    const next = new URLSearchParams(params);
    if (!value || value === defaultValue) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const handleChange = (key, value) => {
    if (key === 'sort') setParam('sort', value, 'title');
    else setParam('q', value);
  };

  const reset = () => setParams({}, { replace: true });

  const needle = query.trim().toLowerCase();
  const visible = books
    .filter((b) => activeGenre === 'all' || b.genre === activeGenre)
    .filter((b) => !needle || `${b.title} ${b.author}`.toLowerCase().includes(needle))
    .sort(SORTERS[sort] ?? SORTERS.title);

  const canReset = Boolean(query) || activeGenre !== 'all' || sort !== 'title';
  const lead = visible.length === books.length
    ? `Всего в каталоге: ${pluralBooks(books.length)}`
    : `Найдено: ${pluralBooks(visible.length)} из ${books.length}`;

  const bannerText = status === 'loading'
    ? 'Обновляем рейтинги через Open Library API...'
    : status === 'error'
      ? error
      : syncMessage;

  return (
    <PageShell
      title="Каталог"
      lead={lead}
      actions={
        <div className={styles.actions}>
          <button
            type="button"
            className="btn"
            disabled={status === 'loading'}
            onClick={syncWithApi}
          >
            {status === 'loading' ? 'Обновление...' : 'Обновить рейтинги'}
          </button>
          <Link to="/discover" className="btn">Найти в API</Link>
          <Link to="/books/new" className="btn btn-primary">Добавить книгу</Link>
        </div>
      }
      top={
        <>
          <CatalogToolbar
            query={query}
            sort={sort}
            view={view}
            onChange={handleChange}
            onViewChange={setView}
            onReset={reset}
            canReset={canReset}
          />
          <GenreTabs
            tabs={tabs}
            value={activeGenre}
            onChange={(value) => setParam('genre', value, 'all')}
          />
        </>
      }
    >
      {(status === 'loading' || status === 'error' || (status === 'success' && syncMessage)) && (
        <StatusBanner
          status={status}
          text={bannerText}
          onRetry={syncWithApi}
          onDismiss={dismissNotice}
        />
      )}

      {books.length === 0 ? (
        <EmptyState
          title="Каталог пуст"
          text="Добавьте книгу вручную, найдите ее через Open Library API или восстановите стартовый набор."
        >
          <Link to="/books/new" className="btn btn-primary">Добавить книгу</Link>
          <Link to="/discover" className="btn">Найти в API</Link>
          <button type="button" className="btn" onClick={resetToDefaults}>Загрузить 12 книг</button>
        </EmptyState>
      ) : visible.length > 0 ? (
        <BookCollection books={visible} view={view} onToggleFavorite={toggleFavorite} />
      ) : (
        <EmptyState
          title="Ничего не найдено"
          text="Измените запрос, выберите другой жанр или сбросьте фильтры."
        >
          <button type="button" className="btn btn-primary" onClick={reset}>Сбросить фильтры</button>
          <Link to="/discover" className="btn">Искать в Open Library</Link>
        </EmptyState>
      )}
    </PageShell>
  );
}

export default CatalogPage;
