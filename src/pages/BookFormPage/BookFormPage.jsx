import { useNavigate, useParams } from 'react-router-dom';
import BookForm from '../../components/BookForm/BookForm';
import PageShell from '../../components/PageShell/PageShell';
import NotFoundPage from '../NotFoundPage/NotFoundPage';
import { useBooksContext } from '../../context/BooksContext';
import { EMPTY_VALUES, bookToFormValues } from '../../utils/bookForm';
import usePageTitle from '../../hooks/usePageTitle';

// Один экран для двух режимов: /books/new (Create) и /books/:id/edit (Update).
function BookFormPage() {
  const { books, addBook, updateBook } = useBooksContext();
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const book = isEdit ? books.find((b) => b.id === id) : null;

  usePageTitle(isEdit ? 'Редактирование книги' : 'Новая книга');

  if (isEdit && !book) {
    return <NotFoundPage title="Книга не найдена" text="Возможно, она была удалена." />;
  }

  const handleSubmit = (data) => {
    if (isEdit) {
      updateBook(id, data);
      navigate(`/books/${id}`);
    } else {
      const newId = addBook(data);
      navigate(`/books/${newId}`);
    }
  };

  const backTo = isEdit ? `/books/${id}` : '/catalog';

  return (
    <PageShell
      size="md"
      back={{ to: backTo, label: isEdit ? 'К книге' : 'Каталог' }}
      title={isEdit ? 'Редактирование книги' : 'Новая книга'}
    >
      <BookForm
        key={id ?? 'new'}
        initialValues={isEdit ? bookToFormValues(book) : EMPTY_VALUES}
        submitLabel={isEdit ? 'Сохранить изменения' : 'Добавить книгу'}
        onSubmit={handleSubmit}
        onCancel={() => navigate(backTo)}
      />
    </PageShell>
  );
}

export default BookFormPage;
