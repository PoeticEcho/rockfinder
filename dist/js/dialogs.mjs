import { $ } from './ui.mjs';
import { makeFallbackSvg } from './specimens.mjs';

let modalCloseCallback = null;
let photoTimer;
let transitionTimer;
let photoPaused = false;

function setSpecimenNavigation(gallery) {
  const controls = $('#modal-photo-controls');
  controls.classList.toggle('hidden', !gallery);
  controls.onkeydown = gallery ? event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const neighbor = event.key === 'ArrowLeft' ? gallery.prev : gallery.next;
    neighbor?.open();
  } : null;
  if (!gallery) return;

  $('#modal-photo-position').textContent = gallery.name;
  for (const [direction, label] of [['prev', '이전 표본'], ['next', '다음 표본']]) {
    const button = $('#modal-photo-' + direction);
    const neighbor = gallery[direction];
    button.classList.toggle('hidden', !neighbor);
    button.onclick = neighbor?.open ?? null;
    button.querySelector('.specimen-nav-name').textContent = neighbor?.name ?? '';
    button.setAttribute('aria-label', neighbor ? `${label}: ${neighbor.name}` : label);
  }
}

function setModalPhoto(photo, photoBadge, title, gallery) {
  clearInterval(photoTimer);
  const wrap = $('#modal-photo-wrap');
  const pause = $('#modal-photo-pause');
  const frames = gallery?.photos ?? (photo ? [photo] : []);
  wrap.classList.toggle('hidden', frames.length === 0);
  pause.classList.toggle('hidden', frames.length < 2);
  pause.onclick = null;
  if (!frames.length) return;

  const image = $('#modal-photo');
  let index = 0;
  const render = () => {
    image.alt = gallery ? `${gallery.name} 표본 사진 ${index + 1}` : '표본 이미지';
    image.onerror = () => {
      image.onerror = null;
      image.src = photo && image.getAttribute('src') !== photo
        ? photo
        : makeFallbackSvg(title, '#475569', '#0f172a');
    };
    image.src = frames[index];
  };
  render();
  $('#modal-photo-badge').textContent = photoBadge;
  if (frames.length < 2) return;

  const updatePlayback = () => {
    clearInterval(photoTimer);
    pause.textContent = photoPaused ? '사진 순환 재생' : '사진 순환 멈춤';
    if (photoPaused) return;
    photoTimer = setInterval(() => {
      if (document.hidden) return;
      index = (index + 1) % frames.length;
      render();
    }, 4000);
  };
  pause.onclick = () => {
    photoPaused = !photoPaused;
    updatePlayback();
  };
  updatePlayback();
}

function showModal({ photo = null, gallery = null, photoBadge = '', icon = '', title = '', desc = '', extraHtml = '', borderClass = '', onClose = null }) {
  clearTimeout(transitionTimer);
  const modal = $('#modal');
  const alreadyOpen = !modal.classList.contains('hidden');
  if (!alreadyOpen) photoPaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  modalCloseCallback = onClose;
  const box = $('#modal-content');
  if (gallery) {
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'modal-title');
  } else {
    box.removeAttribute('role');
    box.removeAttribute('aria-modal');
    box.removeAttribute('aria-labelledby');
  }
  const visibility = alreadyOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0';
  box.className = `bg-white rounded-3xl shadow-2xl max-w-md w-full transform transition-all ${visibility} ${borderClass}`;

  setSpecimenNavigation(gallery);
  setModalPhoto(photo, photoBadge, title, gallery);
  $('#modal-icon').textContent = icon;
  $('#modal-title').textContent = title;
  $('#modal-desc').innerHTML = desc;

  const extra = $('#modal-extra-box');
  extra.innerHTML = extraHtml;
  extra.classList.toggle('hidden', !extraHtml);

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  $('#modal-scroll').scrollTop = 0;
  if (!alreadyOpen) {
    transitionTimer = setTimeout(() => {
      box.classList.remove('scale-95', 'opacity-0');
      box.classList.add('scale-100', 'opacity-100');
    }, 10);
  }
}

function closeModal() {
  clearInterval(photoTimer);
  clearTimeout(transitionTimer);
  const box = $('#modal-content');
  box.classList.remove('scale-100', 'opacity-100');
  box.classList.add('scale-95', 'opacity-0');
  transitionTimer = setTimeout(() => {
    $('#modal').classList.remove('flex');
    $('#modal').classList.add('hidden');
    const callback = modalCloseCallback;
    modalCloseCallback = null;
    callback?.();
  }, 180);
}

function openHardnessModal() {
  const m = $('#hardness-modal');
  const box = $('#hardness-modal-box');
  m.classList.remove('hidden');
  m.classList.add('flex');
  setTimeout(() => {
    box.classList.remove('scale-95', 'opacity-0');
    box.classList.add('scale-100', 'opacity-100');
  }, 10);
}

function closeHardnessModal() {
  const m = $('#hardness-modal');
  const box = $('#hardness-modal-box');
  if (!m || m.classList.contains('hidden')) return;
  box.classList.remove('scale-100', 'opacity-100');
  box.classList.add('scale-95', 'opacity-0');
  setTimeout(() => {
    m.classList.remove('flex');
    m.classList.add('hidden');
  }, 160);
}

export { showModal, closeModal, openHardnessModal, closeHardnessModal };
