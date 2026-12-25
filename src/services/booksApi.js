const API_BASE = 'https://openlibrary.org';
const SEARCH_FIELDS = [
  'key',
  'title',
  'author_name',
  'first_publish_year',
  'number_of_pages_median',
  'cover_i',
  'isbn',
  'subject',
  'ratings_average',
].join(',');

const SUBJECT_MAP = [
  { match: ['science fiction', 'sci-fi', 'space'], genre: 'Фантастика' },
  { match: ['fantasy', 'magic', 'middle earth', 'wizards'], genre: 'Фэнтези' },
  { match: ['dystopia', 'totalitarian'], genre: 'Антиутопия' },
  { match: ['detective', 'mystery', 'crime', 'murder'], genre: 'Детектив' },
  { match: ['poetry', 'poem', 'verse'], genre: 'Поэзия' },
  { match: ['fable', 'allegory', 'parable'], genre: 'Притча' },
  { match: ['programming', 'software', 'computer', 'technology', 'algorithm'], genre: 'Технологии' },
  { match: ['history', 'science', 'psychology', 'biography', 'nonfiction'], genre: 'Научпоп' },
  { match: ['classic', 'russian literature'], genre: 'Классика' },
];

const DEFAULT_TIMEOUT_MS = 10000;

function mapGenre(subjects = []) {
  const joined = subjects.join(' ').toLowerCase();
  for (const entry of SUBJECT_MAP) {
    if (entry.match.some((word) => joined.includes(word))) return entry.genre;
  }
  return 'Роман';
}

function pickIsbn(isbnList = []) {
  const clean = isbnList.map((raw) => String(raw).replace(/[-\s]/g, ''));
  return clean.find((v) => /^\d{13}$/.test(v)) || clean.find((v) => /^\d{10}$/.test(v)) || '';
}

function clampRating(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.min(5, Math.round(num * 10) / 10);
}

function mapDocToBook(doc) {
  const idPart = String(doc.key || '').split('/').pop() || String(Math.random()).slice(2, 10);
  const title = String(doc.title || '').trim();
  const author = Array.isArray(doc.author_name) && doc.author_name.length > 0
    ? doc.author_name.slice(0, 2).join(', ')
    : 'Автор не указан';
  const isbn = pickIsbn(doc.isbn);
  const coverUrl = doc.cover_i
    ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg?default=false`
    : isbn
      ? `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`
      : '';
  const currentYear = new Date().getFullYear();
  const rawYear = Number(doc.first_publish_year);
  const year = Number.isInteger(rawYear) && rawYear >= 1400 && rawYear <= currentYear ? rawYear : currentYear;
  const rawPages = Number(doc.number_of_pages_median);
  const pages = Number.isInteger(rawPages) && rawPages >= 1 && rawPages <= 5000 ? rawPages : 250;
  const subjects = Array.isArray(doc.subject) ? doc.subject.slice(0, 8) : [];
  const genre = mapGenre(subjects);
  const rating = clampRating(doc.ratings_average);
  const descriptionParts = [`Книга загружена из открытого каталога Open Library.`];
  if (subjects.length > 0) {
    descriptionParts.push(`Тематики: ${subjects.slice(0, 4).join(', ')}.`);
  }

  return {
    id: `ol-${idPart}`,
    title,
    author,
    genre,
    year,
    pages,
    rating,
    isbn,
    coverUrl,
    description: descriptionParts.join(' '),
    favorite: false,
    source: 'Open Library',
  };
}

async function fetchJson(url, { signal, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const controller = new AbortController();
  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
    signal.addEventListener('abort', onExternalAbort, { once: true });
  }
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`Сервер Open Library ответил с ошибкой (${response.status}).`);
    }
    return await response.json();
  } catch (err) {
    if (err.name === 'AbortError') {
      if (signal?.aborted) throw err;
      throw new Error('Превышено время ожидания ответа от Open Library. Попробуйте еще раз.');
    }
    if (err instanceof TypeError) {
      throw new Error('Нет соединения с Open Library API. Проверьте сеть и повторите попытку.');
    }
    throw err;
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener('abort', onExternalAbort);
  }
}

export async function searchOpenLibraryBooks(query, { limit = 12, signal } = {}) {
  const cleanQuery = String(query || '').trim();
  if (!cleanQuery) return { books: [], totalFound: 0 };

  const params = new URLSearchParams({
    q: cleanQuery,
    limit: String(limit),
    fields: SEARCH_FIELDS,
  });
  const data = await fetchJson(`${API_BASE}/search.json?${params.toString()}`, { signal });
  const docs = Array.isArray(data?.docs) ? data.docs : [];
  const books = docs.filter((doc) => doc && doc.title).map(mapDocToBook);
  return {
    books,
    totalFound: Number(data?.numFound) || books.length,
  };
}

export async function fetchBookRatingByIsbn(isbn, { signal } = {}) {
  const cleanIsbn = String(isbn || '').replace(/[-\s]/g, '');
  if (!cleanIsbn) return null;

  const params = new URLSearchParams({
    isbn: cleanIsbn,
    limit: '1',
    fields: 'ratings_average,number_of_pages_median',
  });
  const data = await fetchJson(`${API_BASE}/search.json?${params.toString()}`, { signal });
  const doc = data?.docs?.[0];
  if (!doc) return null;
  const rating = clampRating(doc.ratings_average);
  const pages = Number(doc.number_of_pages_median);
  return {
    rating: rating > 0 ? rating : null,
    pages: Number.isInteger(pages) && pages >= 1 && pages <= 5000 ? pages : null,
  };
}
