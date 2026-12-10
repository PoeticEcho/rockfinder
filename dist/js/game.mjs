import { hardnessLabel } from './specimen-properties.mjs';
import { specimenLearning, specimenLearningHtml } from './specimen-learning.mjs';
import { $, getRank, setToolsEnabled, showStatusMsg, updateHeaderStats, updateTestCounter, updateClueStrip, resetStreakButton } from './ui.mjs';
import { MINERALS, MAX_TESTS, makeFallbackSvg } from './specimens.mjs';
import { HINTS, shuffled, nextSpecimen } from './hints.mjs';
import { state, saveProgress } from './state.mjs';
import { SFX } from './audio.mjs';
import { renderSuspectGrid } from './suspects.mjs';
import { switchTab } from './guide.mjs';
import { closeHardnessModal, showModal } from './dialogs.mjs';
import { clearExperimentEffects } from './experiment-effects.mjs';
import { selectSpecimenVariant } from './specimen-variants.mjs';
function clearTimer() {
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

function startTimer() {
  clearTimer();
  state.timeLeft = 90;
  const badge = $('#timer-badge');
  badge.classList.remove('hidden');
  badge.textContent = `⏱️ ${state.timeLeft}s`;

  state.timerId = setInterval(() => {
    state.timeLeft--;
    badge.textContent = `⏱️ ${state.timeLeft}s`;
    if (state.timeLeft <= 0) {
      clearTimer();
      setToolsEnabled(false);
      $('#submit-guess').disabled = true;
      showModal({
        icon: '⏱️',
        title: '타임어택 종료!',
        desc: `총 <b>${state.score}점</b>을 달성했어요! (최고 연속 정답: ${state.streak})`,
        extraHtml: `<div><b>현재 계급:</b> ${getRank(state.score)}</div><div>다시 도전하거나 수석 탐정 모드로 실력을 키워보세요!</div>`,
        borderClass: 'border-4 border-amber-400',
        onClose: () => startGame('timeattack')
      });
    }
  }, 1000);
}

function startGame(mode) {
  SFX.play('click');
  clearTimer();
  state.mode = mode;
  state.score = 0;
  state.streak = 0;
  state.caseNum = 0;
  state.recentSpecimens = [];

  $('#start-screen').classList.add('hidden');
  $('#app-screen').classList.remove('hidden');
  $('#app-screen').classList.add('flex');
  switchTab(mode === 'free' ? 'free' : 'lab');

  const badge = $('#mode-badge');
  if (mode === 'basic') {
    badge.textContent = '🌱 초급 탐정 (10종)';
    $('#timer-badge').classList.add('hidden');
  } else if (mode === 'mohs') {
    badge.textContent = '📏 모스 굳기 10종 마스터';
    $('#timer-badge').classList.add('hidden');
  } else if (mode === 'advanced') {
    badge.textContent = `🕵️‍♀️ 수석 탐정 (전체 ${MINERALS.length}종)`;
    $('#timer-badge').classList.add('hidden');
  } else if (mode === 'free') {
    badge.textContent = '자유실험';
    $('#timer-badge').classList.add('hidden');
  } else {
    badge.textContent = '⏱️ 스피드 챌린지';
    startTimer();
  }

  updateHeaderStats();
  if (mode !== 'free') setupNewQuiz();
}

function setupNewQuiz() {
  const candidates = state.mode === 'basic'
    ? MINERALS.filter(m => m.difficulty === 'basic')
    : state.mode === 'mohs'
      ? MINERALS.filter(m => m.mohsRank)
      : MINERALS;

  state.activeMinerals = shuffled(candidates);
  const mineral = nextSpecimen(candidates, state.recentSpecimens);
  state.recentSpecimens = [...state.recentSpecimens, mineral.id].slice(-9);
  state.caseNum++;
  prepareSpecimen(mineral);
  renderSuspectGrid();
}

function prepareSpecimen(mineral) {
  if (!mineral.variant) mineral = selectSpecimenVariant(mineral);
  const free = state.mode === 'free';
  state.currentMineral = mineral;
  state.wrongGuesses = 0;
  state.manualHintUsed = false;
  state.hintQueue = free ? [] : shuffled(HINTS[mineral.id] ?? [mineral.logs.magnify, `이 표본이 속한 분류 · ${mineral.subcat}`]);
  $('#case-hints').replaceChildren();
  $('#hint-btn').disabled = false;
  state.testsCompleted = 0;
  state.eliminated.clear();
  state.selectedGuessId = null;
  state.roundSolved = false;
  state.loupeUnlocked = false;
  state.loupeActive = false;
  state.hardnessMin = null;
  state.hardnessEstimate = null;
  state.hardnessMax = null;
  state.clues = { magnet: null, acid: null, streak: null };

  $('#lab-results').scrollTop = 0;
  $('#case-number').textContent = free ? '실험 표본' : `사건 #${state.caseNum}`;
  $('#selected-guess-label').textContent = '아직 선택 안 함';
  $('#next-btn').classList.add('hidden');
  $('#submit-guess').classList.remove('hidden');
  $('#submit-guess').disabled = false;
  closeHardnessModal();
  clearExperimentEffects();
  $('#loupe-wrapper').style.display = 'none';
  $('#loupe-toggle-btn').classList.add('hidden');
  $('#photo-clarity-label').textContent = free ? mineral.name : '흐림 모드 (돋보기로 관찰!)';

  const imgEl = $('#mineral-image');
  imgEl.onerror = () => {
    imgEl.onerror = null;
    imgEl.src = makeFallbackSvg('미스터리 표본', state.currentMineral.fallbackColors[0], state.currentMineral.fallbackColors[1]);
  };
  imgEl.src = state.currentMineral.img;
  imgEl.style.filter = free ? 'none' : 'blur(11px)';
  imgEl.alt = free ? mineral.name : '미스터리 지질 표본';
  imgEl.style.transform = 'scale(1)';

  state.logCount = 0;
  state.clueTypes.clear();
  $('#clue-synthesis').textContent = '한 가지 성질을 살펴보고, 다른 실험에서 얻은 단서와 맞춰 보세요.';
  $('#case-marks').replaceChildren();
  $('#card-count').textContent = free ? '0회' : '0 / 5';
  $('#log-container').innerHTML = Array.from({length: free ? 0 : MAX_TESTS}, (_, i) =>
    `<div class="empty-clue"><small>단서 ${i+1}</small><span>미수집</span></div>`).join('');

  resetStreakButton();
  updateTestCounter();
  updateClueStrip();
}

function startFreeLab(specimenId) {
  if (state.mode !== 'free') startGame('free');
  const select = $('#free-specimen');
  if (!select.options.length) {
    MINERALS.forEach(m => select.add(new Option(`#${m.catalogNumber} ${m.name} · ${m.category}`, m.id)));
  }
  if (specimenId) select.value = specimenId;
  const mineral = MINERALS.find(m => m.id === select.value) ?? MINERALS[0];
  prepareSpecimen(mineral);
  $('#free-notes').innerHTML = `<h3>${mineral.name} <small lang="en">${mineral.en}</small></h3>
    ${specimenLearningHtml(mineral)}
    <p class="free-safety">화면 속 모의실험이에요. 실제 망치·염산 실험은 집에서 따라 하지 마세요.</p>`;
}

export function resetFreeSpecimen() {
  if (state.mode === 'free' && state.currentMineral) prepareSpecimen(state.currentMineral);
}

function revealHint() {
  if (state.mode === 'free' || state.roundSolved || state.manualHintUsed) return;
  state.manualHintUsed = true;
  $('#hint-btn').disabled = true;
  showNextHint();
}

function showNextHint() {
  const hint = state.hintQueue.shift();
  if (!hint) return '';

  const entry = document.createElement('li');
  entry.textContent = hint;
  $('#case-hints').append(entry);
  return hint;
}

function submitGuess() {
  if (state.mode === 'free' || state.roundSolved) return;
  if (!state.selectedGuessId) {
    showStatusMsg('🕵️‍♂️ 먼저 용의자 보드에서 암석/광물 카드를 클릭하세요!');
    return;
  }

  const m = state.currentMineral;
  const isCorrect = state.selectedGuessId === m.id;

  if (isCorrect) {
    SFX.play('correct');
    state.roundSolved = true;
    state.streak++;
    const remainingBonus = state.clueTypes.size >= 2 ? Math.max(0, MAX_TESTS - state.testsCompleted) * 20 : 0;
    const streakBonus = (state.streak - 1) * 15;
    const gained = 100 + remainingBonus + streakBonus;
    state.score += gained;

    if (state.mode === 'timeattack') {
      state.timeLeft = Math.min(120, state.timeLeft + 10);
      $('#timer-badge').textContent = `⏱️ ${state.timeLeft}s`;
    }

    const newlyFound = !state.discovered.has(m.id);
    state.discovered.add(m.id);
    saveProgress();
    updateHeaderStats();

    // 원본 고화질 공개
    const imgEl = $('#mineral-image');
    imgEl.style.filter = 'blur(0px)';
    $('#photo-clarity-label').textContent = `✅ 정답 공개: ${m.name} (${m.en})`;
    setToolsEnabled(false);
    $('#hint-btn').disabled = true;
    $('#submit-guess').classList.add('hidden');
    $('#next-btn').classList.remove('hidden');

    showModal({
      photo: m.img,
      photoBadge: `${m.category} · ${m.subcat} · ${hardnessLabel(m)}`,
      icon: newlyFound ? '🌟' : '🎉',
      title: `정답! ${m.name} (${m.en})`,
      desc: `${m.correctAnswer}`,
      extraHtml: `
        <div class="font-extrabold text-teal-800">+${gained}점 획득! <span class="font-normal text-slate-500">(기본 100 + 실험 보너스 ${remainingBonus} + 콤보 ${streakBonus})</span></div>
        ${state.clueTypes.size < 2 ? '<div>서로 다른 실험에서 얻은 단서 두 가지로 추리하면 남은 실험 기회를 보너스 점수로 받을 수 있어요.</div>' : ''}
        ${newlyFound ? '<div class="text-amber-700 font-bold">📚 지질 도감에 새 표본이 등록되었어요!</div>' : ''}
        <div><b>🌍 생활 속 활용:</b> ${m.realWorld}</div>
        <div><b>🔎 헷갈리는 돌 비교:</b> ${specimenLearning[m.id].compare}</div>
      `,
      borderClass: 'border-4 border-emerald-500'
    });
  } else {
    SFX.play('incorrect');
    state.wrongGuesses++;
    const newHint = [6, 10].includes(state.wrongGuesses) ? showNextHint() : '';
    state.streak = 0;
    updateHeaderStats();

    const guessed = MINERALS.find(x => x.id === state.selectedGuessId);
    // 틀린 후보는 자동 소거 처리해 추리를 돕기
    state.eliminated.add(state.selectedGuessId);
    state.selectedGuessId = null;
    $('#selected-guess-label').textContent = '다시 선택해보세요';
    renderSuspectGrid();

    showModal({
      icon: '🤔',
      title: '아쉬워요! 다시 추리해볼까요?',
      desc: `<b>${guessed ? guessed.name : '선택한 표본'}</b>은(는) 아니에요. 방금 고른 후보는 보드에서 자동으로 소거했어요!`,
      extraHtml: `${newHint ? `<p><b>추가 힌트</b> ${newHint}</p>` : ''}<div><b>다시 살펴보기</b> · 단서 수첩에서 후보와 맞는 결과와 맞지 않는 결과를 찾아보세요.</div>`,
      borderClass: 'border-4 border-rose-400'
    });
  }
}

export { startGame, setupNewQuiz, clearTimer, submitGuess, startFreeLab, revealHint };
