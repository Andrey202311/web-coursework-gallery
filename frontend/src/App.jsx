import { useEffect, useRef } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import Catalog from './pages/Catalog.jsx';
import Painting from './pages/Painting.jsx';
import Admin from './pages/Admin.jsx';
import Editorial from './pages/Editorial.jsx';

export default function App() {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  const mainContent = useRef(null);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    mainContent.current?.focus();
  }, [pathname]);

  return (
    <>
      <header className="site-header">
        <div className="wrapper site-header__inner">
          <Link className="site-title" to="/">Картинная галерея</Link>
          <nav aria-label="Основное меню">
            <Link to="/">Картины</Link>
            <Link to="/artists">Художники</Link>
            <Link to="/news">Новости</Link>
            <Link to="/admin">Управление</Link>
          </nav>
        </div>
      </header>
      <main className="wrapper site-main" ref={mainContent} tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Catalog />} />
          <Route path="/paintings/:id" element={<Painting />} />
          <Route path="/artists/:id?" element={<Editorial section="artists" />} />
          <Route path="/news/:id?" element={<Editorial section="news" />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={
            <section className="page-heading">
              <h1>Страница не найдена</h1>
              <Link to="/">Вернуться в каталог</Link>
            </section>
          } />
        </Routes>
      </main>
    </>
  );
}

