import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { loadPaintings } from '../api/paintings.js';

export default function Catalog() {
  const [catalog, setCatalog] = useState(null);
  const [error, setError] = useState('');
  const [params, setParams] = useSearchParams();
  const sectionId = params.get('section');

  useEffect(() => {
    // Загружаем содержимое каталога из MySQL через API.
    const controller = new AbortController();
    loadPaintings(controller.signal)
      .then(setCatalog)
      .catch(() => {
        if (!controller.signal.aborted) setError('Не удалось загрузить каталог.');
      });
    return () => controller.abort();
  }, []);

  const selected = catalog?.sections.find((section) => String(section.id) === sectionId);
  const paintings = catalog?.paintings.filter((item) => !selected || String(item.section_id) === sectionId);

  return (
    <>
      <section className="page-heading">
        <h1>Каталог картин</h1>
        <p>Живопись разных эпох и жанров</p>
      </section>
      {error && <p role="alert">{error}</p>}
      {!catalog && !error && <p role="status">Загружаем каталог…</p>}
      {catalog && (
        <div className="catalog">
          <aside className="sections" aria-labelledby="sections-heading">
            <h2 id="sections-heading">Разделы</h2>
            <button type="button" aria-pressed={!selected} onClick={() => setParams({})}>Все картины</button>
            {catalog.sections.map((section) => (
              <button
                key={section.id}
                type="button"
                aria-pressed={selected?.id === section.id}
                onClick={() => setParams({ section: section.id })}
              >
                {section.title}
              </button>
            ))}
          </aside>
          <section aria-label={selected?.title ?? 'Все картины'}>
            {paintings.length === 0 && <p>В этом разделе пока нет картин.</p>}
            <div className="painting-grid">
              {paintings.map((painting) => (
                <article className="card" key={painting.id}>
                  <Link
                    className="card__link"
                    to={{ pathname: '/paintings/' + painting.id, search: params.toString() }}
                    aria-labelledby={`painting-title-${painting.id}`}
                  >
                    <img src={painting.image} alt={painting.title} loading="lazy" />
                    <div className="card__body">
                      <p className="genre">{painting.genre}</p>
                      <h2 id={`painting-title-${painting.id}`}>{painting.title}</h2>
                      <p className="muted">{painting.author}, {painting.year}</p>
                      <p>{painting.short_text}</p>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
    </>
  );
}

