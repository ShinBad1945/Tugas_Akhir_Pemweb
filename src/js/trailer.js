import { Modal } from 'bootstrap';
import { esc } from './ui.js';

export function playTrailer(key, title) {
  const modalEl = document.getElementById('trailer-modal');
  const frame = document.getElementById('trailer-frame');
  document.getElementById('trailer-title').textContent = `Trailer – ${title}`;
  frame.innerHTML = `<iframe src="https://www.youtube.com/embed/${encodeURIComponent(key)}?autoplay=1" title="Trailer ${esc(title)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;

  if (!modalEl.dataset.bound) {
    // Hentikan video saat modal ditutup
    modalEl.addEventListener('hidden.bs.modal', () => { frame.innerHTML = ''; });
    modalEl.dataset.bound = '1';
  }
  Modal.getOrCreateInstance(modalEl).show();
}
