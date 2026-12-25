import { Link } from 'react-router-dom';
import EmptyState from '../../components/EmptyState/EmptyState';
import PageShell from '../../components/PageShell/PageShell';
import usePageTitle from '../../hooks/usePageTitle';

function NotFoundPage({ title = 'Страница не найдена', text = 'Проверьте адрес или вернитесь в каталог.' }) {
  usePageTitle(title);
  return (
    <PageShell title={title} size="md">
      <EmptyState title="Здесь ничего нет" text={text}>
        <Link to="/catalog" className="btn btn-primary">Открыть каталог</Link>
        <Link to="/" className="btn">На главную</Link>
      </EmptyState>
    </PageShell>
  );
}

export default NotFoundPage;
