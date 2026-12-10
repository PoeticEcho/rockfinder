import { SFX } from './audio.mjs';
import { state } from './state.mjs';
import { $, getCategoryStyle } from './ui.mjs';
function renderSuspectGrid() {
  const grid = $('#suspect-grid');
  grid.innerHTML = '';
  const sorted = [...state.activeMinerals].sort((a, b) => Number(state.eliminated.has(a.id)) - Number(state.eliminated.has(b.id)));

  sorted.forEach(m => {
    const isElim = state.eliminated.has(m.id);
    const isSel = state.selectedGuessId === m.id;

    const card = document.createElement('div');
    card.className = 'candidate' + (isElim ? ' eliminated' : isSel ? ' selected' : '');
    card.innerHTML = `<button class="pick" aria-pressed="${isSel}" aria-label="${m.name} (${m.en}) 선택"><span lang="ko">${m.name.split(' ')[0]}</span><small lang="en">${m.en}</small></button>
      <button class="elim-btn" aria-label="${m.name} ${isElim ? '소거 취소':'소거'}">${isElim ? '↺':'×'}</button>`;
    card.querySelector('.pick').addEventListener('click', () => {
      if (state.roundSolved) return;
      SFX.play('click');
      state.eliminated.delete(m.id);
      state.selectedGuessId = m.id;
      $('#selected-guess-label').textContent = m.name;
      renderSuspectGrid();
    });

    card.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      toggleEliminate(m.id);
    });

    card.querySelector('.elim-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleEliminate(m.id);
    });

    grid.appendChild(card);
  });
}

function toggleEliminate(id) {
  if (state.roundSolved) return;
  SFX.play('click');
  if (state.eliminated.has(id)) {
    state.eliminated.delete(id);
  } else {
    state.eliminated.add(id);
    if (state.selectedGuessId === id) {
      state.selectedGuessId = null;
      $('#selected-guess-label').textContent = '아직 선택 안 함';
    }
  }
  renderSuspectGrid();
}

export { renderSuspectGrid };
