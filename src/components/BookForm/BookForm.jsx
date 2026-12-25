import { useState } from 'react';
import { GENRES } from '../../data/genres';
import { EMPTY_VALUES, DESCRIPTION_MAX, formValuesToBook, validateBook } from '../../utils/bookForm';
import BookCover from '../BookCover/BookCover';
import Field from '../Field/Field';
import styles from './BookForm.module.css';

// Управляемая форма с валидацией. Используется и для добавления, и для редактирования.
function BookForm({ initialValues = EMPTY_VALUES, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const errors = validateBook(values);
  const hasErrors = Object.keys(errors).length > 0;
  const errorFor = (name) => (touched[name] ? errors[name] : undefined);

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    setValues((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTouched(Object.fromEntries(Object.keys(values).map((key) => [key, true])));
    if (hasErrors) {
      const firstInvalid = Object.keys(errors)[0];
      document.getElementById(firstInvalid)?.focus();
      return;
    }
    onSubmit(formValuesToBook(values));
  };

  const inputProps = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: handleChange,
    onBlur: handleBlur,
    'aria-invalid': Boolean(errorFor(name)),
    'aria-describedby': errorFor(name) ? `${name}-error` : undefined,
  });

  return (
    <form className={styles.layout} onSubmit={handleSubmit} noValidate>
      <div className={styles.fields}>
        {submitted && hasErrors && (
          <p className={styles.summary} role="alert">Исправьте отмеченные поля, чтобы сохранить книгу.</p>
        )}

        <Field name="title" label="Название" required error={errorFor('title')}>
          <input className="input" type="text" autoComplete="off" {...inputProps('title')} />
        </Field>

        <Field name="author" label="Автор" required error={errorFor('author')}>
          <input className="input" type="text" autoComplete="off" {...inputProps('author')} />
        </Field>

        <div className={styles.row}>
          <Field name="genre" label="Жанр" required error={errorFor('genre')}>
            <select className="input" {...inputProps('genre')}>
              <option value="">Выберите жанр</option>
              {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </Field>
          <Field name="year" label="Год издания" required error={errorFor('year')}>
            <input className="input" type="number" inputMode="numeric" {...inputProps('year')} />
          </Field>
        </div>

        <div className={styles.row}>
          <Field name="pages" label="Страниц" required error={errorFor('pages')}>
            <input className="input" type="number" inputMode="numeric" {...inputProps('pages')} />
          </Field>
          <Field name="rating" label="Рейтинг (0–5)" error={errorFor('rating')} hint="Необязательно">
            <input className="input" type="number" step="0.1" inputMode="decimal" {...inputProps('rating')} />
          </Field>
        </div>

        <Field name="isbn" label="ISBN" error={errorFor('isbn')} hint="Необязательно: 10 или 13 цифр, дефисы допустимы">
          <input className="input" type="text" autoComplete="off" {...inputProps('isbn')} />
        </Field>

        <Field name="coverUrl" label="Ссылка на обложку" error={errorFor('coverUrl')} hint="Необязательно. Без ссылки обложка создаётся автоматически">
          <input className="input" type="url" autoComplete="off" placeholder="https://" {...inputProps('coverUrl')} />
        </Field>

        <Field
          name="description"
          label="Описание"
          required
          error={errorFor('description')}
          hint={`${values.description.trim().length} из ${DESCRIPTION_MAX} символов`}
        >
          <textarea className="input" rows={5} {...inputProps('description')} />
        </Field>

        <label className={styles.check}>
          <input type="checkbox" name="favorite" checked={values.favorite} onChange={handleChange} />
          Добавить в избранное
        </label>

        <div className={styles.actions}>
          <button type="submit" className="btn btn-primary">{submitLabel}</button>
          <button type="button" className="btn" onClick={onCancel}>Отмена</button>
        </div>
      </div>

      <aside className={styles.preview} aria-label="Предпросмотр обложки">
        <p className={styles.previewLabel}>Так книга будет выглядеть в каталоге</p>
        <BookCover
          key={values.coverUrl}
          book={{
            title: values.title.trim() || 'Название книги',
            author: values.author.trim() || 'Автор',
            coverUrl: values.coverUrl.trim(),
          }}
        />
      </aside>
    </form>
  );
}

export default BookForm;
