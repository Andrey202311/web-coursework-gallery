import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { deletePainting, readSession, savePainting, signIn, signOut } from '../api/admin.js';
import { loadPaintings } from '../api/paintings.js';
import PaintingForm from './PaintingForm.jsx';
import ManageContent from './ManageContent.jsx';

export default function Admin() {
  const [session, setSession] = useState(null);
  const [resource, setResource] = useState('paintings');
  const [catalog, setCatalog] = useState(null);
  const [editor, setEditor] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [sessionAttempt, setSessionAttempt] = useState(0);
  const [catalogAttempt, setCatalogAttempt] = useState(0);
  const [catalogError, setCatalogError] = useState(false);
  const listHeading = useRef(null);
  const editorWasOpen = useRef(false);
  const isAdmin = session?.admin === true;

  useEffect(() => {
    if (editorWasOpen.current && !editor) listHeading.current?.focus();
    editorWasOpen.current = editor !== null;
  }, [editor]);

  useEffect(() => {
    const controller = new AbortController();
    readSession(controller.signal).then(setSession).catch(() => {
      if (!controller.signal.aborted) setError('Не удалось проверить вход.');
    });
    return () => controller.abort();
  }, [sessionAttempt]);

  useEffect(() => {
    if (!isAdmin) return;
    const controller = new AbortController();
    setCatalogError(false);
    loadPaintings(controller.signal).then(setCatalog).catch(() => {
      if (!controller.signal.aborted) setCatalogError(true);
    });
    return () => controller.abort();
  }, [isAdmin, catalogAttempt]);

  async function run(action, fallback) {
    setBusy(true);
    setError('');
    setStatus('');
    try {
      await action();
    } catch (requestError) {
      setError(requestError.response?.data?.error ?? fallback);
      if (isAdmin && requestError.response?.status === 401) {
        clearWorkspace();
        setSession(null);
        setSessionAttempt((attempt) => attempt + 1);
      }
    } finally {
      setBusy(false);
    }
  }

  function clearWorkspace() {
    setCatalog(null);
    setCatalogError(false);
    setEditor(null);
    setPendingDelete(null);
  }

  function login(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    run(async () => setSession(await signIn(fields.get('login'), fields.get('password'), session.csrf)), 'Не удалось войти.');
  }

  function logout() {
    run(async () => {
      setSession(await signOut(session.csrf));
      clearWorkspace();
    }, 'Не удалось выйти.');
  }

  function openEditor(id) {
    run(async () => {
      const { painting } = await loadPaintings(undefined, id);
      setPendingDelete(null);
      setEditor(painting);
    }, 'Не удалось открыть карточку.');
  }

  function save(fields, id) {
    run(async () => {
      await savePainting(fields, session.csrf, id);
      setEditor(null);
      setStatus(id ? 'Изменения сохранены.' : 'Картина добавлена.');
      setCatalogAttempt((attempt) => attempt + 1);
    }, 'Не удалось сохранить картину.');
  }

  function remove() {
    run(async () => {
      await deletePainting(pendingDelete.id, session.csrf);
      setPendingDelete(null);
      setStatus('Картина удалена.');
      setCatalogAttempt((attempt) => attempt + 1);
    }, 'Не удалось удалить картину.');
  }

  return (
    <section className="admin">
      <header className="page-heading admin-heading">
        <h1>Управление галереей</h1>
        {isAdmin && <button className="button" type="button" onClick={logout} disabled={busy}>Выйти</button>}
      </header>
      {error && <p className="notice error" role="alert">{error}</p>}
      {status && <p className="notice" role="status">{status}</p>}
      {!session && (error ? (
        <button className="button" type="button" onClick={() => {
          setError('');
          setSessionAttempt((attempt) => attempt + 1);
        }}>Повторить</button>
      ) : <p role="status">Проверяем вход…</p>)}
      {session && !isAdmin && (
        <form className="admin-form login" onSubmit={login}>
          <label>Логин
            <input name="login" autoComplete="username" required />
          </label>
          <label>Пароль
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          <button className="button primary" disabled={busy}>{busy ? 'Входим…' : 'Войти'}</button>
        </form>
      )}
      {isAdmin && <div className="actions admin-tabs" aria-label="Разделы управления">
        {Object.entries({ paintings: 'Картины', sections: 'Разделы', artists: 'Художники', news: 'Новости', comments: 'Комментарии' })
          .map(([key, label]) => <button key={key} type="button" aria-pressed={resource === key}
            className={resource === key ? 'button primary' : 'button'} onClick={() => setResource(key)}>{label}</button>)}
      </div>}
      {isAdmin && resource !== 'paintings' && <ManageContent key={resource} resource={resource}
        token={session.csrf} paintings={catalog?.paintings ?? []}
        onChanged={() => setCatalogAttempt((attempt) => attempt + 1)} />}
      {isAdmin && resource === 'paintings' && catalogError && (
        <div className="notice">
          <p role="alert">Не удалось загрузить список картин.</p>
          <button className="button" type="button" disabled={busy}
            onClick={() => setCatalogAttempt((attempt) => attempt + 1)}>Обновить список</button>
        </div>
      )}
      {isAdmin && resource === 'paintings' && !catalog && !catalogError && <p role="status">Загружаем картины…</p>}
      {isAdmin && resource === 'paintings' && catalog && (editor ? (
        <PaintingForm key={editor.id ?? 'new'} painting={editor} sections={catalog.sections}
          busy={busy} onSave={save} onCancel={() => { setError(''); setEditor(null); }} />
      ) : (
        <>
          <div className="admin-toolbar">
            <h2 ref={listHeading} tabIndex={-1}>Картины</h2>
            <button type="button" className="button primary" disabled={busy} onClick={() => {
              setError(''); setStatus(''); setPendingDelete(null); setEditor({});
            }}>Добавить картину</button>
          </div>
          {pendingDelete && (
            <div className="notice">
              <p>Удалить картину «{pendingDelete.title}» вместе с её комментариями?</p>
              <div className="actions">
                <button className="button danger" type="button" disabled={busy} onClick={remove}>Удалить</button>
                <button className="button" type="button" disabled={busy} onClick={() => setPendingDelete(null)}>Отмена</button>
              </div>
            </div>
          )}
          {catalog.paintings.length === 0 && <p>В галерее пока нет картин.</p>}
          <ul className="admin-list">
            {catalog.paintings.map((item) => (
              <li key={item.id}>
                <img src={item.image} alt="" width="56" height="48" loading="lazy" />
                <div><strong>{item.title}</strong><span>{item.author}</span></div>
                <div className="actions">
                  <Link className="button" to={`/paintings/${item.id}#comments`}>Комментарии</Link>
                  <button className="button" type="button" disabled={busy} onClick={() => openEditor(item.id)}>Изменить</button>
                  <button className="button" type="button" disabled={busy} onClick={() => {
                    setStatus(''); setPendingDelete(item);
                  }}>Удалить</button>
                </div>
              </li>
            ))}
          </ul>
        </>
      ))}
    </section>
  );
}
