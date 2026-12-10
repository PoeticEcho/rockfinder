import { hardnessLabel } from './specimen-properties.mjs';
import { $, $$, getCategoryStyle } from './ui.mjs';
import { MINERALS, makeFallbackSvg } from './specimens.mjs';
import { SFX } from './audio.mjs';
import { runHardnessTest } from './experiments.mjs';
let compareSlotTarget = 'a';

function setCompareSlot(target) {
  compareSlotTarget = target;
  updateSlotTargetButtons();
}

function initMohs10ModalButtons() {
  const container = $('#hpanel-mohs10');
  if (!container) return;
  container.innerHTML = '';
  const mohsList = MINERALS.filter(m => m.mohsRank).sort((a, b) => a.mohsRank - b.mohsRank);
  mohsList.forEach(m => {
    const btn = document.createElement('button');
    btn.className = 'bg-sky-50/70 border border-sky-200 hover:border-sky-500 hover:bg-sky-100 rounded-xl p-1.5 flex flex-col items-center gap-1 transition';
    btn.innerHTML = `
      <div class="relative w-10 h-10 rounded-lg overflow-hidden bg-slate-900 border border-slate-200">
        <img src="${m.img}" alt="${m.name}" referrerpolicy="no-referrer" class="w-full h-full object-contain" />
        <span class="absolute top-0 left-0 bg-sky-600 text-white text-[9px] font-extrabold px-1 rounded-br">${m.mohsRank}</span>
      </div>
      <span class="text-[11px] font-extrabold text-slate-800 leading-tight truncate w-full text-center">${m.name.split(' ')[0]}</span>
    `;
    btn.addEventListener('click', () => {
      runHardnessTest(`${m.name.split(' ')[0]}(모스 ${m.mohsRank})`, m.hardness, m.img);
    });
    container.appendChild(btn);
  });
}

function renderCompareLab() {
  const selA = $('#cmp-select-a');
  const selB = $('#cmp-select-b');
  if (selA.options.length === 0) {
    MINERALS.forEach(m => {
      const label = `${m.name} · ${hardnessLabel(m)}`;
      selA.add(new Option(label, m.id));
      selB.add(new Option(label, m.id));
    });
    selA.value = 'calcite';
    selB.value = 'quartz';
  }
  updateComparePreview();

  // 1~10 모스 계단 카드 렌더링
  const ladder = $('#mohs-ladder-grid');
  if (ladder.children.length === 0) {
    const mohsList = MINERALS.filter(m => m.mohsRank).sort((a, b) => a.mohsRank - b.mohsRank);
    mohsList.forEach(m => {
      const card = document.createElement('button');
      card.className = 'text-left bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-400 rounded-xl overflow-hidden transition flex flex-col shadow-sm';
      card.innerHTML = `
        <div class="relative h-16 bg-slate-900">
          <img src="${m.img}" alt="${m.name}" referrerpolicy="no-referrer" class="w-full h-full object-contain" />
          <span class="absolute top-1 left-1 bg-slate-900/85 text-amber-300 text-[10px] font-extrabold px-1.5 py-0.5 rounded-md">모스 ${m.mohsRank}</span>
        </div>
        <div class="p-1.5">
          <div class="text-xs font-extrabold text-slate-900 truncate">${m.name.split(' ')[0]}</div>
          <div class="text-[10px] text-slate-400 truncate">${m.en}</div>
        </div>
      `;
      card.addEventListener('click', () => {
        SFX.play('click');
        if (compareSlotTarget === 'a') {
          selA.value = m.id;
          compareSlotTarget = 'b';
        } else {
          selB.value = m.id;
          compareSlotTarget = 'a';
        }
        updateSlotTargetButtons();
        updateComparePreview();
      });
      ladder.appendChild(card);
    });
  }
}

function updateSlotTargetButtons() {
  const aBtn = $('#slot-target-a');
  const bBtn = $('#slot-target-b');
  if (!aBtn || !bBtn) return;
  aBtn.className = compareSlotTarget === 'a' ? 'px-2 py-0.5 rounded-md bg-sky-600 text-white' : 'px-2 py-0.5 rounded-md bg-slate-200 text-slate-600';
  bBtn.className = compareSlotTarget === 'b' ? 'px-2 py-0.5 rounded-md bg-teal-600 text-white' : 'px-2 py-0.5 rounded-md bg-slate-200 text-slate-600';
}

function updateComparePreview() {
  for (const id of ['a','b']) delete $('#cmp-card-' + id).dataset.result;
  $('#cmp-result-box').textContent = '표본 두 개를 골라 긁힌 자국을 비교해 보세요.';
  const a = MINERALS.find(m => m.id === $('#cmp-select-a').value) || MINERALS[0];
  const b = MINERALS.find(m => m.id === $('#cmp-select-b').value) || MINERALS[1];
  $('#cmp-a-mohs').textContent = hardnessLabel(a);
  $('#cmp-b-mohs').textContent = hardnessLabel(b);
  const imgA = $('#cmp-img-a');
  const imgB = $('#cmp-img-b');
  imgA.onerror = () => { imgA.onerror = null; imgA.src = makeFallbackSvg(a.name, a.fallbackColors[0], a.fallbackColors[1]); };
  imgB.onerror = () => { imgB.onerror = null; imgB.src = makeFallbackSvg(b.name, b.fallbackColors[0], b.fallbackColors[1]); };
  imgA.src = a.img;
  imgB.src = b.img;
  $('#cmp-badge-a').textContent = a.name;
  $('#cmp-badge-b').textContent = b.name;
}

function runRelativeHardnessCompare() {
  const a = MINERALS.find(m => m.id === $('#cmp-select-a').value);
  const b = MINERALS.find(m => m.id === $('#cmp-select-b').value);
  if (!a || !b) return;

  const cardA = $('#cmp-card-a');
  const cardB = $('#cmp-card-b');
  cardA.dataset.result = a.hardness === b.hardness ? '비슷한 굳기' : a.hardness < b.hardness ? '긁힘' : '자국 없음';
  cardB.dataset.result = a.hardness === b.hardness ? '비슷한 굳기' : b.hardness < a.hardness ? '긁힘' : '자국 없음';
  cardA.style.transform = 'translateX(14px) rotate(3deg)';
  cardB.style.transform = 'translateX(-14px) rotate(-3deg)';
  setTimeout(() => {
    cardA.style.transform = '';
    cardB.style.transform = '';
  }, 280);

  const box = $('#cmp-result-box');
  const sameHardness = a.hardness === b.hardness;
  const harder = a.hardness > b.hardness ? a : b;
  const softer = harder === a ? b : a;
  const resultStyle = sameHardness ? 'bg-amber-50 border-amber-200 text-amber-950' : 'bg-sky-50 border-sky-300 text-sky-950';
  box.className = `w-full ${resultStyle} border-2 rounded-xl p-2.5 text-xs leading-relaxed min-h-[76px] flex flex-col items-center justify-center`;
  SFX.play(sameHardness ? 'hardness_scratch' : 'hardness_break');
  const outcome = sameHardness
    ? '이 모의실험에서는 두 표본의 굳기가 비슷해요.'
    : `이 모의실험에서 ${harder.name} 표본이 ${softer.name} 표본에 긁힌 자국을 냈어요.`;
  box.innerHTML = `<b>${outcome}</b><span>비교에 쓴 모의 굳기 · A ${a.hardness} · B ${b.hardness}</span>`;
}

export { setCompareSlot, initMohs10ModalButtons, renderCompareLab, updateComparePreview, runRelativeHardnessCompare };
