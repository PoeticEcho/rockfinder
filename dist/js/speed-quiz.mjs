import { SFX } from './audio.mjs';
import { shuffled } from './hints.mjs';
import { SPEED_QUESTIONS } from './speed-questions.mjs';

const ROUND_LENGTH = 10;
const QUIZ_HISTORY_KEY = 'geology_speed_quiz_v1';
const questionIds = new Set(SPEED_QUESTIONS.map(question => question.id));

export function pickSpeedRound(seen, previousAnswer, random = Math.random) {
  const remaining = shuffled(SPEED_QUESTIONS.filter(question => !seen.has(question.id)), random);
  const round = [];
  for (const question of remaining) {
    // One clue per answer in a round, even when several prompts target that specimen.
    if (round.some(chosen => chosen.answer === question.answer)) continue;
    if (!round.length && question.answer === previousAnswer &&
        remaining.some(other => other.answer !== previousAnswer)) continue;
    round.push(question);
    if (round.length === ROUND_LENGTH) break;
  }
  return round;
}

function loadQuizHistory() {
  try {
    const history = JSON.parse(localStorage.getItem(QUIZ_HISTORY_KEY));
    if (Array.isArray(history?.seen)) {
      return {
        seen: new Set(history.seen.filter(id => questionIds.has(id))),
        previousAnswer: history.previousAnswer ?? null
      };
    }
  } catch {
    // The quiz can still avoid repeats during this visit if storage is unavailable.
  }
  return { seen: new Set(), previousAnswer: null };
}

export function setupSpeedQuiz() {
  const dialog = document.querySelector('#speed-quiz');
  const find = selector => dialog.querySelector(selector);
  const play = find('#speed-play');
  const prompt = find('#speed-prompt');
  const meter = find('#speed-progress');
  const mascot = find('#speed-mascot');
  const status = find('#speed-status');
  const choices = [...dialog.querySelectorAll('#speed-choices button')];
  const hintButton = find('#speed-hint-toggle');
  const hint = find('#speed-hint');
  const summary = find('#speed-summary');
  const newRoundButton = find('#speed-new-round');
  const review = find('#speed-review');
  const history = loadQuizHistory();
  let round = [];
  let position = 0;
  let firstTry = 0;
  let missed = false;
  let locked = false;
  let advanceTimer;

  function recordQuestion(question) {
    history.seen.add(question.id);
    history.previousAnswer = question.answer;
    try {
      localStorage.setItem(QUIZ_HISTORY_KEY, JSON.stringify({
        seen: [...history.seen], previousAnswer: history.previousAnswer
      }));
    } catch {
      // In-memory history stays available.
    }
  }

  function showQuestion() {
    review.hidden = true;
    if (position === round.length) {
      play.hidden = true;
      summary.hidden = false;
      find('#speed-result').textContent = `${round.length}문제를 풀었어요. 한 번에 맞힌 문제는 ${firstTry}개예요.`;
      newRoundButton.textContent = history.seen.size === SPEED_QUESTIONS.length ? '문제 다시 섞기' : '다음 라운드';
      find('#speed-result-title').focus();
      return;
    }

    const question = round[position];
    recordQuestion(question);
    missed = false;
    locked = false;
    mascot.getAnimations().forEach(animation => animation.cancel());
    delete mascot.dataset.mood;
    prompt.textContent = question.prompt;
    find('#speed-position').textContent = `${position + 1} / ${round.length} 문제`;
    find('#speed-first-try').textContent = `한 번에 정답 ${firstTry}`;
    meter.max = round.length;
    meter.value = position;
    const answers = shuffled([question.answer, question.alternative]);
    choices.forEach((button, index) => {
      button.textContent = answers[index];
      button.disabled = false;
      delete button.dataset.result;
    });
    hintButton.disabled = false;
    hintButton.setAttribute('aria-expanded', 'false');
    hint.hidden = true;
    hint.textContent = question.hint;
    status.textContent = '';
    prompt.focus({ preventScroll: true });
  }

  function beginRound() {
    clearTimeout(advanceTimer);
    if (history.seen.size === SPEED_QUESTIONS.length) history.seen.clear();
    round = pickSpeedRound(history.seen, history.previousAnswer);
    position = 0;
    firstTry = 0;
    play.hidden = false;
    summary.hidden = true;
    showQuestion();
  }

  function react(mood) {
    mascot.dataset.mood = mood;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    mascot.getAnimations().forEach(animation => animation.cancel());
    mascot.animate(mood === 'wrong'
      ? [{ rotate: '0deg' }, { rotate: '-15deg' }, { rotate: '14deg' }, { rotate: '-9deg' }, { rotate: '0deg' }]
      : [{ translate: '0 0' }, { translate: '0 -6px' }, { translate: '0 0' }],
    { duration: 420, easing: 'ease-in-out' });
  }

  choices.forEach(button => button.addEventListener('click', () => {
    if (locked) return;
    const question = round[position];
    if (button.textContent !== question.answer) {
      missed = true;
      button.dataset.result = 'wrong';
      button.disabled = true;
      status.textContent = '아직 아니에요. 한 번 더!';
      SFX.play('incorrect');
      react('wrong');
      choices.find(choice => choice !== button).focus({ preventScroll: true });
      return;
    }
    locked = true;
    firstTry += Number(!missed);
    button.dataset.result = 'correct';
    choices.forEach(choice => { choice.disabled = true; });
    hintButton.disabled = true;
    meter.value = position + 1;
    find('#speed-first-try').textContent = `한 번에 정답 ${firstTry}`;
    find('#speed-review-title').textContent = `정답 · ${question.answer}`;
    find('#speed-review-explanation').textContent = question.explanation;
    review.hidden = false;
    status.textContent = '정답! 다음 문제로 넘어가요.';
    SFX.play('correct');
    react('correct');
    advanceTimer = setTimeout(() => {
      position++;
      showQuestion();
    }, 900);
  }));

  hintButton.addEventListener('click', () => {
    hint.hidden = !hint.hidden;
    hintButton.setAttribute('aria-expanded', String(!hint.hidden));
  });
  newRoundButton.addEventListener('click', beginRound);
  dialog.addEventListener('close', () => clearTimeout(advanceTimer));
  document.querySelectorAll('[data-open-speed-quiz]').forEach(button => {
    button.addEventListener('click', () => {
      SFX.play('click');
      dialog.showModal();
      beginRound();
    });
  });
}
