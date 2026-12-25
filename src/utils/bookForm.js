export const EMPTY_VALUES = {
  title: '', author: '', genre: '', year: '', pages: '',
  rating: '', isbn: '', coverUrl: '', description: '', favorite: false,
};

// Объект книги -> значения полей формы (все поля — строки).
export function bookToFormValues(book) {
  return {
    title: book.title,
    author: book.author,
    genre: book.genre,
    year: String(book.year),
    pages: String(book.pages),
    rating: book.rating ? String(book.rating) : '',
    isbn: book.isbn || '',
    coverUrl: book.coverUrl || '',
    description: book.description,
    favorite: Boolean(book.favorite),
  };
}

// Значения формы -> объект книги (числа приводятся к number).
export function formValuesToBook(v) {
  return {
    title: v.title.trim(),
    author: v.author.trim(),
    genre: v.genre,
    year: Number(v.year),
    pages: Number(v.pages),
    rating: v.rating === '' ? 0 : Number(v.rating),
    isbn: v.isbn.trim(),
    coverUrl: v.coverUrl.trim(),
    description: v.description.trim(),
    favorite: v.favorite,
  };
}

export const DESCRIPTION_MIN = 20;
export const DESCRIPTION_MAX = 1000;

// Возвращает объект { поле: 'текст ошибки' }. Пустой объект — форма валидна.
export function validateBook(v) {
  const errors = {};
  const currentYear = new Date().getFullYear();
  const year = Number(v.year);
  const pages = Number(v.pages);

  if (!v.title.trim()) errors.title = 'Укажите название книги';
  else if (v.title.trim().length > 120) errors.title = 'Название не длиннее 120 символов';

  if (!v.author.trim()) errors.author = 'Укажите автора';

  if (!v.genre) errors.genre = 'Выберите жанр';

  if (v.year === '') errors.year = 'Укажите год издания';
  else if (!Number.isInteger(year) || year < 1400 || year > currentYear)
    errors.year = `Год — целое число от 1400 до ${currentYear}`;

  if (v.pages === '') errors.pages = 'Укажите количество страниц';
  else if (!Number.isInteger(pages) || pages < 1 || pages > 5000)
    errors.pages = 'Страниц — целое число от 1 до 5000';

  if (v.rating !== '') {
    const rating = Number(v.rating);
    if (Number.isNaN(rating) || rating < 0 || rating > 5) errors.rating = 'Рейтинг — число от 0 до 5';
  }

  if (v.isbn.trim()) {
    const digits = v.isbn.replace(/[-\s]/g, '');
    if (!/^(\d{10}|\d{13})$/.test(digits)) errors.isbn = 'ISBN состоит из 10 или 13 цифр';
  }

  if (v.coverUrl.trim()) {
    try {
      const url = new URL(v.coverUrl.trim());
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error('protocol');
    } catch {
      errors.coverUrl = 'Введите ссылку, которая начинается с http:// или https://';
    }
  }

  const description = v.description.trim();
  if (description.length < DESCRIPTION_MIN) errors.description = `Опишите книгу подробнее: минимум ${DESCRIPTION_MIN} символов`;
  else if (description.length > DESCRIPTION_MAX) errors.description = `Не длиннее ${DESCRIPTION_MAX} символов`;

  return errors;
}
