import { Routes, Route } from 'react-router-dom';
import { BooksProvider } from './context/BooksContext';
import Layout from './components/Layout/Layout';
import HomePage from './pages/HomePage/HomePage';
import CatalogPage from './pages/CatalogPage/CatalogPage';
import DiscoverPage from './pages/DiscoverPage/DiscoverPage';
import BookDetailsPage from './pages/BookDetailsPage/BookDetailsPage';
import BookFormPage from './pages/BookFormPage/BookFormPage';
import FavoritesPage from './pages/FavoritesPage/FavoritesPage';
import NotFoundPage from './pages/NotFoundPage/NotFoundPage';

function App() {
  return (
    <BooksProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="catalog" element={<CatalogPage />} />
          <Route path="discover" element={<DiscoverPage />} />
          <Route path="favorites" element={<FavoritesPage />} />
          <Route path="books/new" element={<BookFormPage />} />
          <Route path="books/:id" element={<BookDetailsPage />} />
          <Route path="books/:id/edit" element={<BookFormPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BooksProvider>
  );
}

export default App;
