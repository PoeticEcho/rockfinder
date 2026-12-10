const streakPlateResults = {
  scratch: {
    label: '판에 흠집',
    detail: '조흔판에 흠집이 났어요. 이 판에서는 표본 가루의 색을 확인하기 어려워요.'
  },
  'no-powder': {
    label: '가루색 확인 어려움',
    detail: '이 표본을 문지른 자리에서 뚜렷한 가루색을 확인하기 어려워요.'
  },
  'loose-grains': {
    label: '모래 알갱이 떨어짐',
    detail: '작은 모래 알갱이가 떨어졌어요. 이 판에서는 고운 가루의 색을 확인하기 어려워요.'
  },
  white: { label: '흰 가루', detail: '조흔판에 흰 가루가 묻었어요.', color: '#ffffff' },
  gold: { label: '황금빛 가루', detail: '조흔판에 황금빛이 도는 노란 가루가 묻었어요.', color: '#FFD700' },
  black: { label: '검은 가루', detail: '조흔판에 검은 가루가 묻었어요.', color: '#1e293b' },
  'green-black': {
    label: '녹흑색 가루',
    detail: '겉은 황동빛인데 판에는 초록빛이 살짝 도는 검은 가루가 묻었어요. 다른 표본에서는 갈색빛이 도는 검은 가루가 보이기도 해요.',
    color: '#233024'
  }
};

export function streakPlateResult(specimen) {
  return specimen.streakPlate === 'powder' ? specimen.streakPowder : streakPlateResults[specimen.streakPlate];
}

export function hardnessLabel(specimen) {
  if (specimen.mohsRank) return `모스 굳기 ${specimen.mohsRank}`;
  if (specimen.hardnessRange) {
    const [min, max] = specimen.hardnessRange;
    return `모스 굳기 약 ${min === max ? min : `${min}~${max}`}`;
  }
  return `표본의 모의 굳기 ${specimen.hardness}`;
}

export const magnetObservation = attracted => attracted ? '강하게 끌림' : '뚜렷한 끌림 없음';
export const acidObservation = bubbles => bubbles ? '거품 발생' : '눈에 보이는 거품 없음';
