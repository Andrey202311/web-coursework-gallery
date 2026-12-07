import axios from 'axios';

const sessionUrl = '/api/v1/session.php';
const paintingsUrl = '/api/v1/paintings.php';

export async function readSession(signal) {
  const { data } = await axios.get(sessionUrl, { signal });
  return data;
}

export async function signIn(password, token) {
  const { data } = await axios.post(sessionUrl, { password }, {
    headers: { 'X-CSRF-Token': token },
  });
  return data;
}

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

export async function deletePainting(id, token) {
  await axios.delete(paintingsUrl, {
    params: { id },
    headers: { 'X-CSRF-Token': token },
  });
}
