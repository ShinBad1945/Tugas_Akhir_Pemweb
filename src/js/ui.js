import { IMG_BASE } from './api.js';

// Mencegah HTML dari data API ikut dieksekusi (XSS)
export const esc = (text = '') =>
  String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const getYear = (date) => (date ? date.slice(0, 4) : 'Tahun belum ada');
export const imageUrl = (path, size) => (path ? `${IMG_BASE}/${size}${path}` : null);

export function formatRuntime(minutes) {
  if (!minutes) return 'Durasi belum ada';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h} j ${m} m` : `${m} m`;
}

export function findTrailer(videos) {
  const list = (videos?.results || []).filter((v) => v.site === 'YouTube');
  return list.find((v) => v.type === 'Trailer' && v.official) || list.find((v) => v.type === 'Trailer') || list[0];
}

export function movieCard(movie) {
  const src = imageUrl(movie.poster_path, 'w342');
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : null;
  return `
    <div class="col">
      <a class="movie-card" href="detail.html?id=${movie.id}">
        <div class="movie-poster">
          ${src
            ? `<img src="${src}" alt="Poster film ${esc(movie.title)}" loading="lazy" />`
            : '<div class="poster-empty">Poster belum tersedia</div>'}
          ${rating ? `<span class="rating-badge"><i class="bi bi-star-fill"></i> ${rating}</span>` : ''}
        </div>
        <h3 class="movie-title">${esc(movie.title)}</h3>
        <p class="movie-year">${getYear(movie.release_date)}</p>
      </a>
    </div>`;
}

// Kartu lebar (backdrop) untuk rak "Terakhir dilihat" / "Sedang tayang"
export function shelfCard(movie) {
  const src = imageUrl(movie.backdrop_path, 'w500') || imageUrl(movie.poster_path, 'w342');
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : null;
  return `
    <a class="shelf-card" href="detail.html?id=${movie.id}">
      ${src ? `<img src="${src}" alt="" loading="lazy" />` : ''}
      <span class="shelf-play" aria-hidden="true"><i class="bi bi-play-fill"></i></span>
      <span class="shelf-info">
        <strong>${esc(movie.title)}</strong>
        <small>${getYear(movie.release_date)}${rating ? ` · <i class="bi bi-star-fill"></i> ${rating}` : ''}</small>
      </span>
    </a>`;
}

export function skeletonCards(count = 10) {
  return Array.from({ length: count }, () => `
    <div class="col" aria-hidden="true">
      <div class="placeholder-glow">
        <span class="placeholder skeleton-poster"></span>
        <span class="placeholder col-10 mt-2"></span>
        <span class="placeholder col-4"></span>
      </div>
    </div>`).join('');
}

export const stateMessage = (title, text) => `
  <div class="state-box">
    <h3>${esc(title)}</h3>
    <p>${esc(text)}</p>
  </div>`;
