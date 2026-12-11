import { $, $$, updateStartStats } from './ui.mjs';
import { state, loadProgress } from './state.mjs';
import { SFX } from './audio.mjs';
import { startGame, clearTimer, setupNewQuiz, submitGuess, startFreeLab, resetFreeSpecimen, revealHint } from './game.mjs';
import { renderSuspectGrid } from './suspects.mjs';
import { setupLoupeEvents, setLoupeState } from './loupe.mjs';
import { closeModal, closeHardnessModal } from './dialogs.mjs';
import { switchTab, renderGuide, setMenuExpanded, showSpecimenDetails } from './guide.mjs';
import { MINERALS } from './specimens.mjs';
import { useCards } from './use-card-data.mjs';
import { initMohs10ModalButtons, setCompareSlot, updateComparePreview, runRelativeHardnessCompare } from './mohs.mjs';
import { useTool, runHardnessTest } from './experiments.mjs';
import { stopSong } from './science-songs.mjs';
import { clearExperimentEffects } from './experiment-effects.mjs';
import { setupSpeedQuiz } from './speed-quiz.mjs';
import { setupMiniLab } from './mini-lab.mjs';
import { setupCalciteDemo } from './optics.mjs';
function showAppFromHome() {
  $('#start-screen').classList.add('hidden');
  $('#app-screen').classList.remove('hidden');
  $('#app-screen').classList.add('flex');
}

function openStartView(view) {
  showAppFromHome();
  if (!state.currentMineral && view !== 'songs') setupNewQuiz();
  switchTab(view);
  $('#tab-' + view).focus({ preventScroll: true });
}

const spotlightCards = MINERALS.flatMap(specimen =>
  Object.values(useCards[specimen.id] ?? {})
    .filter(card => card.image)
    .map(card => ({ specimen, card }))
);
let activeSpotlight;

function refreshSpotlight() {
  const choices = spotlightCards.filter(example => example !== activeSpotlight);
  activeSpotlight = choices[Math.floor(Math.random() * choices.length)] ?? spotlightCards[0];
  if (!activeSpotlight) return;
  const { specimen, card } = activeSpotlight;
  $('#expedition-spotlight img').src = card.image;
  const shortName = specimen.name.split(' (')[0];
  $('#expedition-example-title').textContent = `${shortName} · ${card.title}`;
  $('#expedition-spotlight').hidden = false;
}

function setupExpeditionHome() {
  const modes = $('#expedition-modes');
  const activities = $('#expedition-activities');
  [[$('#expedition-investigate'), modes], [$('#expedition-lab'), activities]].forEach(([button, dialog]) => {
    button.addEventListener('click', () => {
      SFX.play('click');
      dialog.showModal();
    });
  });

  refreshSpotlight();
  $('#expedition-spotlight').addEventListener('click', () => {
    openStartView('guide');
    showSpecimenDetails(activeSpotlight.specimen, $('#tab-guide'));
  });

  $$('[data-start-mode]').forEach(button => {
    button.addEventListener('click', () => {
      modes.close();
      startGame(button.dataset.startMode);
      const focusTarget = $('#menu-toggle').getClientRects().length
        ? $('#menu-toggle')
        : $('#tab-lab');
      focusTarget.focus({ preventScroll: true });
    });
  });

  $$('[data-start-view]').forEach(button => {
    button.addEventListener('click', () => {
      if (activities.open) activities.close();
      const view = button.dataset.startView;
      if (view === 'free') {
        showAppFromHome();
        if (state.mode === 'free') switchTab('free');
        startFreeLab();
        $('#free-specimen').focus({ preventScroll: true });
      } else {
        openStartView(view);
      }
    });
  });
}

function init() {
  loadProgress();
  updateStartStats();
  setupLoupeEvents();

  initMohs10ModalButtons();
  setupExpeditionHome();
  setupSpeedQuiz();
  setupCalciteDemo();
  setupMiniLab(() => {
    $('#mini-lab').close();
    $('#expedition-activities').close();
    showAppFromHome();
    if (state.mode === 'free') switchTab('free');
    startFreeLab('calcite');
    $('#free-notes [data-calcite-toggle]').focus();
  });

  $('#tab-compare').addEventListener('click', () => switchTab('compare'));
  $('#cmp-select-a').addEventListener('change', updateComparePreview);
  $('#cmp-select-b').addEventListener('change', updateComparePreview);
  $('#run-compare-btn').addEventListener('click', runRelativeHardnessCompare);
  $('#slot-target-a').addEventListener('click', () => setCompareSlot('a'));
  $('#slot-target-b').addEventListener('click', () => setCompareSlot('b'));
  $$('.compare-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      const [idA, idB] = btn.dataset.preset.split(',');
      $('#cmp-select-a').value = idA;
      $('#cmp-select-b').value = idB;
      updateComparePreview();
      runRelativeHardnessCompare();
    });
  });

  // 모스 굳기 팝업 내 탭 전환
  $('#htab-everyday').addEventListener('click', () => {
    SFX.play('click');
    $('#hpanel-everyday').classList.remove('hidden');
    $('#hpanel-mohs10').classList.add('hidden');
    $('#htab-everyday').className = 'py-1.5 rounded-lg bg-sky-600 text-white shadow-sm transition';
    $('#htab-mohs10').className = 'py-1.5 rounded-lg text-slate-600 hover:text-slate-900 transition';
  });
  $('#htab-mohs10').addEventListener('click', () => {
    SFX.play('click');
    $('#hpanel-everyday').classList.add('hidden');
    $('#hpanel-mohs10').classList.remove('hidden');
    $('#htab-mohs10').className = 'py-1.5 rounded-lg bg-sky-600 text-white shadow-sm transition';
    $('#htab-everyday').className = 'py-1.5 rounded-lg text-slate-600 hover:text-slate-900 transition';
  });

  $('#tab-songs').addEventListener('click', () => switchTab('songs'));
  const openFreeLab = () => {
    if (state.mode === 'free' && state.currentMineral) switchTab('free');
    else startFreeLab();
  };
  $('#menu-toggle').addEventListener('click', event => {
    setMenuExpanded(event.currentTarget.getAttribute('aria-expanded') !== 'true');
  });
  $('#guide-catalog-btn').addEventListener('click', () => {
    switchTab('guide');
    $('#guide-free-btn').focus();
  });
  $('#guide-free-btn').addEventListener('click', openFreeLab);
  $('#free-specimen').addEventListener('change', () => startFreeLab());
  $('#reset-free-btn').addEventListener('click', resetFreeSpecimen);
  $('#hint-btn').addEventListener('click', revealHint);
  $('#show-suspects-btn').addEventListener('click', () => {
    const suspects = $('#panel-suspect');
    suspects.scrollIntoView({ block: 'start' });
    suspects.focus({ preventScroll: true });
  });

  $('#home-btn').addEventListener('click', () => {
    SFX.play('click');
    clearTimer();
    clearExperimentEffects();
    stopSong();
    updateStartStats();
    $('#app-screen').classList.add('hidden');
    $('#app-screen').classList.remove('flex');
    const home = $('#start-screen');
    home.classList.remove('hidden');
    refreshSpotlight();
    $('#expedition-title').focus({ preventScroll: true });
  });

  const openDetective = () => {
    if (state.mode === 'free' || !state.currentMineral) startGame('basic');
    else switchTab('lab');
  };
  $('#tab-lab').addEventListener('click', openDetective);
  $('#tab-guide').addEventListener('click', () => switchTab('guide'));
  $('#back-to-lab-btn').addEventListener('click', openDetective);

  $('#mute-btn').addEventListener('click', () => {
    SFX.muted = !SFX.muted;
    $('#mute-btn').textContent = SFX.muted ? '🔇' : '🔊';
    $('#mute-btn').setAttribute('aria-pressed', String(SFX.muted));
    $('#mute-btn').setAttribute('aria-label', SFX.muted ? '효과음 켜기' : '효과음 끄기');
  });

  $('#loupe-toggle-btn').addEventListener('click', () => {
    SFX.play('click');
    setLoupeState(!state.loupeActive);
  });

  $('#magnify-btn').addEventListener('click', () => useTool('magnify'));
  $('#hardness-btn').addEventListener('click', () => useTool('hardness'));
  $('#magnet-btn').addEventListener('click', () => useTool('magnet'));
  $('#acid-btn').addEventListener('click', () => useTool('acid'));
  $('#hammer-btn').addEventListener('click', () => useTool('hammer'));
  $('#streak-btn').addEventListener('click', () => useTool('streak'));

  function dismissLoupe(event) {
    if (state.loupeActive && !event.target.closest('#image-frame, #magnify-btn, #loupe-toggle-btn')) setLoupeState(false);
  }
  document.addEventListener('pointerdown', dismissLoupe, true);
  document.addEventListener('focusin', dismissLoupe, true);
  $('#close-hardness-btn').addEventListener('click', closeHardnessModal);
  $('#hardness-modal').addEventListener('click', (e) => {
    if (e.target === $('#hardness-modal')) closeHardnessModal();
  });
  $$('.hardness-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      runHardnessTest(btn.dataset.hname, parseFloat(btn.dataset.hval), btn.dataset.hkey);
    });
  });

  $('#reset-elim-btn').addEventListener('click', () => {
    SFX.play('click');
    state.eliminated.clear();
    renderSuspectGrid();
  });

  $('#submit-guess').addEventListener('click', submitGuess);
  $('#next-btn').addEventListener('click', () => {
    SFX.play('click');
    setupNewQuiz();
  });

  $('#modal-extra-box').addEventListener('click', event => {
    const specimen = event.target.closest('[data-free-specimen]');
    if (!specimen) return;
    closeModal();
    startFreeLab(specimen.dataset.freeSpecimen);
    switchTab('free');
    $('#free-specimen').focus();
  });
  $('#modal-close-btn').addEventListener('click', closeModal);
  $('#modal').addEventListener('click', (e) => {
    if (e.target === $('#modal')) closeModal();
  });
  $('#modal').addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeModal();
    } else if (event.key === 'Tab' && $('#modal-content').classList.contains('specimen-dialog')) {
      const controls = [...$$('#modal-content button, #modal-content select, #modal-content summary, #modal-content a[href]')]
        .filter(control => !control.disabled && control.getClientRects().length);
      const first = controls[0];
      const last = controls.at(-1);
      if (event.shiftKey && (document.activeElement === first || document.activeElement === $('#modal-photo-position'))) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  });

  $('#study-mode-toggle').addEventListener('change', renderGuide);
  $$('.guide-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      SFX.play('click');
      state.guideCategory = btn.dataset.cat;
      $$('.guide-filter-btn').forEach(b => {
        b.className = b === btn
          ? 'guide-filter-btn bg-slate-900 text-white text-xs font-bold px-3.5 py-1.5 rounded-full'
          : 'guide-filter-btn bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-bold px-3.5 py-1.5 rounded-full';
      });
      renderGuide();
    });
  });
}

window.addEventListener('DOMContentLoaded', init);
