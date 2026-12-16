import { useEffect, useState } from 'react';
import axios from 'axios';

const fields = {
  artists: [['name', 'Имя'], ['about', 'О художнике', 'textarea']],
  news: [['title', 'Заголовок'], ['summary', 'Анонс'], ['body', 'Текст', 'textarea'],
    ['published_on', 'Дата', 'date'], ['painting_id', 'Картина', 'select']],
  sections: [['title', 'Название']],
  comments: [['author', 'Автор'], ['body', 'Комментарий', 'textarea']],
};

export default function ManageContent({ resource, token, paintings, onChanged }) {
  const [items, setItems] = useState(null);
  const [editor, setEditor] = useState(null);
  const [pending, setPending] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const url = '/api/v1/manage/index.php';

  useEffect(() => {
    const controller = new AbortController();
    axios.get(url, { params: { resource }, headers: { 'X-CSRF-Token': token }, signal: controller.signal })
      .then(({ data }) => setItems(data.items))
      .catch((failure) => {
        if (!controller.signal.aborted) setError(failure.response?.data?.error ?? 'Не удалось загрузить список.');
      });
    return () => controller.abort();
  }, [resource, token, revision]);

  async function change(method, id, data) {
    setBusy(true);
    setError('');
    try {
      await axios({ url, method, params: { resource, id }, data, headers: { 'X-CSRF-Token': token } });
      setEditor(null);
      setPending(null);
      setRevision((value) => value + 1);
      onChanged();
    } catch (failure) {
      setError(failure.response?.data?.error ?? 'Не удалось сохранить изменение.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      {error && <p role="alert" className="notice error">{error}</p>}
      {!items && !error && <p role="status">Загрузка…</p>}
      {editor ? (
        <form className="admin-form" onSubmit={(event) => {
          event.preventDefault();
          change(editor.id ? 'PATCH' : 'POST', editor.id, Object.fromEntries(new FormData(event.currentTarget)));
        }}>
          <fieldset disabled={busy}>
            {fields[resource].map(([key, label, type]) => (
              <div className="form-field" key={key}>
                <label htmlFor={'manage-' + key}>{label}</label>
                {type === 'textarea' ? <textarea id={'manage-' + key} name={key} defaultValue={editor[key] ?? ''} rows={4} />
                  : type === 'select' ? <select id={'manage-' + key} name={key} defaultValue={editor[key] ?? ''}>
                    <option value="">Без привязки</option>
                    {paintings.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
                  </select> : <input id={'manage-' + key} name={key} type={type ?? 'text'} defaultValue={editor[key] ?? ''} required />}
              </div>
            ))}
            <div className="actions">
              <button className="button primary">Сохранить</button>
              <button className="button" type="button" onClick={() => setEditor(null)}>Отмена</button>
            </div>
          </fieldset>
        </form>
      ) : items && (
        <>
          {resource !== 'comments' && <button className="button primary" disabled={busy}
            onClick={() => { setPending(null); setEditor({}); }}>Добавить запись</button>}
          {items.length === 0 && <p>Пока нет записей.</p>}
          <ul className="editorial-list">
            {items.map((item) => (
              <li key={item.id}>
                <strong>{item.name ?? item.title ?? item.author}</strong>
                {resource === 'comments' && <><p>{item.painting_title}</p><p>{item.body}</p></>}
                <div className="actions">
                  {pending === item.id ? (
                    <>
                      <span>Удалить эту запись?</span>
                      <button className="button danger" disabled={busy} onClick={() => change('DELETE', item.id)}>Подтвердить</button>
                      <button className="button" disabled={busy} onClick={() => setPending(null)}>Отмена</button>
                    </>
                  ) : (
                    <>
                      <button className="button" disabled={busy} onClick={() => { setPending(null); setEditor(item); }}>Изменить</button>
                      <button className="button danger" disabled={busy} onClick={() => setPending(item.id)}>Удалить</button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
