import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { readSession } from '../api/admin.js';
import { addComment, deleteComment, loadComments } from '../api/comments.js';

export default function Comments({ paintingId }) {
  const { hash } = useLocation();
  const heading = useRef(null);
  const [comments, setComments] = useState(null);
  const [session, setSession] = useState(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([loadComments(paintingId, controller.signal), readSession(controller.signal)])
      .then(([list, currentSession]) => {
        setComments(list);
        setSession(currentSession);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError('Не удалось загрузить комментарии.');
      });
    return () => controller.abort();
  }, [paintingId, attempt]);

  useEffect(() => {
    if (hash === '#comments') heading.current?.focus();
  }, [hash]);

  function retry() {
    setError('');
    setAttempt((value) => value + 1);
  }

  // Отправляет форму и сразу показывает сохранённый комментарий.
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    setBusy(true);
    setError('');
    setStatus('');
    try {
      const comment = await addComment(paintingId, fields, session.csrf);
      setComments((list) => [comment, ...list]);
      form.reset();
      setStatus('Комментарий добавлен.');
    } catch (requestError) {
      setError(requestError.response?.data?.error ?? 'Не удалось отправить комментарий.');
    } finally {
      setBusy(false);
    }
  }

  // Удаляет комментарий из списка после подтверждения сервера.
  async function remove(id) {
    setBusy(true);
    setError('');
    setStatus('');
    try {
      await deleteComment(paintingId, id, session.csrf);
      setComments((list) => list.filter((comment) => comment.id !== id));
      setPendingDelete(null);
      setStatus('Комментарий удалён.');
    } catch (requestError) {
      setError(requestError.response?.data?.error ?? 'Не удалось удалить комментарий.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="comments" id="comments" aria-labelledby="comments-heading">
      <h2 id="comments-heading" ref={heading} tabIndex={-1}>Комментарии{comments && ` (${comments.length})`}</h2>
      {error && <p role="alert" className="notice error">{error}</p>}
      {status && <p role="status" className="notice">{status}</p>}
      {!comments && (error
        ? <button type="button" className="button" onClick={retry}>Повторить</button>
        : <p role="status">Загружаем комментарии…</p>)}
      {comments && session && (
        <>
          <form className="admin-form comment-form" onSubmit={submit}>
            <fieldset disabled={busy}>
              <label>Имя
                <input name="author" maxLength={80} required />
              </label>
              <label>Комментарий
                <textarea name="body" maxLength={1000} rows={3} required />
              </label>
              <button className="button primary" type="submit">Отправить комментарий</button>
            </fieldset>
          </form>
          {comments.length === 0 && <p className="muted">Пока нет комментариев.</p>}
          <ul className="comment-list">
            {comments.map((comment) => (
              <li key={comment.id}>
                <div className="comment-header">
                  <div>
                    <strong>{comment.author}</strong>
                    <time className="muted" dateTime={comment.created_at.replace(' ', 'T')}>
                      {comment.created_at.slice(0, 10).split('-').reverse().join('.')}
                    </time>
                  </div>
                  {session.admin && pendingDelete !== comment.id && (
                    <button type="button" className="button danger" disabled={busy}
                      aria-label={`Удалить комментарий пользователя ${comment.author}`}
                      onClick={() => { setStatus(''); setPendingDelete(comment.id); }}>Удалить</button>
                  )}
                </div>
                <p>{comment.body}</p>
                {session.admin && pendingDelete === comment.id && (
                  <div>
                    <p>Удалить этот комментарий?</p>
                    <div className="actions">
                      <button type="button" className="button danger" disabled={busy}
                        onClick={() => remove(comment.id)}>Удалить</button>
                      <button type="button" className="button" disabled={busy}
                        onClick={() => setPendingDelete(null)}>Отмена</button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
