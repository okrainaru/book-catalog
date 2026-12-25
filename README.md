# Книжная полка - электронный каталог книг (React)

Практические работы №1 и №2: клиентская часть, REST API, Context API, обработка состояний интерфейса, тестирование и подготовка к публикации.

## Запуск и сборка
```bash
npm install
npm run dev      # http://localhost:5173/
npm run build    # production-сборка в папку dist/
npm run preview  # локальный просмотр production-сборки
```

## Экраны и маршруты
| Маршрут | Экран |
|---|---|
| `/` | Главная: блок избранного, полка обложек, вкладки жанров, популярные книги |
| `/catalog` | Каталог: поиск, жанры, сортировка, вид «Карточки / Список», обновление рейтингов из API |
| `/discover` | Онлайн-поиск: живые запросы к Open Library REST API и добавление книг в каталог |
| `/books/:id` | Страница книги: описание, избранное, редактирование, удаление с подтверждением |
| `/books/new` | Форма добавления книги (Create) |
| `/books/:id/edit` | Форма редактирования книги (Update) |
| `/favorites` | Избранное |
| `*` | Страница 404 |

## Структура
```
src/
  components/   Header, Footer, Layout, PageShell, BookCard, BookListItem, BookCollection,
                BookCover, FavoriteButton, CatalogToolbar, GenreTabs, ViewToggle,
                BookForm, Field, ConfirmDialog, EmptyState, StatusBanner
  context/      BooksContext (глобальное состояние каталога, CRUD, синхронизация с API)
  services/     booksApi (Open Library REST API: поиск и обновление рейтингов)
  pages/        HomePage, CatalogPage, DiscoverPage, BookDetailsPage, BookFormPage,
                FavoritesPage, NotFoundPage
  hooks/        usePageTitle
  data/         books.js (12 стартовых книг), genres.js (10 жанров)
  utils/        bookForm.js (валидация), format.js, coverColors.js, genreTabs.js
```

## Реализованные возможности
- **REST API:** подключение к открытому каталогу Open Library (`https://openlibrary.org/search.json`) для онлайн-поиска книг (`/discover`) и обновления рейтингов по ISBN (`/catalog`).
- **Асинхронная загрузка:** `async/await`, `fetch`, таймаут и отмена устаревших запросов через `AbortController`.
- **Состояния интерфейса:** `loading` (индикатор загрузки), `error` (сообщение и кнопка «Повторить»), `success` (подтверждение и вывод данных), `empty` (пустой каталог или отсутствие совпадений).
- **Глобальное состояние (Context API):** `BooksProvider` и `useBooksContext()` объединяют список книг, счетчик избранного, CRUD-операции и статус API без передачи props через все страницы.
- **Хранение данных:** автоматическая запись изменений в `localStorage` (`book-catalog:books`).
- **Формы и валидация:** управляемая форма `BookForm`, проверка полей в `utils/bookForm.js`, фокус на первом ошибочном поле, `aria-invalid` и `aria-describedby`.
- **Адаптивность:** мобильное меню, одна колонка на узких экранах, проверка на ширинах 320px, 390px и 1280px.

## Публикация
1. Инициализируйте репозиторий и отправьте проект на GitHub:
   ```bash
   git init
   git add .
   git commit -m "Book catalog: practical works 1 and 2"
   git branch -M main
   git remote add origin https://github.com/<user>/<repo>.git
   git push -u origin main
   ```
2. Подключите репозиторий в Vercel или Netlify (команда сборки `npm run build`, выходная папка `dist`).
   Для клиентской маршрутизации React Router (`BrowserRouter`) в настройках хостинга включите fallback всех маршрутов на `index.html`.
   Для готовых файлов: в репозитории есть `public/_redirects` для Netlify и `vercel.json` для Vercel.

## Визуальный стиль и исследование
- Сиреневый фон `#c9c6fc`, белая «шторка» `#ffffff`, крупные заголовки `Inter Tight / Inter`, акценты `#0d0d12` и `#e8274b`.
- Переключатель «Карточки / Список» в каталоге реализует два варианта для исследовательского вопроса курсовой работы.
