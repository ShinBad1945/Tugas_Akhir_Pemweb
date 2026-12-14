// Penyimpanan lokal (localStorage) untuk watchlist dan riwayat dilihat
const KEYS = { watch: 'layar:watchlist', recent: 'layar:recent' };

function read(key) {
  try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* penyimpanan penuh/diblokir: abaikan */ }
}
const slim = (m) => ({
  id: m.id, title: m.title, poster_path: m.poster_path, backdrop_path: m.backdrop_path,
  vote_average: m.vote_average, release_date: m.release_date,
});

export const getWatchlist = () => read(KEYS.watch);
export const isInWatchlist = (id) => getWatchlist().some((m) => m.id === id);

// Mengembalikan true jika film ditambahkan, false jika dihapus
export function toggleWatchlist(movie) {
  const list = getWatchlist();
  const index = list.findIndex((m) => m.id === movie.id);
  if (index >= 0) list.splice(index, 1);
  else list.unshift(slim(movie));
  write(KEYS.watch, list);
  return index < 0;
}

export const getRecent = () => read(KEYS.recent);
export function addRecent(movie) {
  const list = getRecent().filter((m) => m.id !== movie.id);
  list.unshift(slim(movie));
  write(KEYS.recent, list.slice(0, 10));
}
