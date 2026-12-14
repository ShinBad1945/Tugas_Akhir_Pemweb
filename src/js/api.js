// Pembungkus TMDB API (https://developer.themoviedb.org/docs)
const BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

export const IMG_BASE = 'https://image.tmdb.org/t/p';

async function request(path, params = {}) {
  if (!API_KEY || API_KEY === 'isi_api_key_di_sini') {
    throw new Error('API key TMDB belum diisi. Salin .env.example menjadi .env, isi VITE_TMDB_API_KEY, lalu jalankan ulang npm run dev.');
  }

  const url = new URL(BASE_URL + path);
  url.searchParams.set('api_key', API_KEY);
  url.searchParams.set('language', 'id-ID');
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') url.searchParams.set(key, value);
  });

  let response;
  try {
    response = await fetch(url);
  } catch {
    throw new Error('Tidak bisa terhubung ke server. Periksa koneksi internet Anda.');
  }
  if (response.status === 401) throw new Error('API key TMDB tidak valid.');
  if (!response.ok) throw new Error(`Gagal memuat data (kode ${response.status}).`);
  return response.json();
}

// category: popular | now_playing | top_rated | upcoming
export const getMovies = (category, page = 1) => request(`/movie/${category}`, { page, region: 'ID' });

export const searchMovies = (query, page = 1) =>
  request('/search/movie', { query, page, include_adult: false });

export const discoverByGenre = (genreId, page = 1) =>
  request('/discover/movie', { with_genres: genreId, sort_by: 'popularity.desc', page, include_adult: false });

export const getGenres = () => request('/genre/movie/list');

export const getMovieDetail = (id) =>
  request(`/movie/${id}`, {
    append_to_response: 'credits,videos,similar',
    include_video_language: 'id,en,null',
  });

export const discoverByCompany = (companyId, page = 1) =>
  request('/discover/movie', { with_companies: companyId, sort_by: 'popularity.desc', page, include_adult: false });
