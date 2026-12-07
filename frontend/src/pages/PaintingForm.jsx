import { useEffect, useRef } from 'react';

const textFields = [
  ['title', 'Название', 160],
  ['author', 'Автор', 160],
  ['year', 'Год или период', 40],
  ['genre', 'Жанр', 100],
];

export default function PaintingForm({ painting, sections, busy, onSave, onCancel }) {
  const heading = useRef(null);

  useEffect(() => {
    heading.current?.focus();
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    onSave(new FormData(event.currentTarget), painting.id);
  }

  return (
    <form className="admin-form" onSubmit={handleSubmit} aria-labelledby="form-title">
      <h2 id="form-title" ref={heading} tabIndex={-1}>{painting.id ? 'Редактировать картину' : 'Добавить картину'}</h2>
      <fieldset disabled={busy}>
        <div className="form-grid">
          {textFields.map(([name, label, limit]) => (
            <label key={name}>{label}
              <input name={name} defaultValue={painting[name] ?? ''} maxLength={limit} required />
            </label>
          ))}
          <div className="form-field">
            <label htmlFor="painting-section">Раздел</label>
            <select id="painting-section" name="section_id" defaultValue={painting.section_id ?? ''} required>
              <option value="" disabled>Выберите раздел</option>
              {sections.map((section) => <option key={section.id} value={section.id}>{section.title}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="painting-image">Репродукция</label>
            <input id="painting-image" name="image" type="file" accept="image/jpeg,image/png,image/webp"
              aria-describedby="image-hint" required={!painting.id} />
            <small id="image-hint">{painting.id ? 'Без нового файла сохранится текущее изображение.' : 'JPEG, PNG или WebP, до 5 МБ.'}</small>
          </div>
        </div>
        {painting.image && <img className="form-preview" src={painting.image} alt="Текущее изображение" />}
        <label>Краткое описание
          <textarea name="short_text" defaultValue={painting.short_text ?? ''} rows="3" maxLength="500" required />
        </label>
        <label>Полное описание
          <textarea name="full_text" defaultValue={painting.full_text ?? ''} rows="7" maxLength="10000" required />
        </label>
        <div className="actions">
          <button className="button primary" type="submit">{busy ? 'Сохраняем…' : 'Сохранить'}</button>
          <button className="button" type="button" onClick={onCancel}>Отмена</button>
        </div>
      </fieldset>
    </form>
  );
}
