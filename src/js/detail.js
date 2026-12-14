import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '../css/style.css';
import 'bootstrap';
import { getMovieDetail } from './api.js';
import { esc, getYear, imageUrl, formatRuntime, findTrailer, movieCard, stateMessage } from './ui.js';
import { addRecent, isInWatchlist, toggleWatchlist } from './store.js';
import { playTrailer } from './trailer.js';

const root = document.getElementById('detail');

const formatDate = (date) =>
  date ? new Date(date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Belum ada';

function render(movie) {
  document.title = `${movie.title} – Layar`;
  addRecent(movie);

  const poster = imageUrl(movie.poster_path, 'w500');
  const backdrop = imageUrl(movie.backdrop_path, 'w1280');
  const director = (movie.credits?.crew || []).find((p) => p.job === 'Director');
  const cast = (movie.credits?.cast || []).slice(0, 12);
  const similar = (movie.similar?.results || []).slice(0, 6);
  const trailer = findTrailer(movie.videos);
  const saved = isInWatchlist(movie.id);

  root.innerHTML = `
    <section class="detail-hero" ${backdrop ? `style="--backdrop:url('${backdrop}')"` : ''}>
      <div class="container">
        <div class="row g-4 align-items-end">
          <div class="col-6 col-sm-5 col-md-4 col-lg-3">
            ${poster
              ? `<img class="detail-poster" src="${poster}" alt="Poster film ${esc(movie.title)}" />`
              : '<div class="detail-poster d-flex align-items-center justify-content-center text-center p-3">Poster belum tersedia</div>'}
          </div>
          <div class="col-md-8 col-lg-9">
            <h1 class="detail-title">${esc(movie.title)}</h1>
            ${movie.tagline ? `<p class="detail-tagline">${esc(movie.tagline)}</p>` : ''}
            <div class="detail-meta">
              <span class="score"><i class="bi bi-star-fill"></i> ${movie.vote_average ? movie.vote_average.toFixed(1) : '–'}</span>
              <span>${getYear(movie.release_date)}</span>
              <span>${formatRuntime(movie.runtime)}</span>
              <span>${movie.vote_count.toLocaleString('id-ID')} suara</span>
            </div>
            <div class="mb-3">${movie.genres.map((g) => `<span class="genre-chip">${esc(g.name)}</span>`).join('')}</div>
            <div class="hero-actions">
              ${trailer ? '<button id="play-trailer" class="btn btn-red btn-lg" type="button"><i class="bi bi-play-fill"></i> Tonton trailer</button>' : ''}
              <button id="watch-toggle" class="btn btn-ghost btn-lg" type="button"><i class="bi ${saved ? 'bi-bookmark-check-fill' : 'bi-bookmark-plus'}"></i> <span>${saved ? 'Ada di watchlist' : 'Tambah watchlist'}</span></button>
            </div>
            ${trailer ? '' : '<p class="mt-3 mb-0 opacity-75">Trailer belum tersedia.</p>'}
          </div>
        </div>
      </div>
    </section>

    <div class="container py-5">
      <div class="row g-5">
        <div class="col-lg-8">
          <h2 class="block-title">Sinopsis</h2>
          <p class="overview">${movie.overview ? esc(movie.overview) : 'Sinopsis dalam bahasa Indonesia belum tersedia untuk film ini.'}</p>
        </div>
        <div class="col-lg-4">
          <dl class="facts">
            <dt>Sutradara</dt><dd>${director ? esc(director.name) : 'Belum ada data'}</dd>
            <dt>Tanggal rilis</dt><dd>${formatDate(movie.release_date)}</dd>
            <dt>Status</dt><dd>${esc(movie.status || 'Belum ada data')}</dd>
            <dt>Bahasa asli</dt><dd>${esc((movie.original_language || '').toUpperCase())}</dd>
          </dl>
        </div>
      </div>

      ${cast.length ? `
        <h2 class="block-title mt-5 mb-3">Pemeran</h2>
        <div class="cast-row">
          ${cast.map((p) => {
            const photo = imageUrl(p.profile_path, 'w185');
            return `
              <div class="cast-item">
                ${photo ? `<img class="cast-photo" src="${photo}" alt="Foto ${esc(p.name)}" loading="lazy" />` : '<div class="cast-photo"></div>'}
                <p class="cast-name">${esc(p.name)}</p>
                <p class="cast-role">${esc(p.character || '')}</p>
              </div>`;
          }).join('')}
        </div>` : ''}

      ${similar.length ? `
        <h2 class="block-title mt-5 mb-3">Film serupa</h2>
        <div class="row row-cols-2 row-cols-md-3 row-cols-lg-6 g-3">${similar.map(movieCard).join('')}</div>` : ''}
    </div>`;

  if (trailer) document.getElementById('play-trailer').addEventListener('click', () => playTrailer(trailer.key, movie.title));
  document.getElementById('watch-toggle').addEventListener('click', (event) => {
    const added = toggleWatchlist(movie);
    const btn = event.currentTarget;
    btn.querySelector('i').className = `bi ${added ? 'bi-bookmark-check-fill' : 'bi-bookmark-plus'}`;
    btn.querySelector('span').textContent = added ? 'Ada di watchlist' : 'Tambah watchlist';
  });
}

async function init() {
  const id = new URLSearchParams(window.location.search).get('id');
  const back = '<p class="text-center mt-3"><a href="index.html">Kembali ke daftar film</a></p>';
  if (!id || !/^\d+$/.test(id)) {
    root.innerHTML = `<div class="container py-5">${stateMessage('Film tidak dipilih', 'Buka halaman ini dari daftar film agar detailnya muncul.')}${back}</div>`;
    return;
  }
  try {
    render(await getMovieDetail(id));
  } catch (error) {
    root.innerHTML = `<div class="container py-5">${stateMessage('Detail film tidak dapat dimuat', error.message)}${back}</div>`;
  }
}

init();
