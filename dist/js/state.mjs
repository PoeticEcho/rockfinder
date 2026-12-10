import { MINERALS, STORAGE_KEY } from './specimens.mjs';
const state = {
  mode: 'basic', // 'basic' | 'advanced' | 'timeattack'
  activeMinerals: [],
  recentSpecimens: [],
  wrongGuesses: 0,
  hintQueue: [],
  manualHintUsed: false,
  currentMineral: null,
  caseNum: 0,
  testsCompleted: 0,
  score: 0,
  bestScore: 0,
  streak: 0,
  discovered: new Set(),
  eliminated: new Set(),
  selectedGuessId: null,
  roundSolved: false,
  loupeUnlocked: false,
  loupeActive: false,
  hardnessEstimate: null,
  hardnessMin: null,
  hardnessMax: null,
  clues: { magnet: null, acid: null, streak: null },
  timeLeft: 90,
  timerId: null,
  guideCategory: 'all',
  logCount: 0,
  clueTypes: new Set()
};

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.discovered)) {
      const savedIds = new Set(parsed.discovered);
      state.discovered = new Set(MINERALS.filter(specimen => savedIds.has(specimen.id)).map(specimen => specimen.id));
    }
    if (typeof parsed.bestScore === 'number') state.bestScore = parsed.bestScore;
  } catch (e) {}
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      discovered: [...state.discovered],
      bestScore: state.bestScore
    }));
  } catch (e) {}
}

export { state, saveProgress, loadProgress };
