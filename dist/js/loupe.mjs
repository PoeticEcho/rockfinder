import { state } from './state.mjs';
import { $ } from './ui.mjs';
function setupLoupeEvents() {
  const frame = $('#image-frame');
  const wrapper = $('#loupe-wrapper');
  const lens = $('#loupe-lens');

  function moveLoupe(clientX, clientY) {
    if (!state.loupeActive || !state.currentMineral) return;
    const rect = frame.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, clientY - rect.top));

    const zoom = 2.8;
    const wrapperW = wrapper.offsetWidth || (window.innerWidth >= 768 ? 350 : 270);
    const lensRadius = (wrapperW * 0.515) / 2;
    const imgEl = $('#mineral-image');
    const bgSrc = imgEl.currentSrc || state.currentMineral.img;
    const imageRatio = imgEl.naturalWidth / imgEl.naturalHeight || 1;
    const width = Math.min(rect.width, rect.height * imageRatio);
    const height = width / imageRatio;

    wrapper.style.display = 'block';
    wrapper.style.left = `${x}px`;
    wrapper.style.top = `${y}px`;
    lens.style.backgroundImage = `url('${bgSrc}')`;
    lens.style.backgroundSize = `${width * zoom}px ${height * zoom}px`;
    lens.style.backgroundPosition = `${(rect.width - width) * zoom / 2 - x * zoom + lensRadius}px ${(rect.height - height) * zoom / 2 - y * zoom + lensRadius}px`;
  }

  frame.addEventListener('mousemove', (e) => moveLoupe(e.clientX, e.clientY));
  frame.addEventListener('mouseleave', () => { wrapper.style.display = 'none'; });
  frame.addEventListener('touchstart', (e) => {
    if (!state.loupeActive) return;
    const t = e.touches[0];
    moveLoupe(t.clientX, t.clientY);
  }, { passive: true });
  frame.addEventListener('touchmove', (e) => {
    if (!state.loupeActive) return;
    const t = e.touches[0];
    moveLoupe(t.clientX, t.clientY);
  }, { passive: true });
  frame.addEventListener('touchend', () => { wrapper.style.display = 'none'; });
}

function setLoupeState(active) {
  state.loupeActive = active;
  const btn = $('#loupe-toggle-btn');
  btn.setAttribute('aria-pressed', String(active));
  const imgEl = $('#mineral-image');
  const label = $('#photo-clarity-label');
  const wrapper = $('#loupe-wrapper');

  if (!state.loupeUnlocked) {
    btn.classList.add('hidden');
    wrapper.style.display = 'none';
    return;
  }

  btn.classList.remove('hidden');
  if (active) {
    btn.textContent = '🔍 루페 ON';
    btn.className = 'text-xs font-bold bg-amber-400 text-amber-950 border border-amber-500 px-2.5 py-1 rounded-full transition';
    imgEl.style.filter = state.mode === 'free' ? 'none' : 'blur(2.5px)';
    label.textContent = '🔍 대형 루페로 표본 위를 문질러 2.8배 확대!';
  } else {
    btn.textContent = '🔍 루페 OFF';
    btn.className = 'text-xs font-bold bg-slate-100 text-slate-600 border border-slate-300 px-2.5 py-1 rounded-full transition';
    if (!state.roundSolved) imgEl.style.filter = state.mode === 'free' ? 'none' : 'blur(6px)';
    wrapper.style.display = 'none';
    label.textContent = '루페 꺼짐 (버튼으로 다시 켜기)';
  }
}

export { setupLoupeEvents, setLoupeState };
