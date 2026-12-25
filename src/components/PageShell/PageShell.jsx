import { Link } from 'react-router-dom';
import styles from './PageShell.module.css';

// Общий каркас внутренних экранов: сиреневая шапка с крупным заголовком + белая «шторка».
// top — дополнительный блок под заголовком (поиск, вкладки), size="md" — заголовок поменьше.
function PageShell({ back, title, lead, actions, top, size = 'lg', children }) {
  return (
    <>
      <section className={styles.top}>
        <div className="container">
          {back && <Link to={back.to} className={styles.back}>‹ {back.label}</Link>}
          <div className={styles.head}>
            <div className={styles.titleBox}>
              <h1 className={size === 'md' ? `${styles.title} ${styles.md}` : styles.title}>{title}</h1>
              {lead && <p className={styles.lead}>{lead}</p>}
            </div>
            {actions}
          </div>
          {top && <div className={styles.extras}>{top}</div>}
        </div>
      </section>
      <section className="sheet">
        <div className="container">{children}</div>
      </section>
    </>
  );
}

export default PageShell;
