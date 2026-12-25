import { Link } from 'react-router-dom';
import BookCollection from '../../components/BookCollection/BookCollection';
import EmptyState from '../../components/EmptyState/EmptyState';
import PageShell from '../../components/PageShell/PageShell';
import { useBooksContext } from '../../context/BooksContext';
import { pluralBooks } from '../../utils/format';
import usePageTitle from '../../hooks/usePageTitle';

function FavoritesPage() {
  usePageTitle('Избранное');
  const { books, toggleFavorite } = useBooksContext();
  const favorites = books.filter((b) => b.favorite);

  return (
    <PageShell
      title="Избранное"
      lead={favorites.length > 0 ? `В избранном: ${pluralBooks(favorites.length)}` : undefined}
    >
      {favorites.length > 0 ? (
        <BookCollection books={favorites} onToggleFavorite={toggleFavorite} />
      ) : (
        <EmptyState
          title="В избранном пока пусто"
          text="Нажмите на сердечко на карточке книги, и она появится здесь."
        >
          <Link to="/catalog" className="btn btn-primary">Выбрать книги в каталоге</Link>
        </EmptyState>
      )}
    </PageShell>
  );
}

export default FavoritesPage;
