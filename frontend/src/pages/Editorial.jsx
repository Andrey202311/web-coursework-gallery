import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useParams } from 'react-router-dom';

const sections = {
  artists: { title: 'Художники', empty: 'В галерее пока нет художников.' },
  news: { title: 'Новости', empty: 'Пока нет публикаций.' },
};

function PublicationDate({ date }) {
  return <time className="muted" dateTime={date}>{date.split('-').reverse().join('.')}</time>;
}

export default function Editorial({ section }) {
  const { id } = useParams();
  const { title, empty } = sections[section];
  const path = '/' + section;
  const [result, setResult] = useState(null);
  const current = result?.id === id && result?.section === section ? result : null;

  useEffect(() => {
    const controller = new AbortController();
    axios.get('/api/v1/' + section + '/index.php', { params: { id }, signal: controller.signal })
      .then(({ data }) => setResult({ id, section, data }))
      .catch((error) => {
        if (controller.signal.aborted) return;
        const missing = [400, 404].includes(error.response?.status);
        setResult({ id, section, error: missing ? 'Страница не найдена.' : 'Не удалось загрузить данные.' });
      });
    return () => controller.abort();
  }, [id, section]);

  const item = current?.data?.item;
  const items = current?.data?.items;
  return (
    <div className="detail editorial">
      {id && <Link className="back-link" to={path}>{title}</Link>}
      {(!id || item || current?.error) && <h1>{item?.name ?? item?.title ?? title}</h1>}
      {!current && <p role="status">Загрузка…</p>}
      {current?.error && <p role="alert">{current.error}</p>}
      {items?.length === 0 && <p>{empty}</p>}
      {items?.length > 0 && (
        <ul className="editorial-list">
          {items.map((entry) => (
            <li key={entry.id}>
              {entry.published_on && <PublicationDate date={entry.published_on} />}
              <h2><Link to={path + '/' + entry.id}>{entry.name ?? entry.title}</Link></h2>
              {(entry.about ?? entry.summary) && <p>{entry.about ?? entry.summary}</p>}
            </li>
          ))}
        </ul>
      )}
      {item && section === 'artists' && (
        <>
          {item.about && <p>{item.about}</p>}
          <h2>Картины в галерее</h2>
          {item.paintings.length === 0 && <p>Пока нет картин этого художника.</p>}
          <div className="painting-grid">
            {item.paintings.map((painting) => (
              <article className="card" key={painting.id}>
                <Link className="card__link" to={'/paintings/' + painting.id}>
                  <img src={painting.image} alt="" loading="lazy" />
                  <div className="card__body">
                    <h2>{painting.title}</h2>
                    <p className="muted">{painting.year}</p>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </>
      )}
      {item && section === 'news' && (
        <article className="publication">
          <PublicationDate date={item.published_on} />
          <p>{item.body}</p>
          {item.painting_id && <Link to={'/paintings/' + item.painting_id}>{item.painting_title}</Link>}
        </article>
      )}
    </div>
  );
}
