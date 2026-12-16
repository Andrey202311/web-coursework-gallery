import axios from 'axios';

// Получает каталог и разделы либо сведения об одной картине.
export async function loadPaintings(signal, id) {
  const { data } = await axios.get('/api/v1/paintings/index.php', {
    params: { id },
    signal,
  });
  return data;
}

