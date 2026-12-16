import axios from 'axios';

const sessionUrl = '/api/v1/session/index.php';
const paintingsUrl = '/api/v1/paintings/index.php';

// Загружает состояние сессии и токен для запросов на изменение данных.
export async function readSession(signal) {
  const { data } = await axios.get(sessionUrl, { signal });
  return data;
}

// Передаёт логин и пароль в PHP API и получает новую сессию.
export async function signIn(login, password, token) {
  const { data } = await axios.post(sessionUrl, { login, password }, {
    headers: { 'X-CSRF-Token': token },
  });
  return data;
}

// Завершает текущую сессию администратора.
export async function signOut(token) {
  const { data } = await axios.delete(sessionUrl, {
    headers: { 'X-CSRF-Token': token },
  });
  return data;
}

// Передаёт PHP поля формы и файл репродукции.
export async function savePainting(fields, token, id) {
  await axios.post(paintingsUrl, fields, {
    params: { id },
    headers: { 'X-CSRF-Token': token },
  });
}

// Отправляет запрос на удаление картины по её идентификатору.
export async function deletePainting(id, token) {
  await axios.delete(paintingsUrl, {
    params: { id },
    headers: { 'X-CSRF-Token': token },
  });
}
