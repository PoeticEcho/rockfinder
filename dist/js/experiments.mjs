import { streakPlateResult } from './specimen-properties.mjs';
import { state } from './state.mjs';
import { MAX_TESTS } from './specimens.mjs';
import { $, addLog, isDarkColor, resetStreakButton, setToolsEnabled, showStatusMsg, updateClueStrip, updateTestCounter } from './ui.mjs';
import { closeHardnessModal, openHardnessModal } from './dialogs.mjs';
import { setLoupeState } from './loupe.mjs';
import { originalTool } from './assets.mjs';
import { acidEffect, hammerEffect, magnetEffect, scratchEffect, streakEffect } from './experiment-effects.mjs';
import { SFX } from './audio.mjs';

function canTest() {
  if (!state.currentMineral || state.roundSolved) return false;
  if (state.mode === 'free' || state.testsCompleted < MAX_TESTS) return true;
  showStatusMsg('실험 기회를 모두 썼어요. 탐정 수첩의 단서를 확인해 보세요.');
  setToolsEnabled(false);
  return false;
}

function recordTest(kind, text, summary) {
  addLog(kind, text, summary);
  state.testsCompleted++;
  updateTestCounter();
  updateClueStrip();
}

const actions = {
  magnify(mineral) {
    SFX.play('magnify');
    state.loupeUnlocked = true;
    setLoupeState(true);
    showStatusMsg('🔍 표본 위를 움직여 2.8배 확대해 보세요.');
    return mineral.logs.magnify;
  },
  magnet(mineral) {
    magnetEffect(mineral.magnetic);
    state.clues.magnet = mineral.magnetic;
    const detail = mineral.magnetic ? '이 표본은 자석에 강하게 끌려요.' : '이 표본에서는 자석에 뚜렷하게 끌리는 모습이 보이지 않아요.';
    showStatusMsg(detail);
    return detail;
  },
  acid(mineral) {
    acidEffect(mineral.acid);
    state.clues.acid = mineral.acid;
    const detail = mineral.logs.acid ?? '이 표본에서는 묽은 염산에 눈에 보이는 거품이 생기지 않았어요.';
    showStatusMsg(detail);
    return detail;
  },
  hammer(mineral) {
    hammerEffect(mineral);
    showStatusMsg(mineral.logs.hammer);
    return mineral.logs.hammer;
  },
  streak(mineral) {
    const result = streakPlateResult(mineral);
    streakEffect(mineral.streakPlate, result, mineral.img);
    state.clues.streak = result.label;
    resetStreakButton();
    if (result.color) {
      const button = $('#streak-btn');
      button.style.backgroundColor = result.color;
      button.style.borderColor = result.color === '#ffffff' ? '#94a3b8' : result.color;
      button.style.color = isDarkColor(result.color) ? '#ffffff' : '#0f172a';
    }
    showStatusMsg(result.detail);
    return result.detail;
  }
};

export function useTool(kind) {
  if (!canTest()) return;
  if (kind === 'hardness') {
    SFX.play('click');
    openHardnessModal();
    return;
  }
  const mineral = state.currentMineral;
  recordTest(kind, actions[kind](mineral));
}

export function runHardnessTest(toolName, toolHardness, toolKey = 'ironnail') {
  closeHardnessModal();
  if (!canTest()) return;
  const mineral = state.currentMineral;
  const difference = mineral.hardness - toolHardness;
  const toolSrc = toolKey.includes('://') ? toolKey : originalTool(toolKey);
  const lightSurface = ['limestone', 'marble', 'calcite', 'gypsum', 'quartz', 'diamond', 'talc'].includes(mineral.id);
  scratchEffect(toolSrc, difference, lightSurface);
  let result;
  let summary;
  if (difference > 0) {
    summary = `${toolHardness}보다 큼`;
    showStatusMsg(`표본이 더 단단해 ${toolName} 쪽에 자국이 났어요.`);
    state.hardnessMin = Math.max(state.hardnessMin ?? 0, toolHardness);
    result = `표본이 긁히지 않았어요. 이 표본의 모의 굳기는 <b>${toolHardness}보다 커요</b>.`;
  } else if (difference === 0) {
    summary = `약 ${toolHardness}`;
    showStatusMsg(`${toolName}과 표본의 굳기가 비슷해요.`);
    state.hardnessEstimate = toolHardness;
    result = `이 표본의 모의 굳기는 <b>약 ${toolHardness}</b>이에요.`;
  } else {
    summary = `${toolHardness}보다 작음`;
    showStatusMsg(`${toolName}으로 긁으니 표본에 자국이 남았어요.`);
    state.hardnessMax = Math.min(state.hardnessMax ?? Infinity, toolHardness);
    result = `표본에 긁힌 자국이 남았어요. 이 표본의 모의 굳기는 <b>${toolHardness}보다 작아요</b>.`;
  }
  recordTest('hardness', `<b>${toolName} (${toolHardness})</b> · ${result}`, summary);
}
