import { hardnessLabel } from './specimen-properties.mjs';
import { specimenLearningHtml, volcanicTextureComparisonHtml } from './specimen-learning.mjs';
import { specimenImage } from './assets.mjs';
import { approvedVariants } from './specimen-variants.mjs';
import { $, discoveryProgress, getCategoryStyle } from './ui.mjs';
import { FIELD_NOTES } from './field-notes.mjs';
import { MINERALS } from './specimens.mjs';
import { state } from './state.mjs';
import { SFX } from './audio.mjs';
import { showModal } from './dialogs.mjs';
import { renderSongs, stopSong } from './science-songs.mjs';
import { renderCompareLab } from './mohs.mjs';
function fieldNotesFor(mineral) {
  const [trait, explanation, question] = FIELD_NOTES[mineral.id];
  const demo = mineral.id === 'calcite' ? `
    <details class="calcite-demo">
      <summary>결정을 글자 위에 올려 보기</summary>
      <div class="calcite-model" aria-label="암석이라는 글자가 서로 어긋나 두 번 보이는 복굴절 모식도">
        <span>암석</span><span aria-hidden="true">암석</span>
      </div>
      <p>복굴절을 설명하는 그림이에요. 실제 표본에서는 결정의 방향과 두께에 따라 글자가 다르게 보일 수 있어요.</p>
    </details>` : '';
  return `<div class="field-notes">
    <div><b>찾아볼 특징 · ${trait}</b><br>${explanation}</div>
    <div><b>탐정의 질문</b><br>${question}</div>
    ${demo}
  </div>`;
}

const guidePhotoOrder = new Map();

function specimenPhotos(mineral) {
  if (!guidePhotoOrder.has(mineral.id)) {
    const variants = approvedVariants[mineral.id] ?? [];
    const photos = variants.map(variant => specimenImage(`${mineral.id}-${variant}`));
    if (photos.length < 3) photos.push(mineral.img);
    const start = Math.floor(Math.random() * photos.length);
    guidePhotoOrder.set(mineral.id, [...photos.slice(start), ...photos.slice(0, start)]);
  }
  return guidePhotoOrder.get(mineral.id);
}

function guideSpecimens() {
  if (state.guideCategory === 'mohs') {
    return MINERALS.filter(m => m.mohsRank).sort((a, b) => a.mohsRank - b.mohsRank);
  }
  if (state.guideCategory === 'all') return MINERALS;
  return MINERALS.filter(m => m.category === state.guideCategory);
}

function isVisibleSpecimen(mineral) {
  return mineral.catalogAddition || $('#study-mode-toggle').checked || state.discovered.has(mineral.id);
}

const koreanName = mineral => mineral.name.split(' (')[0];
const comparisonPhoto = specimen => specimenImage(specimen.id + '-a');

export function showSpecimenDetails(mineral, returnFocus, firstPhoto) {
  const visibleSpecimens = guideSpecimens().filter(isVisibleSpecimen);
  const sequence = visibleSpecimens.includes(mineral)
    ? visibleSpecimens
    : MINERALS.filter(candidate => candidate === mineral || isVisibleSpecimen(candidate));

  function open(m, direction) {
    SFX.play('click');
    const index = sequence.indexOf(m);
    const neighbor = offset => {
      const candidate = sequence[index + offset];
      return candidate ? {
        name: koreanName(candidate),
        open: () => open(candidate, offset < 0 ? 'prev' : 'next')
      } : null;
    };

    const photos = specimenPhotos(m);
    const galleryPhotos = m === mineral && firstPhoto
      ? [firstPhoto, ...photos.filter(photo => photo !== firstPhoto)]
      : photos;

    showModal({
      photo: m.img,
      gallery: {
        name: koreanName(m),
        photos: galleryPhotos,
        prev: neighbor(-1),
        next: neighbor(1)
      },
      photoBadge: `#${m.catalogNumber} · ${m.category} (${m.subcat}) · ${hardnessLabel(m)}`,
      title: `${m.name} (${m.en})`,
      extraHtml: `
        <button type="button" class="learning-btn" data-free-specimen="${m.id}">이 표본 자유실험</button>
        ${specimenLearningHtml(m)}
        ${fieldNotesFor(m)}
      `,
      borderClass: 'border-4 border-teal-500 specimen-dialog',
      onClose: () => {
        if (!$('#guide-catalog').classList.contains('hidden')) returnFocus?.focus();
      }
    });

    const pressed = direction && $('#modal-photo-' + direction);
    const focusTarget = pressed && !pressed.classList.contains('hidden')
      ? pressed
      : $('#modal-photo-position');
    focusTarget.focus({ preventScroll: true });
  }

  open(mineral);
}

const igneousRows = [
  {
    type: '화산암', texture: '고운 바탕', cooling: '지표 부근에서 빨리 식음',
    specimens: [
      { id: 'rhyolite', clue: '연한 회색·분홍색 바탕' },
      { id: 'andesite', clue: '주로 회색 바탕' },
      { id: 'basalt', clue: '짙은 회색·검은색 바탕' }
    ]
  },
  {
    type: '심성암', texture: '굵은 알갱이', cooling: '땅속에서 천천히 식음',
    specimens: [
      { id: 'granite', clue: '밝은 알갱이가 많음' },
      { id: 'diorite', clue: '밝고 어두운 알갱이가 고루 섞임' },
      { id: 'gabbro', clue: '어두운 알갱이가 많음' }
    ]
  }
];

function renderIgneousComparison(list) {
  const section = $('#igneous-comparison');
  const isIgneous = state.guideCategory === '화성암';
  section.classList.toggle('hidden', !isIgneous);
  if (!isIgneous) return;

  const textureComparison = $('#volcanic-texture-comparison');
  if (!textureComparison.firstElementChild) textureComparison.innerHTML = volcanicTextureComparisonHtml();

  const body = $('#igneous-rows');
  body.innerHTML = igneousRows.map(({ type, texture, cooling, specimens }) => `
    <tr>
      <th scope="row"><strong>${type}</strong><span>${texture}</span><small>${cooling}</small></th>
      ${specimens.map(({ id, clue }) => {
        const specimen = list.find(candidate => candidate.id === id);
        if (!specimen || !isVisibleSpecimen(specimen)) {
          return '<td><span class="igneous-locked">미발견</span></td>';
        }
        return `<td>
          <button type="button" data-igneous-specimen="${id}">
            <img src="${comparisonPhoto(specimen)}" alt="" width="120" height="92" decoding="async">
            <strong>${specimen.name}</strong>
            <span>${clue}</span>
          </button>
        </td>`;
      }).join('')}
    </tr>`).join('');

  body.querySelectorAll('button').forEach(button => {
    const specimen = list.find(candidate => candidate.id === button.dataset.igneousSpecimen);
    button.addEventListener('click', () => showSpecimenDetails(specimen, button, comparisonPhoto(specimen)));
  });
}

function renderGuide() {
  $('#guide-progress-text').textContent = `${discoveryProgress()} 발견`;
  $('#guide-filters [data-cat="all"]').textContent = `전체 (${MINERALS.length})`;
  const list = guideSpecimens();
  renderIgneousComparison(list);

  const grid = $('#guide-grid');
  grid.innerHTML = '';

  list.forEach(m => {
    const unlocked = isVisibleSpecimen(m);
    const solved = state.discovered.has(m.id);

    const card = document.createElement('div');
    card.className = 'bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition cursor-pointer flex flex-col';

    const imgHtml = unlocked
      ? `<img src="${specimenPhotos(m)[0]}" alt="${m.name}" loading="lazy" decoding="async" referrerpolicy="no-referrer" class="w-full h-40 object-contain" />`
      : `<div class="w-full h-40 bg-slate-800 flex flex-col items-center justify-center text-slate-400 text-xs font-bold gap-1"><span class="text-3xl">🔒</span>미발견 표본</div>`;

    card.innerHTML = `
      <div class="relative">
        ${imgHtml}
        <span class="absolute top-2 left-2 text-[10px] font-extrabold px-2 py-0.5 rounded-full ${getCategoryStyle(m.category)}">#${m.catalogNumber} · ${m.category}</span>
        ${solved ? '<span class="absolute top-2 right-2 bg-emerald-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow">✅ 발견</span>' : ''}
      </div>
      <div class="p-3.5">
        <div class="guide-name">
          <h3 class="font-extrabold text-slate-900">${unlocked ? m.name : '미발견'}</h3>
          <span lang="en" class="text-[11px] text-slate-600">${unlocked ? m.en : ''}</span>
        </div>
        ${unlocked ? `<p class="guide-trait">${FIELD_NOTES[m.id][0]}</p>` : ''}
      </div>
    `;

    if (unlocked) {
      card.setAttribute('role', 'button');
      card.tabIndex = 0;
      card.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          card.click();
        }
      });
      card.addEventListener('click', () => showSpecimenDetails(m, card));
    }

    grid.appendChild(card);
  });
}

export function setMenuExpanded(expanded) {
  $('#app-screen').classList.toggle('menu-expanded', expanded);
  $('#menu-toggle').setAttribute('aria-expanded', String(expanded));
}

function switchTab(tab) {
  SFX.play('click');
  const lab = $('#lab-view');
  const guide = $('#guide-view');
  const experiment = $('#guide-experiment');
  const free = tab === 'free';
  const primaryTab = free ? 'guide' : tab;
  const activeView = { lab, guide, compare: $('#compare-view'), songs: $('#songs-view') };

  // Move the same controls into the guide so their event handlers and experiment state stay intact.
  if (free && lab.parentElement !== experiment) experiment.append(lab);
  if (!free && lab.parentElement === experiment) $('#lab-home').after(lab);
  lab.classList.toggle('free-mode', free);
  $('#guide-catalog').classList.toggle('hidden', free);
  experiment.classList.toggle('hidden', !free);
  for (const [name, view] of Object.entries(activeView)) {
    view.classList.toggle('hidden', name !== primaryTab && !(name === 'lab' && free));
    $('#tab-' + name).setAttribute('aria-current', name === primaryTab ? 'page' : 'false');
  }

  $('#app-screen').classList.toggle('exploring', state.mode === 'free');
  $('#app-screen').classList.toggle('detective-view', tab === 'lab');
  setMenuExpanded(false);
  if (tab === 'lab' && window.matchMedia('(max-width: 767px)').matches &&
      $('#app-menu').contains(document.activeElement)) $('#menu-toggle').focus();
  if (tab !== 'songs') stopSong();
  if (tab === 'songs') renderSongs();
  if (tab === 'guide') renderGuide();
  if (tab === 'compare') renderCompareLab();
}

export { switchTab, renderGuide };
