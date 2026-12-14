import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '../css/style.css';
import 'bootstrap';
import { Offcanvas } from 'bootstrap';
import { getMovies, searchMovies, discoverByGenre, discoverByCompany, getGenres, getMovieDetail } from './api.js';
import { esc, getYear, imageUrl, formatRuntime, findTrailer, movieCard, shelfCard, skeletonCards, stateMessage } from './ui.js';
import { getWatchlist, getRecent, toggleWatchlist, isInWatchlist } from './store.js';
import { playTrailer } from './trailer.js';

const CATEGORY_TITLES = {
  popular: 'Film populer',
  top_rated: 'Rating tertinggi',
  upcoming: 'Segera tayang',
  now_playing: 'Sedang tayang',
};

const MENU = [
  { label: 'Jelajah', icon: 'compass', view: 'category', value: 'popular' },
  { label: 'Rating tertinggi', icon: 'star', view: 'category', value: 'top_rated' },
  { label: 'Segera tayang', icon: 'calendar-event', view: 'category', value: 'upcoming' },
  { label: 'Sedang tayang', icon: 'play-circle', view: 'category', value: 'now_playing' },
];
const LIBRARY = [
  { label: 'Terakhir dilihat', icon: 'clock-history', view: 'recent' },
  { label: 'Watchlist', icon: 'bookmark', view: 'watchlist' },
];
const STUDIOS = [
  { id: 2, name: 'Disney' },
  { id: 420, name: 'Marvel Studios' },
  { id: 1, name: 'Lucasfilm' },
  { id: 3, name: 'Pixar' },
  { id: 174, name: 'Warner Bros.' },
  { id: 33, name: 'Universal' },
  { id: 10342, name: 'Studio Ghibli' },
];
// Genre yang ditampilkan sebagai pilihan cepat (ID TMDB)
const FAVORITE_GENRES = [28, 14, 35, 878, 18, 10749, 9648, 27, 16, 53];

const state = { view: 'category', category: 'popular', genre: null, genreName: '', company: null, companyName: '', query: '', page: 1, totalPages: 1, loading: false };

const $ = (id) => document.getElementById(id);
const el = {
  menus: document.querySelectorAll('.menu-nav'),
  form: $('search-form'), input: $('search-input'),
  hero: $('hero'), studios: $('studio-row'),
  shelfSection: $('shelf-section'), shelfTitle: $('shelf-title'), shelf: $('shelf'),
  listSection: $('list-section'), title: $('list-title'), clear: $('clear-search'),
  status: $('status'), grid: $('movie-grid'), more: $('load-more'),
  topMovies: $('top-movies'), seeAll: $('see-all'), pills: $('genre-pills'),
  watchBtn: $('watchlist-btn'), watchCount: $('watch-count'),
};

/* ---------- Menu sidebar ---------- */
const isActive = (item) => state.view === item.view && (!item.value || state.category === item.value);

function menuItem(item) {
  return `<button type="button" class="menu-item ${isActive(item) ? 'active' : ''}" data-view="${item.view}" ${item.value ? `data-value="${item.value}"` : ''}>
    <i class="bi bi-${item.icon}" aria-hidden="true"></i><span>${item.label}</span></button>`;
}

function renderMenu() {
  const html = `
    <p class="menu-label">Menu</p>${MENU.map(menuItem).join('')}
    <p class="menu-label">Koleksi</p>${LIBRARY.map(menuItem).join('')}`;
  el.menus.forEach((nav) => { nav.innerHTML = html; });
}

/* ---------- Navigasi & pemuatan daftar ---------- */
function headingText() {
  switch (state.view) {
    case 'search': return `Hasil pencarian “${state.query}”`;
    case 'genre': return `Genre ${state.genreName}`;
    case 'company': return `Film ${state.companyName}`;
    case 'recent': return 'Terakhir dilihat';
    case 'watchlist': return 'Watchlist saya';
    default: return CATEGORY_TITLES[state.category];
  }
}

function go(view, value, { scroll = true } = {}) {
  state.view = view;
  state.query = '';
  el.input.value = '';
  if (view === 'category') state.category = value;
  if (view === 'genre') { state.genre = value.id; state.genreName = value.name; }
  if (view === 'company') { state.company = value.id; state.companyName = value.name; }
  load(true);
  if (scroll) el.listSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function fetchPage() {
  if (state.view === 'search') return searchMovies(state.query, state.page);
  if (state.view === 'genre') return discoverByGenre(state.genre, state.page);
  if (state.view === 'company') return discoverByCompany(state.company, state.page);
  return getMovies(state.category, state.page);
}

function renderLocalView() {
  const list = state.view === 'recent' ? getRecent() : getWatchlist();
  if (list.length === 0) {
    el.status.innerHTML = stateMessage(
      state.view === 'recent' ? 'Belum ada film yang dilihat' : 'Watchlist masih kosong',
      state.view === 'recent'
        ? 'Buka detail sebuah film, nanti film itu muncul di sini.'
        : 'Tekan "Tambah watchlist" di halaman film untuk menyimpannya di sini.'
    );
    return;
  }
  el.grid.innerHTML = list.map(movieCard).join('');
}

async function load(reset = false) {
  if (reset) {
    state.page = 1;
    el.status.innerHTML = '';
    el.title.textContent = headingText();
    el.clear.classList.toggle('d-none', state.view !== 'search');
    el.more.classList.add('d-none');
    renderMenu();
    if (state.view === 'recent' || state.view === 'watchlist') {
      el.grid.innerHTML = '';
      renderLocalView();
      return;
    }
    el.grid.innerHTML = skeletonCards();
  }
  if (state.loading) return;
  state.loading = true;
  el.more.disabled = true;

  try {
    const data = await fetchPage();
    state.totalPages = Math.min(data.total_pages, 500);
    if (reset) el.grid.innerHTML = '';
    if (reset && data.results.length === 0) {
      el.status.innerHTML = stateMessage('Film tidak ditemukan', 'Coba kata kunci lain, periksa ejaan judulnya, atau pilih kategori di sidebar.');
    } else {
      el.grid.insertAdjacentHTML('beforeend', data.results.map(movieCard).join(''));
    }
    el.more.classList.toggle('d-none', state.page >= state.totalPages);
  } catch (error) {
    el.grid.innerHTML = '';
    el.status.innerHTML = stateMessage('Data film tidak dapat dimuat', error.message);
    el.more.classList.add('d-none');
  } finally {
    state.loading = false;
    el.more.disabled = false;
  }
}

/* ---------- Pencarian ---------- */
let debounceTimer;
function runSearch(raw) {
  const query = raw.trim();
  if (query === state.query) return;
  if (query) {
    state.query = query;
    state.view = 'search';
  } else {
    state.query = '';
    state.view = 'category';
  }
  load(true);
}
el.form.addEventListener('submit', (event) => {
  event.preventDefault();
  clearTimeout(debounceTimer);
  runSearch(el.input.value);
  el.listSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
el.input.addEventListener('input', () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => runSearch(el.input.value), 500);
});
el.clear.addEventListener('click', () => { el.input.value = ''; runSearch(''); });
el.more.addEventListener('click', () => { state.page += 1; load(false); });

/* ---------- Klik menu, studio, genre, pintasan ---------- */
document.addEventListener('click', (event) => {
  const menu = event.target.closest('.menu-item');
  if (menu) {
    go(menu.dataset.view, menu.dataset.value);
    const canvas = document.getElementById('menu-offcanvas');
    Offcanvas.getInstance(canvas)?.hide();
    return;
  }
  const studio = event.target.closest('[data-company]');
  if (studio) return go('company', { id: studio.dataset.company, name: studio.dataset.name });

  const pill = event.target.closest('[data-genre]');
  if (pill) return go('genre', { id: pill.dataset.genre, name: pill.dataset.name });

  const nav = event.target.closest('[data-nav]');
  if (nav) {
    if (nav.dataset.nav === 'popular') return go('category', 'popular');
    if (nav.dataset.nav === 'animation') return go('genre', { id: 16, name: 'Animasi' });
    if (nav.dataset.nav === 'genres') return document.getElementById('genres-section').scrollIntoView({ behavior: 'smooth' });
  }
});
el.seeAll.addEventListener('click', () => go('category', 'top_rated'));
el.watchBtn.addEventListener('click', () => go('watchlist'));

function updateWatchCount() {
  el.watchCount.textContent = getWatchlist().length;
}

/* ---------- Hero film unggulan ---------- */
function renderHero(movie) {
  const backdrop = imageUrl(movie.backdrop_path, 'w1280');
  const trailer = findTrailer(movie.videos);
  const genres = movie.genres.slice(0, 3).map((g) => g.name);
  const saved = isInWatchlist(movie.id);

  el.hero.style.setProperty('--hero', backdrop ? `url('${backdrop}')` : 'none');
  el.hero.innerHTML = `
    <div class="hero-body">
      ${genres[0] ? `<span class="chip">${esc(genres[0])}</span>` : ''}
      <h1 class="hero-title">${esc(movie.title)}</h1>
      <p class="hero-meta">${getYear(movie.release_date)} · ${formatRuntime(movie.runtime)}${genres.length ? ` · ${esc(genres.join(', '))}` : ''}</p>
      <p class="hero-overview">${esc(movie.overview || '')}</p>
      <div class="hero-actions">
        ${trailer ? '<button id="hero-trailer" class="btn btn-red" type="button"><i class="bi bi-play-fill"></i> Tonton trailer</button>' : ''}
        <button id="hero-watch" class="btn btn-ghost" type="button"><i class="bi ${saved ? 'bi-bookmark-check-fill' : 'bi-bookmark-plus'}"></i> <span>${saved ? 'Ada di watchlist' : 'Tambah watchlist'}</span></button>
        <a class="btn btn-ghost" href="detail.html?id=${movie.id}">Lihat detail</a>
      </div>
    </div>`;

  if (trailer) $('hero-trailer').addEventListener('click', () => playTrailer(trailer.key, movie.title));
  $('hero-watch').addEventListener('click', (event) => {
    const added = toggleWatchlist(movie);
    const btn = event.currentTarget;
    btn.querySelector('i').className = `bi ${added ? 'bi-bookmark-check-fill' : 'bi-bookmark-plus'}`;
    btn.querySelector('span').textContent = added ? 'Ada di watchlist' : 'Tambah watchlist';
    updateWatchCount();
    if (state.view === 'watchlist') load(true);
  });
}

async function initHero() {
  try {
    const { results } = await getMovies('popular');
    const pick = results.find((m) => m.backdrop_path) || results[0];
    renderHero(await getMovieDetail(pick.id));
  } catch {
    el.hero.classList.add('d-none'); // pesan error ditampilkan oleh daftar film
  }
}

/* ---------- Studio ---------- */
el.studios.innerHTML = STUDIOS
  .map((s) => `<button type="button" class="studio-tile" data-company="${s.id}" data-name="${esc(s.name)}">${esc(s.name)}</button>`)
  .join('');

/* ---------- Rak "Terakhir dilihat" ---------- */
async function renderShelf() {
  let items = getRecent();
  let title = 'Terakhir dilihat';
  if (items.length === 0) {
    try { items = (await getMovies('now_playing')).results.slice(0, 10); } catch { items = []; }
    title = 'Sedang tayang di bioskop';
  }
  if (items.length === 0) return;
  el.shelfTitle.textContent = title;
  el.shelf.innerHTML = items.map(shelfCard).join('');
  el.shelfSection.classList.remove('d-none');
}

/* ---------- Kolom kanan ---------- */
async function renderSide() {
  try {
    const [{ genres }, top] = await Promise.all([getGenres(), getMovies('top_rated')]);
    const names = Object.fromEntries(genres.map((g) => [g.id, g.name]));

    el.topMovies.innerHTML = top.results.slice(0, 3).map((m) => {
      const poster = imageUrl(m.poster_path, 'w154');
      const genreText = m.genre_ids.slice(0, 2).map((id) => names[id]).filter(Boolean).join(' • ');
      return `
        <a class="top-item" href="detail.html?id=${m.id}">
          ${poster ? `<img src="${poster}" alt="Poster film ${esc(m.title)}" loading="lazy" />` : '<span class="top-noimg"></span>'}
          <span class="top-info">
            <strong>${esc(m.title)}</strong>
            <small>${esc(genreText)}</small>
            <span class="top-rating"><i class="bi bi-star-fill"></i> ${m.vote_average.toFixed(1)}</span>
          </span>
        </a>`;
    }).join('');

    el.pills.innerHTML = FAVORITE_GENRES
      .filter((id) => names[id])
      .map((id) => `<button type="button" class="genre-pill" data-genre="${id}" data-name="${esc(names[id])}">${esc(names[id])}</button>`)
      .join('');
  } catch {
    el.topMovies.innerHTML = '<p class="text-secondary small">Daftar belum bisa dimuat.</p>';
  }
}

/* ---------- Mulai ---------- */
renderMenu();
updateWatchCount();
load(true);
initHero();
renderShelf();
renderSide();
