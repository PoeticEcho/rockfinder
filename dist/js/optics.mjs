const observationArt = 'assets/mini-lab/observation-';
const calciteModel = {
  ordinaryIndex: 1.6584,
  extraordinaryIndex: 1.4864,
  angleToOpticAxis: 45.4,
  thicknessMm: 12,
  faceWidthMm: 18
};
const waveSlope = Math.tan(calciteModel.angleToOpticAxis * Math.PI / 180);
const raySlope = (calciteModel.ordinaryIndex / calciteModel.extraordinaryIndex) ** 2 * waveSlope;
// At normal incidence, only the extraordinary ray walks off inside the crystal.
const separationMm = calciteModel.thicknessMm * (raySlope - waveSlope) / (1 + raySlope * waveSlope);
const separationScale = (separationMm / calciteModel.faceWidthMm).toFixed(4);

function printedMark(classes = '') {
  return `<div class="optical-print ${classes}">
    <span class="optical-target"><span class="target-word">탐험대</span><span class="target-dot">●</span><span class="target-grid">▦</span></span>
    <span class="optical-rule"></span>
  </div>`;
}

export function lightViewerHtml(id, pattern = '글자') {
  let sample;
  if (id === 'calcite') {
    sample = `<img class="optical-crystal" src="${observationArt}calcite.webp" alt="" decoding="async">`;
  } else if (id === 'muscovite') {
    sample = `<img class="optical-crystal optical-mica-stack" src="assets/mini-lab/specimens/muscovite.webp" alt="" decoding="async">
      <img class="optical-crystal optical-mica-sheet" src="${observationArt}mica.webp" alt="" decoding="async">`;
  } else {
    sample = `<img class="optical-crystal" src="${observationArt}quartz.webp" alt="" decoding="async">`;
  }
  const calciteStyle = id === 'calcite' ? ` style="--calcite-separation: ${separationScale}"` : '';
  return `<div class="light-viewer" data-light-viewer="${id}" data-target="${pattern}" aria-hidden="true"${calciteStyle}>
    <div class="light-viewer-paper">
      ${printedMark('light-viewer-first')}
      ${id === 'calcite' ? `<div class="optical-calcite-ink"><div class="optical-aperture">
        ${printedMark('optical-ray optical-ordinary')}
        ${printedMark('optical-ray optical-extraordinary')}
      </div></div>` : ''}
    </div>
    ${sample}
  </div>`;
}

export function turnCalcite(viewer) {
  const rotation = Number(viewer.dataset.rotation ?? 0) + 90;
  viewer.dataset.rotation = rotation;
  viewer.style.setProperty('--calcite-angle', `${rotation}deg`);
  return rotation % 360;
}

const polarizerMessages = {
  none: '편광판을 빼면 두 상을 함께 볼 수 있어요.',
  first: '이 각도에서는 움직이는 상이 사라져요.',
  second: '편광판을 90° 돌리면 제자리에 있던 상이 사라져요.'
};

export function setPolarizer(viewer, position) {
  viewer.dataset.polarizer = position;
  return polarizerMessages[position];
}

export function polarizerControlsHtml() {
  return `<label class="optical-filter"><span>편광판 각도 · 방해석 기준</span>
    <select data-polarizer disabled>
      <option value="none">편광판 없이</option>
      <option value="first">편광판 0°</option>
      <option value="second">편광판 90°</option>
    </select>
  </label>`;
}

export function calciteScienceHtml() {
  return `<details class="optical-explanation">
    <summary>두 상은 왜 옅고 어긋날까요?</summary>
    <p>빛이 두 갈래로 나뉘고 두 상이 포개져, 결정 안의 글자와 선은 종이에 직접 인쇄된 것보다 옅게 보여요.</p>
    <p>589 nm의 빛에서 방해석의 주굴절률은 정상광 ${calciteModel.ordinaryIndex}, 이상광 ${calciteModel.extraordinaryIndex}예요. 두께 ${calciteModel.thicknessMm} mm인 결정을 위에서 수직으로 보는 이 모형에서 두 상의 간격은 약 ${separationMm.toFixed(1)} mm예요. 화면에서는 확대해 보여 줘요. 실제 간격은 결정의 두께와 보는 방향에 따라 달라요.</p>
  </details>`;
}

export function calciteDemoHtml() {
  return `<section class="specimen-properties calcite-optics" aria-label="방해석 복굴절 모의 관찰">
    <h4>방해석으로 글자 보기</h4>
    <p>맑은 방해석을 글자 위에 놓고 돌려 보세요. 결정 안과 밖에서 인쇄선이 어떻게 보이는지 비교해요.</p>
    ${lightViewerHtml('calcite')}
    <div class="mini-lab-actions">
      <button type="button" class="learning-btn" data-calcite-toggle aria-pressed="false">방해석 올리기</button>
      <button type="button" class="learning-btn" data-calcite-rotate disabled>결정 90° 돌리기</button>
      ${polarizerControlsHtml()}
    </div>
    <p role="status" data-calcite-status>종이에 찍힌 글자가 한 번 보여요.</p>
    ${calciteScienceHtml()}
  </section>`;
}

export function setupCalciteDemo() {
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-calcite-toggle], [data-calcite-rotate]');
    if (!button) return;
    const demo = button.closest('.calcite-optics');
    const viewer = demo.querySelector('[data-light-viewer]');
    const status = demo.querySelector('[data-calcite-status]');
    if (button.hasAttribute('data-calcite-rotate')) {
      const angle = turnCalcite(viewer);
      status.textContent = `결정 ${angle}°. 두 상의 위치를 비교해 보세요.`;
      return;
    }
    const active = viewer.classList.toggle('has-sample');
    button.setAttribute('aria-pressed', String(active));
    button.textContent = active ? '방해석 치우기' : '방해석 올리기';
    demo.querySelector('[data-calcite-rotate]').disabled = !active;
    demo.querySelector('[data-polarizer]').disabled = !active;
    status.textContent = active ? setPolarizer(viewer, demo.querySelector('[data-polarizer]').value) : '종이에 찍힌 글자가 한 번 보여요.';
  });
  document.addEventListener('change', event => {
    const select = event.target.closest('.calcite-optics [data-polarizer]');
    if (!select) return;
    const demo = select.closest('.calcite-optics');
    const viewer = demo.querySelector('[data-light-viewer]');
    demo.querySelector('[data-calcite-status]').textContent = setPolarizer(viewer, select.value);
  });
}
