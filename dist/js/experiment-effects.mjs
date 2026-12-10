import { brokenImage, effectImage, toolImage } from './assets.mjs';
import { SFX } from './audio.mjs';
import { $ } from './ui.mjs';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let currentEffect;

export function clearExperimentEffects() {
  currentEffect?.abort();
  currentEffect = null;
  $('#anim-layer').replaceChildren();
}

function scene() {
  clearExperimentEffects();
  const controller = new AbortController();
  currentEffect = controller;
  const layer = $('#anim-layer');
  function add(className, src) {
    const node = document.createElement(src ? 'img' : 'div');
    node.className = className;
    if (src) {
      node.src = src;
      node.alt = '';
    }
    layer.append(node);
    return node;
  }
  function animate(node, frames, duration, options = {}) {
    const animation = node.animate(frames, { duration: reduced() ? 1 : duration, fill: 'both', easing: 'ease-out', ...options });
    controller.signal.addEventListener('abort', () => animation.cancel(), { once: true });
    return animation;
  }
  function after(delay, callback) {
    const timer = setTimeout(callback, reduced() ? 0 : delay);
    controller.signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
  }
  return { add, animate, after };
}

function leaveMark(type, src, label = '') {
  const marks = $('#case-marks');
  if (type !== 'scratch') marks.querySelector('.mark-' + type)?.remove();
  const mark = document.createElement('div');
  mark.className = 'mark-' + type;
  if (src) mark.style.backgroundImage = `url("${src}")`;
  if (type === 'scratch') mark.style.top = (44 + marks.querySelectorAll('.mark-scratch').length * 3) + '%';
  mark.textContent = label;
  marks.append(mark);
  return mark;
}

export function hammerEffect(mineral) {
  SFX.ensure();
  const { add, animate, after } = scene();
  const hammer = add('fx-tool fx-hammer', toolImage('hammer'));
  const specimen = $('#mineral-image');
  const brokenSrc = mineral.brokenImg === undefined ? brokenImage(mineral.id) : mineral.brokenImg;
  const broken = brokenSrc ? new Image() : null;
  if (broken) broken.src = brokenSrc;

  animate(hammer, [
    { transform: 'translate(45%, -45%) rotate(24deg)', opacity: 0 },
    { transform: 'translate(17%, -33%) rotate(40deg)', opacity: 1, offset: .22 },
    { transform: 'translate(-30%, 25%) rotate(-49deg)', offset: .41 },
    { transform: 'translate(4%, -28%) rotate(35deg)', offset: .61 },
    { transform: 'translate(-31%, 29%) rotate(-52deg)', offset: .78 },
    { transform: 'translate(36%, -35%) rotate(21deg)', opacity: 0 }
  ], 1020, { easing: 'linear' });

  const strike = (final) => {
    SFX.play('hammer');
    const flash = add('fx-impact', effectImage('impact'));
    animate(flash, [{ opacity: 0, scale: .35 }, { opacity: .9, scale: .72, offset: .22 }, { opacity: 0, scale: 1.3 }], 320);
    animate(specimen, [{ transform: 'none' }, { transform: 'translateY(3px) rotate(-2deg)' }, { transform: 'none' }], 170);
    if (!final) return;
    if (broken) specimen.src = broken.src;
    SFX.play(mineral.hammer_type === 'malleable' ? 'metal_flatten' : 'rock_crack');
  };
  after(418, () => strike(false));
  after(796, () => strike(true));
  after(1360, clearExperimentEffects);
}

export function acidEffect(reacts) {
  SFX.ensure();
  const { add, animate, after } = scene();
  if (reacts) leaveMark('acid', null);
  const dropper = add('fx-tool fx-dropper', toolImage('acid'));
  animate(dropper, [
    { opacity: 0, transform: 'translate(55%, -25%) rotate(18deg)' },
    { opacity: 1, transform: 'translate(0, 0) rotate(-22deg)', offset: .28 },
    { opacity: 1, transform: 'translate(0, 0) rotate(-24deg)', offset: .72 },
    { opacity: 0, transform: 'translate(45%, -30%) rotate(12deg)' }
  ], 1050);

  for (let index = 0; index < 3; index++) {
    const drop = add('fx-drop');
    after(280 + index * 105, () => animate(drop, [
      { opacity: 0, top: '26%' }, { opacity: 1, offset: .15 }, { opacity: 1, top: '52%', offset: .83 }, { opacity: 0, top: '57%' }
    ], 275, { easing: 'ease-in' }));
  }
  after(540, () => {
    SFX.play(reacts ? 'acid_fizz' : 'acid_no');
    const wet = add('fx-wet');
    animate(wet, [{ opacity: 0, scale: .3 }, { opacity: .7, scale: 1, offset: .18 }, { opacity: 0, scale: 1.2 }], 980);
    if (!reacts) return;
    const fizz = add('fx-fizz', effectImage('acid_bubbles'));
    animate(fizz, [{ opacity: 0, scale: .45 }, { opacity: .9, scale: .9, offset: .25 }, { opacity: 0, scale: 1.36, translate: '0 -30%' }], 1230);
    for (let index = 0; index < 15; index++) {
      const bubble = add('fx-bubble');
      const drift = (index % 7 - 3) * 12;
      bubble.style.left = `calc(50% + ${drift}px)`;
      bubble.style.setProperty('--size', `${4 + index % 5 * 2}px`);
      after(35 * index, () => animate(bubble, [
        { opacity: 0, transform: 'translate(0, 0) scale(.45)' },
        { opacity: .9, offset: .3 },
        { opacity: 0, transform: `translate(${drift * .55}px, -54px) scale(1.1)` }
      ], 640 + index % 4 * 80));
    }
  });
  after(1900, clearExperimentEffects);
}

export function scratchEffect(toolSrc, comparison, lightSurface) {
  SFX.ensure();
  const { add, animate, after } = scene();
  if (comparison < 0) leaveMark('scratch', effectImage(lightSurface ? 'scratch_dark' : 'scratch_light'));
  const tool = add('fx-tool fx-scraper', toolSrc);
  animate(tool, [
    { opacity: 0, transform: 'translate(-85%, -35%) rotate(-18deg)' },
    { opacity: 1, transform: 'translate(-65%, 2%) rotate(-24deg)', offset: .25 },
    { transform: 'translate(45%, -12%) rotate(-24deg)', offset: .68 },
    { opacity: 0, transform: 'translate(65%, -40%) rotate(-14deg)' }
  ], 830);
  after(240, () => {
    if (comparison === 0) return;
    SFX.play(comparison > 0 ? 'hardness_break' : 'hardness_scratch');
    const scratch = add(comparison > 0 ? 'fx-scratch fx-scratch-tool' : 'fx-scratch', effectImage(lightSurface ? 'scratch_dark' : 'scratch_light'));
    animate(scratch, [
      { opacity: 0, clipPath: 'inset(0 100% 0 0)' }, { opacity: .95, clipPath: 'inset(0)' },
    ], 360);
  });
  after(1450, clearExperimentEffects);
}

export function streakEffect(kind, result, specimenSrc) {
  SFX.ensure();
  const { add, animate, after } = scene();
  const customPowder = kind === 'powder';
  const traceImage = kind === 'scratch' ? effectImage('scratch_dark')
    : result.color ? effectImage(kind === 'white' || customPowder ? 'streak_white' : 'streak_black')
    : null;
  const plate = leaveMark('plate', customPowder ? null : traceImage, result.label);
  if (customPowder) {
    plate.classList.add('custom-streak-mark');
    plate.style.setProperty('--streak-color', result.color);
    plate.style.setProperty('--streak-image', `url("${traceImage}")`);
  }
  if (kind === 'gold') plate.classList.add('gold-powder');
  add('fx-plate', toolImage('streak_plate'));
  const specimen = add('fx-rubbing', specimenSrc);
  animate(specimen, [
    { opacity: 0, translate: '-95% -25%' },
    { opacity: 1, translate: '-75% 0', offset: .23 },
    { opacity: 1, translate: '55% -8%', offset: .76 },
    { opacity: 0, translate: '75% -30%' },
  ], 850);
  after(190, () => {
    SFX.play('streak');
    if (!traceImage) return;
    const trace = customPowder ? add('fx-trace custom-streak-trace') : add('fx-trace', traceImage);
    if (customPowder) {
      trace.style.setProperty('--streak-color', result.color);
      trace.style.setProperty('--streak-image', `url("${traceImage}")`);
    }
    if (kind === 'gold') trace.classList.add('gold-trace');
    if (kind === 'white') trace.classList.add('fx-trace-white');
    if (kind === 'green-black') trace.classList.add('green-black-trace');
    animate(trace, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], 450);
  });
  after(2400, clearExperimentEffects);
}

export function magnetEffect(magnetic) {
  const { add, animate, after } = scene();
  const magnet = add('fx-tool fx-magnet', toolImage('magnet'));
  animate(magnet, [
    { opacity: 0, translate: '-90% -18%' },
    { opacity: 1, translate: '24% 4%', offset: .4 },
    { opacity: 1, translate: '24% 4%', offset: .68 },
    { opacity: 0, translate: '-70% -10%' },
  ], 1100);
  SFX.play(magnetic ? 'magnet_yes' : 'magnet_no');
  if (!magnetic) animate(magnet, [{rotate:'0deg'}, {rotate:'-18deg'}, {rotate:'17deg'}, {rotate:'-12deg'}, {rotate:'10deg'}, {rotate:'0deg'}], 560, {delay:330});
  if (magnetic) {
    animate($('#mineral-image'), [
      { transform: 'none' }, { transform: 'none', offset: .28 },
      { transform: 'translateX(-12%) rotate(-7deg)', offset: .45 },
      { transform: 'translateX(-12%) rotate(-7deg)', offset: .68 }, { transform: 'none' },
    ], 1100);
  }
  after(1160, clearExperimentEffects);
}
