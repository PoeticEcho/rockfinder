import { acidObservation, magnetObservation } from './specimen-properties.mjs';
import { closeHardnessModal, showModal } from './dialogs.mjs';
import { FIELD_NOTES } from './field-notes.mjs';
import { MAX_TESTS, MINERALS } from './specimens.mjs';
import { state, saveProgress } from './state.mjs';
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function getRank(score) {
  if (score >= 1200) return '💎 전설의 광물 박사';
  if (score >= 700) return '🥇 수석 지질학자';
  if (score >= 300) return '🥈 현장 탐정';
  return '🥉 견습 탐정';
}

function isDarkColor(hex) {
  if (!hex || hex === 'transparent') return false;
  const c = hex.replace('#', '');
  if (c.length !== 6) return false;
  const r = parseInt(c.slice(0, 2), 16);
  const g = parseInt(c.slice(2, 4), 16);
  const b = parseInt(c.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) < 140;
}

function getCategoryStyle(cat) {
  if (cat === '화성암') return 'bg-rose-100 text-rose-800';
  if (cat === '퇴적암') return 'bg-amber-100 text-amber-800';
  if (cat === '변성암') return 'bg-indigo-100 text-indigo-800';
  return 'bg-teal-100 text-teal-800';
}

let statusTimeout = null;
function showStatusMsg(text) {
  const el = $('#status-msg');
  el.textContent = text;
  el.style.opacity = '1';
  if (statusTimeout) clearTimeout(statusTimeout);
  statusTimeout = setTimeout(() => { el.style.opacity = '0'; }, 2600);
}

export function discoveryProgress() {
  return `${state.discovered.size} / ${MINERALS.length}`;
}

function updateStartStats() {
  $('#start-discovered-count').textContent = discoveryProgress();
  $('#mode-advanced-count').textContent = `전체 표본 ${MINERALS.length}종`;
  $('#start-best-score').textContent = state.bestScore;
}

function updateHeaderStats() {
  $('#score-val').textContent = state.score;
  $('#streak-val').textContent = state.streak;
  $('#rank-badge').textContent = getRank(state.score);
  if (state.score > state.bestScore) {
    state.bestScore = state.score;
    saveProgress();
  }
}

function updateTestCounter() {
  if (state.mode === 'free') {
    $('#test-counter').textContent = '횟수 제한 없음';
    setToolsEnabled(true);
    return;
  }
  const left = Math.max(0, MAX_TESTS - state.testsCompleted);
  const el = $('#test-counter');
  el.textContent = `기회: ${left}회`;
  if (left <= 1) {
    el.className = 'bg-rose-100 text-rose-800 border border-rose-300 text-xs px-2.5 py-1 rounded-full font-extrabold';
  } else {
    el.className = 'bg-orange-100 text-orange-800 border border-orange-200 text-xs px-2.5 py-1 rounded-full font-extrabold';
  }
  setToolsEnabled(left > 0 && !state.roundSolved);
}

function setToolsEnabled(enabled) {
  $$('.tool-btn').forEach(btn => { btn.disabled = !enabled; });
  if (!enabled) closeHardnessModal();
}

function resetStreakButton() {
  const btn = $('#streak-btn');
  btn.style.backgroundColor = '';
  btn.style.color = '';
  btn.style.borderColor = '';
}

const NOTE_GUIDES = {
  magnify: ['색·모양·알갱이', '색이 비슷해도 결정 모양, 알갱이 크기, 구멍은 다를 수 있어요.', '겉모습이 비슷한 후보가 둘 이상이면 굳기나 조흔 결과도 확인해 보세요.'],
  hardness: ['도구와 긁힘 비교', '굳기는 긁힘에 얼마나 잘 버티는지 나타내요. 암석은 긁는 자리마다 굳기가 다를 수 있어요.', '어떤 도구에는 긁히고 어떤 도구에는 긁히지 않았나요? 두 결과 사이로 굳기 범위를 좁혀 보세요.'],
  acid: ['거품 관찰', '방해석 같은 탄산염 광물은 묽은 염산과 만나 눈에 보이는 거품을 낼 수 있어요. 방해석이 알갱이를 붙인 사암이나 역암도 거품이 날 수 있어요.', '반응이 비슷한 후보끼리는 결정과 알갱이 모양을 비교해 보세요.'],
  magnet: ['끌림 관찰', '자석에 끌리는 정도는 표본에 든 광물의 성질에 따라 달라요.', '자성 결과를 조흔색과 함께 확인하면 비슷하게 생긴 후보를 가르기 좋아요.'],
  hammer: ['깨진 면과 조각', '광물의 결정이 일정한 면을 따라 쪼개지는 성질을 벽개라고 해요. 셰일의 얇은 조각은 암석의 층을 따라 갈라져 생겨요.', '깨진 면이 평평한가요, 불규칙한가요? 납작하게 펴졌다면 조흔색도 확인해 보세요.'],
  streak: ['가루의 색', '조흔은 조흔판에 묻는 광물 가루의 색이에요. 표본 겉면과 색이 다를 수 있어요.', '겉빛과 가루 색을 비교해 보세요. 판에 흠집이 나면 표본 가루의 색을 확인하기 어려워요.']
};

function addLog(toolType, htmlText, hardnessSummary) {
  const labels = { magnify: '확대 관찰', hardness: '굳기 비교', acid: '염산', magnet: '자석', hammer: '망치', streak: '조흔판' };
  const m = state.currentMineral;
  const summary = {
    magnify: FIELD_NOTES[m.id][0],
    magnet: magnetObservation(m.magnetic),
    acid: acidObservation(m.acid),
    hammer: { cleavage: '반듯하게 쪼개짐', fracture: '불규칙하게 깨짐', malleable: '납작하게 펴짐', layered: '층을 따라 얇은 판으로 갈라짐' }[m.hammer_type],
    streak: state.clues.streak,
    hardness: hardnessSummary
  };
  const slot = $('#log-container').children[state.logCount];
  if (!slot && state.mode !== 'free') return;
  const [topic, meaning, nextQuestion] = NOTE_GUIDES[toolType];
  const card = document.createElement('button');
  card.className = 'clue-card';
  card.innerHTML = `<small>${labels[toolType]}</small><strong>${summary[toolType]}</strong><span>${topic}</span>`;
  card.setAttribute('aria-label', `${labels[toolType]} · ${summary[toolType]} · 자세히 보기`);
  card.addEventListener('click', () => showModal({
    title: labels[toolType],
    desc: `<b>관찰한 결과</b><br>${htmlText}`,
    extraHtml: `<div><b>이 결과의 의미</b><br>${meaning}</div><div><b>다른 단서와 연결하기</b><br>${nextQuestion}</div>`
  }));
  if (slot) slot.replaceWith(card);
  else $('#log-container').prepend(card);
  state.logCount++;
  state.clueTypes.add(toolType);
  $('#card-count').textContent = state.mode === 'free' ? `${state.logCount}회` : `${state.logCount} / ${MAX_TESTS}`;
  if (state.mode === 'free') {
    $('#clue-synthesis').textContent = '기록을 누르면 관찰 결과를 다시 볼 수 있어요.';
    return;
  }
  $('#clue-synthesis').textContent = state.clueTypes.size < 2
    ? '지금 단서와 맞는 후보가 여럿인가요? 다른 성질도 실험해 보세요.'
    : '어느 후보가 두 가지 이상의 단서에 맞나요? 결과와 어긋나는 후보부터 소거해 보세요.';
}

function updateClueStrip() {
  const { magnet, acid, streak } = state.clues;
  $('#hardness-range-label').textContent = state.hardnessEstimate !== null ? `약 ${state.hardnessEstimate}` : [state.hardnessMin !== null && `${state.hardnessMin} 초과`, state.hardnessMax !== null && `${state.hardnessMax} 미만`].filter(Boolean).join(' · ') || '실험 전';
  $('#clue-magnet').textContent = magnet === null ? '실험 전' : magnetObservation(magnet);
  $('#clue-acid').textContent = acid === null ? '실험 전' : acidObservation(acid);
  $('#clue-streak').textContent = streak ?? '실험 전';
}

export { $, $$, getRank, isDarkColor, getCategoryStyle, showStatusMsg, updateStartStats, updateHeaderStats, updateTestCounter, setToolsEnabled, resetStreakButton, addLog, updateClueStrip };
