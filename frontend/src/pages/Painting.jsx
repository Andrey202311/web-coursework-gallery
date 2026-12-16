import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { loadPaintings } from '../api/paintings.js';
import Comments from './Comments.jsx';

export default function Painting() {
  const { id } = useParams();
  const { search } = useLocation();
  const [result, setResult] = useState(null);

  useEffect(() => {
    // Запрашиваем подробности при переходе на страницу картины.
    const controller = new AbortController();
    loadPaintings(controller.signal, id)
      .then(({ painting }) => setResult({ id, painting }))
      .catch((error) => {
        if (controller.signal.aborted) return;
        const missing = [400, 404].includes(error.response?.status);
        setResult({ id, error: missing ? 'Картина не найдена.' : 'Не удалось загрузить картину.' });
      });
    return () => controller.abort();
  }, [id]);

  const current = result?.id === id ? result : null;
  const painting = current?.painting;

  return (
    <div className="detail">
      <Link className="back-link" to={{ pathname: '/', search }}>← К каталогу</Link>
      {!current && <p role="status">Загружаем картину…</p>}
      {current?.error && <p role="alert">{current.error}</p>}
      {painting && (
        <article>
          <header>
            <p className="genre">{painting.genre}</p>
            <h1>{painting.title}</h1>
            <p className="muted">
              {painting.artist_id
                ? <Link to={'/artists/' + painting.artist_id}>{painting.author}</Link>
                : painting.author}, {painting.year}
            </p>
          </header>
          <figure><img src={painting.image} alt={painting.title} /></figure>
          <section aria-labelledby="about">
            <h2 id="about">О картине</h2>
            <p>{painting.full_text}</p>
          </section>
          <Comments key={painting.id} paintingId={painting.id} />
        </article>
      )}
    </div>
  );
}

