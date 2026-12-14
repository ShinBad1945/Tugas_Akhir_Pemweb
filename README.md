# Layar – Katalog Film

Tugas akhir Pemrograman Web. Aplikasi frontend katalog film bertema gelap (gaya dashboard) yang memakai **Bootstrap 5**, **HTML/CSS/JavaScript**, dan dijalankan dengan **Node.js (Vite)**. Data film berasal dari **TMDB API**.

## Fitur

- **Daftar film** per kategori: Populer, Sedang tayang, Rating tertinggi, Akan tayang, plus filter genre dan tombol "Muat lebih banyak".
- **Pencarian** judul film (tekan Enter atau otomatis setelah berhenti mengetik).
- **Detail film**: poster, rating, durasi, genre, sinopsis, sutradara, pemeran, trailer YouTube, dan film serupa.
- Tampilan responsif (ponsel sampai desktop), status memuat, pesan kosong, dan pesan error.

## Cara menjalankan

1. Pasang [Node.js](https://nodejs.org/) versi 18 atau lebih baru.
2. Daftar akun gratis di TMDB lalu ambil **API Key (v3)** di https://www.themoviedb.org/settings/api
3. Di folder proyek:

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
# buka .env lalu isi VITE_TMDB_API_KEY dengan API key Anda
npm run dev
```

Buka alamat yang muncul di terminal (biasanya http://localhost:5173).

Build untuk produksi: `npm run build` (hasil di folder `dist`), pratinjau dengan `npm run preview`.

## Struktur folder

```
index.html        halaman daftar + pencarian
detail.html       halaman detail film
src/js/api.js     pemanggilan TMDB API
src/js/ui.js      template kartu, skeleton, pesan status
src/js/main.js    logika halaman daftar dan pencarian
src/js/detail.js  logika halaman detail
src/css/style.css gaya kustom di atas Bootstrap
```

## Catatan

- File `.env` tidak ikut ke GitHub (sudah ada di `.gitignore`). Jangan unggah API key Anda.
- Jika dipublikasikan (Netlify/Vercel), isi variabel lingkungan `VITE_TMDB_API_KEY` di pengaturan layanan tersebut.

Data film oleh TMDB. Produk ini memakai TMDB API tetapi tidak didukung atau disertifikasi oleh TMDB.
