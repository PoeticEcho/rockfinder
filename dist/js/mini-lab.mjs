import { MINERALS } from './specimens.mjs';
import { SFX } from './audio.mjs';
import { shuffled } from './hints.mjs';
import { calciteScienceHtml, lightViewerHtml, polarizerControlsHtml, setPolarizer, turnCalcite } from './optics.mjs';

const specimens = new Map(MINERALS.map(specimen => [specimen.id, specimen]));
const sinkingPool = ['basalt', 'obsidian', 'muscovite', 'granite', 'quartz', 'gabbro', 'diorite', 'rhyolite', 'dalmatian-stone'];
const letters = ['A', 'B', 'C', 'D'];
const opticalSet = [
  { id: 'calcite', name: '맑은 방해석', outcome: '결정을 통과해 보이는 부분만 두 겹으로 보여요.' },
  { id: 'quartz', name: '맑은 수정', outcome: '이 두께와 방향에서는 상이 둘로 뚜렷하게 갈라져 보이지 않아요.' },
  { id: 'muscovite', name: '백운모', outcome: '얇게 떼어 낸 판 너머로 무늬가 보여요.' }
];
const opticalTargets = ['글자', '점', '격자'];
const conductingPool = ['gold', 'magnetite'];
const lowConductivityPool = ['muscovite', 'quartz', 'calcite', 'orthoclase', 'fluorite', 'gypsum', 'obsidian'];
const results = {
  copper: { level: 'on', note: '구리는 전기가 잘 통하는 도체예요. 그래서 전선 속 도선에 많이 써요.' },
  gold: { level: 'on', note: '금은 전기가 잘 통하는 금속 도체예요.' },
  magnetite: { level: 'on', note: '이 모의 자철석 표본에서는 전류가 충분히 흘러요. 실제 표본의 전도성은 섞인 광물과 접촉 상태에 따라 달라져요.' },
  pyrite: { level: 'dim', note: '황철석은 표본에 따라 전도성이 달라요. 이 모형은 LED가 약하게 켜지는 예예요. 실제로는 접촉 상태에 따라 꺼져 보일 수도 있어요.' },
  graphite: { level: 'on', note: '흑연은 금속이 아니지만 전기가 통하는 도체예요.' }
};
const offResult = { level: 'off', note: '이 마른 표본과 모의 회로에서는 LED가 켜질 만큼 전류가 흐르지 않아요.' };
const ledLabels = { off: '꺼짐', dim: '약하게 켜짐', on: '켜짐' };
const equipment = name => `assets/mini-lab/${name}.webp`;
const sampleArtwork = name => ['copper', 'graphite'].includes(name) ? equipment(name) : equipment(`specimens/${name}`);
// Jaw positions at the wire height (62% of the preview box, or the center of the rotated copper strip).
// Values are offsets from the center in units of half the preview width.
const ledContacts = {
  calcite: [-.89, .63],
  copper: [-.95, .95],
  fluorite: [-.72, .71],
  gold: [-.80, .69],
  graphite: [-.85, .86],
  gypsum: [-.83, .69],
  magnetite: [-.77, .76],
  muscovite: [-.66, .49],
  obsidian: [-.91, .71],
  orthoclase: [-.68, .64],
  pyrite: [-.71, .65],
  quartz: [-.41, .37]
};

export function pickWaterSet(previous = [], random = Math.random) {
  const fresh = shuffled(sinkingPool.filter(id => !previous.includes(id)), random)[0];
  const rest = shuffled(sinkingPool.filter(id => id !== fresh), random).slice(0, 2);
  return shuffled(['pumice', fresh, ...rest], random);
}

export function pickLedSet(previous = [], random = Math.random) {
  const [conductor, otherConductor] = shuffled(conductingPool, random);
  const [first, second, third] = shuffled(lowConductivityPool, random);
  const extra = shuffled([otherConductor, 'pyrite', third], random)[0];
  const set = [conductor, first, second, extra];
  if (set.every(id => previous.includes(id))) {
    set[1] = shuffled(lowConductivityPool.filter(id => !previous.includes(id)), random)[0];
  }
  return shuffled(set, random);
}

export const ledResult = id => results[id] ?? offResult;

function nameOf(id) {
  if (id === 'quartz') return '수정(석영)';
  return specimens.get(id).name;
}

function photo(id) {
  return `<img src="${sampleArtwork(id)}" alt="" width="180" height="132" decoding="async">`;
}

function waterEffects() {
  return `<span class="water-surface" aria-hidden="true"></span><span class="water-settle" aria-hidden="true"></span><span class="water-splash" aria-hidden="true">
    ${[-2, -1, 0, 1, 2].map(step => `<i style="--spray:${step * 18}px;--rise:${-15 - (2 - Math.abs(step)) * 8}px"></i>`).join('')}
  </span><span class="water-bubbles" aria-hidden="true">
    ${[[-19, 6], [7, 8], [24, 5], [-5, 12], [15, 7], [-26, 5]].map(([left, size], index) => `<i style="--bubble-left:${left}px;--bubble-size:${size}px;--bubble-delay:${index * 65}ms"></i>`).join('')}
  </span>`;
}

function waterLab(root, nextSet) {
  let timer;
  function showSet() {
    const ids = nextSet();
    const floatIndex = ids.indexOf('pumice');
    let predicted;
    let dropIndex = 0;
    root.innerHTML = `<p>물에 뜰 것 같은 표본을 고른 뒤 A부터 하나씩 넣어 보세요.</p>
      <div class="mini-lab-grid water-grid" role="group" aria-label="뜰 것 같은 표본 고르기">
        ${ids.map((id, index) => `<button type="button" class="mini-specimen" data-predict="${index}" aria-pressed="false">
          <span class="water-tank">${photo(id)}${waterEffects()}</span>
          <strong>${letters[index]}</strong><span data-water-outcome></span>
        </button>`).join('')}
      </div>
      <div class="mini-lab-actions">
        <button type="button" data-test-water disabled>A 표본 넣기</button>
        <button type="button" data-new-water>다른 표본 세트</button>
      </div>
      <p class="mini-lab-status" role="status" data-water-status></p>`;
    const picks = [...root.querySelectorAll('[data-predict]')];
    const test = root.querySelector('[data-test-water]');
    const next = root.querySelector('[data-new-water]');
    const status = root.querySelector('[data-water-status]');
    picks.forEach((button, index) => button.addEventListener('click', () => {
      predicted = index;
      picks.forEach(pick => pick.setAttribute('aria-pressed', String(pick === button)));
      test.disabled = false;
      status.textContent = `${letters[index]} 표본을 골랐어요.`;
    }));
    test.addEventListener('click', () => {
      const index = dropIndex;
      const pick = picks[index];
      const label = letters[index];
      const floats = index === floatIndex;
      test.disabled = true;
      next.disabled = true;
      picks.forEach(button => { button.disabled = true; });
      pick.dataset.waterActive = '';
      pick.dataset.outcome = floats ? 'float' : 'sink';
      status.textContent = `${label} 표본이 물에 들어가요.`;
      SFX.play('splash');
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reducedMotion) {
        pick.scrollIntoView({ block: 'nearest' });
        timer = window.setTimeout(reveal, 1500);
      } else {
        reveal();
      }

      function reveal() {
        const name = nameOf(ids[index]);
        delete pick.dataset.waterActive;
        pick.querySelector('[data-water-outcome]').textContent = `${name} · ${floats ? '뜸' : '가라앉음'}`;
        dropIndex++;
        if (dropIndex < ids.length) {
          test.textContent = `${letters[dropIndex]} 표본 넣기`;
          test.disabled = false;
          status.textContent = `${label} ${name}${floats ? '이 물에 떴어요.' : ' 표본이 가라앉았어요.'}`;
          if (document.activeElement === document.body) test.focus();
          return;
        }
        test.textContent = '네 표본 관찰 완료';
        next.disabled = false;
        status.textContent = `${predicted === floatIndex ? '예측이 맞았어요. ' : ''}${letters[floatIndex]} 부석이 물에 떴어요. 이 표본은 빈 공간이 많아 전체 밀도가 물보다 낮아요. 구멍에 물이 차면 가라앉을 수도 있어요.`;
        if (document.activeElement === document.body) next.focus({ preventScroll: true });
      }
    });
    next.addEventListener('click', () => {
      showSet();
      root.querySelector('[data-predict]').focus();
    });
  }
  showSet();
  return () => window.clearTimeout(timer);
}

function opticsLab(root, openCalcite) {
  let target = opticalTargets[0];
  root.innerHTML = `<p>빛을 켜고 종이 위에 방해석을 올려 보세요. 같은 무늬가 세 표본 너머로 어떻게 보이는지 비교해요.</p>
    <div class="mini-lab-actions optics-controls">
      <img src="${equipment('flashlight')}" alt="" width="60" height="48">
      <button type="button" data-toggle-light aria-pressed="false">빛 켜기</button>
      <button type="button" data-optical-target>다른 무늬로 바꾸기</button>
    </div>
    <div class="mini-lab-grid optics-grid">
      ${opticalSet.map(({ id, name }) => `<section class="mini-specimen" data-optical-card="${id}">
        ${photo(id)}<h3>${name}</h3>${lightViewerHtml(id, target)}<p class="mini-lab-outcome"></p>
        ${id === 'calcite' ? '<div class="optics-card-actions"><button type="button" data-place-calcite aria-pressed="false">방해석 올리기</button><button type="button" data-rotate-calcite disabled>결정 90° 돌리기</button></div>' : ''}
        ${id === 'muscovite' ? '<button type="button" data-split-mica aria-pressed="false">한 장 분리하기</button>' : ''}
      </section>`).join('')}
    </div>
    ${polarizerControlsHtml()}
    <p class="mini-lab-status" role="status" data-optical-status></p>
    <p>방해석 속에서 빛은 두 경로로 나뉘어요. 이 모형에서 결정을 돌리면 한 상은 제자리에 있고 다른 상은 둘레를 돌아요.</p>
    ${calciteScienceHtml()}
    <div class="mini-lab-actions"><button type="button" data-open-calcite>방해석 자유실험</button></div>`;
  const light = root.querySelector('[data-toggle-light]');
  const place = root.querySelector('[data-place-calcite]');
  const rotate = root.querySelector('[data-rotate-calcite]');
  const split = root.querySelector('[data-split-mica]');
  const mica = root.querySelector('[data-optical-card="muscovite"]');
  const calcite = root.querySelector('[data-light-viewer="calcite"]');
  const polarizer = root.querySelector('[data-polarizer]');
  const status = root.querySelector('[data-optical-status]');
  let lit = false;
  let sheet = false;
  let placed = false;

  function update() {
    light.setAttribute('aria-pressed', String(lit));
    light.textContent = lit ? '빛 끄기' : '빛 켜기';
    split.setAttribute('aria-pressed', String(sheet));
    split.textContent = sheet ? '판 다시 겹치기' : '한 장 분리하기';
    mica.querySelector('img').src = sampleArtwork(sheet ? 'muscovite-split' : 'muscovite');
    mica.classList.toggle('is-split', sheet);
    place.setAttribute('aria-pressed', String(placed));
    place.textContent = placed ? '방해석 들어 올리기' : '방해석 올리기';
    calcite.classList.toggle('has-sample', placed);
    rotate.disabled = !placed;
    polarizer.disabled = !placed || !lit;
    for (const { id, outcome } of opticalSet) {
      const card = root.querySelector(`[data-optical-card="${id}"]`);
      const viewer = card.querySelector('[data-light-viewer]');
      viewer.classList.toggle('is-lit', lit);
      viewer.dataset.target = target;
      let observation = outcome;
      if (!lit) observation = '빛을 켜면 무늬를 자세히 볼 수 있어요.';
      else if (id === 'calcite' && !placed) observation = '종이 위 무늬가 하나 보여요.';
      else if (id === 'calcite' && polarizer.value !== 'none') observation = '편광판이 한 방향의 빛을 걸러 상 하나가 남아요.';
      else if (id === 'muscovite' && !sheet) observation = '겹친 판 아래의 무늬가 흐려 보여요.';
      card.querySelector('.mini-lab-outcome').textContent = observation;
    }
  }
  light.addEventListener('click', () => {
    lit = !lit;
    update();
    status.textContent = lit ? '빛을 켰어요.' : '빛을 껐어요.';
  });
  place.addEventListener('click', () => {
    placed = !placed;
    update();
    status.textContent = placed ? '종이 위에 방해석을 올렸어요.' : '종이 위에서 방해석을 들어 올렸어요.';
  });
  root.querySelector('[data-optical-target]').addEventListener('click', () => {
    target = opticalTargets[(opticalTargets.indexOf(target) + 1) % opticalTargets.length];
    update();
    status.textContent = `${target} 무늬로 바꿨어요.`;
  });
  split.addEventListener('click', () => {
    sheet = !sheet;
    update();
    status.textContent = sheet ? '백운모의 얇은 판 한 장을 분리했어요.' : '백운모 판을 다시 겹쳤어요.';
  });
  rotate.addEventListener('click', () => {
    const angle = turnCalcite(calcite);
    status.textContent = `결정 ${angle}°. 움직이는 상을 따라가 보세요.`;
  });
  polarizer.addEventListener('change', () => {
    status.textContent = setPolarizer(calcite, polarizer.value);
    update();
  });
  root.querySelector('[data-open-calcite]').addEventListener('click', openCalcite);
  update();
}

function ledLab(root, nextSet) {
  function showSet() {
    const ids = nextSet();
    root.innerHTML = `<p>표본을 고르면 양쪽 도선이 연결돼요. LED가 얼마나 밝아지는지 살펴보세요.</p>
      <div class="led-stage" data-led-stage data-level="off">
        <span class="led-wire-return" aria-hidden="true"></span>
        <div class="led-component led-battery"><img src="${equipment('battery')}" alt="" width="100" height="80"><span>전지</span></div>
        <div class="led-component led-sample">
          <div class="led-terminals">
            <img class="led-contact led-contact-left" src="${equipment('clip-left')}" alt="" width="120" height="68">
            <img data-led-preview alt="" width="128" height="100" hidden>
            <img class="led-contact led-contact-right" src="${equipment('clip-right')}" alt="" width="120" height="68">
          </div>
          <span data-led-sample>표본을 골라 연결하세요</span>
        </div>
        <div class="led-component led-indicator">
          <div class="led-indicator-image" aria-hidden="true">
            <img class="led-dim" src="${equipment('led-off')}" alt="" width="100" height="80">
            <img class="led-glow" src="${equipment('led-on')}" alt="" width="100" height="80">
          </div>
          <span data-led-label>LED 꺼짐</span>
        </div>
      </div>
      <div class="mini-lab-grid led-grid" role="group" aria-label="회로에 연결할 표본">
        ${ids.map(id => `<button type="button" class="mini-specimen" data-led-test="${id}" aria-pressed="false">
          ${photo(id)}<strong>${nameOf(id)}</strong><span data-led-result>미시험</span>
        </button>`).join('')}
      </div>
      <p class="mini-lab-status" role="status" data-led-status></p>
      <div class="mini-lab-actions"><button type="button" data-new-led>다른 표본 세트</button></div>
      <details class="mini-lab-extra">
        <summary>구리와 흑연으로 비교하기</summary>
        <p>두 표본의 LED 밝기를 서로 비교해 보세요.</p>
        <div class="mini-lab-actions">
          <button type="button" data-led-reference="copper">구리 연결</button>
          <button type="button" data-led-reference="graphite">흑연 연결</button>
        </div>
      </details>
      <p class="mini-lab-note">전류가 쉽게 흐르는 물질을 <strong>도체</strong>라고 해요. 이 실험은 마른 표본을 가정한 모형이에요. 실제 밝기는 표본, 접촉 상태, 회로에 따라 달라요. LED가 꺼져 있어도 작은 전류가 흐를 수 있어요.</p>`;
    const stage = root.querySelector('[data-led-stage]');
    const status = root.querySelector('[data-led-status]');
    const tests = [...root.querySelectorAll('[data-led-test]')];
    const preview = stage.querySelector('[data-led-preview]');
    function connect(id, name) {
      const { level, note } = ledResult(id);
      const [left, right] = ledContacts[id] ?? [-.70, .70];
      stage.dataset.level = level;
      stage.dataset.sample = id;
      stage.style.setProperty('--left-contact', left);
      stage.style.setProperty('--right-contact', right);
      preview.src = sampleArtwork(id);
      preview.hidden = false;
      stage.querySelector('[data-led-sample]').textContent = name;
      stage.querySelector('[data-led-label]').textContent = `LED ${ledLabels[level]}`;
      tests.forEach(test => test.setAttribute('aria-pressed', String(test.dataset.ledTest === id)));
      status.textContent = `${name} · LED ${ledLabels[level]}. ${note}`;
      return level;
    }
    tests.forEach(button => button.addEventListener('click', () => {
      const id = button.dataset.ledTest;
      const level = connect(id, nameOf(id));
      button.querySelector('[data-led-result]').textContent = `LED ${ledLabels[level]}`;
    }));
    root.querySelectorAll('[data-led-reference]').forEach(button => button.addEventListener('click', () => {
      const id = button.dataset.ledReference;
      connect(id, id === 'copper' ? '구리' : '흑연');
    }));
    root.querySelector('[data-new-led]').addEventListener('click', () => {
      showSet();
      root.querySelector('[data-led-test]').focus();
    });
  }
  showSet();
}

export function setupMiniLab(openCalcite) {
  const dialog = document.querySelector('#mini-lab');
  const title = dialog.querySelector('#mini-lab-title');
  const emblem = dialog.querySelector('#mini-lab-emblem');
  const body = dialog.querySelector('#mini-lab-body');
  let waterSet = [];
  let ledSet = [];
  let cleanup;
  const labs = {
    water: ['물에 뜰까?', () => waterLab(body, () => waterSet = pickWaterSet(waterSet))],
    optics: ['빛을 비춰 봐요', () => opticsLab(body, openCalcite)],
    led: ['LED를 켜라', () => ledLab(body, () => ledSet = pickLedSet(ledSet))]
  };
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    cleanup?.();
    cleanup = undefined;
  });
  document.querySelectorAll('[data-mini-lab]').forEach(button => button.addEventListener('click', () => {
    const view = button.dataset.miniLab;
    const [name, render] = labs[view];
    cleanup?.();
    title.textContent = name;
    emblem.src = equipment(`icon-${view}`);
    cleanup = render();
    dialog.showModal();
    dialog.scrollTop = 0;
  }));
}
