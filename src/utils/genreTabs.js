import { GENRES } from '../data/genres';

// Вкладки жанров со счётчиками: «Все 12», «Классика 2», ...
export function buildGenreTabs(books) {
  const tabs = [{ value: 'all', label: 'Все', count: books.length }];
  GENRES.forEach((genre) => {
    const count = books.filter((b) => b.genre === genre).length;
    if (count > 0) tabs.push({ value: genre, label: genre, count });
  });
  return tabs;
}
