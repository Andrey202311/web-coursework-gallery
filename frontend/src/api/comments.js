import axios from 'axios';

const url = '/api/v1/comments/index.php';

// Получает комментарии выбранной картины.
export async function loadComments(paintingId, signal) {
  const { data } = await axios.get(url, {
    params: { painting_id: paintingId },
    signal,
  });
  return data.comments;
}

// Передаёт имя и текст комментария в PHP API.
export async function addComment(paintingId, fields, token) {
  const { data } = await axios.post(url, fields, {
    params: { painting_id: paintingId },
    headers: { 'X-CSRF-Token': token },
  });
  return data.comment;
}

// Отправляет запрос администратора на удаление комментария.
export async function deleteComment(paintingId, id, token) {
  await axios.delete(url, {
    params: { painting_id: paintingId, id },
    headers: { 'X-CSRF-Token': token },
  });
}
