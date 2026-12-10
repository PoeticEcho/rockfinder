import { specimenImage } from './assets.mjs';

function rock({ id, name, en, category, desc, hardness, hammer, ...details }) {
  return {
    id, name, en, category, subcat: category === '퇴적암' ? '쇄설성 퇴적암' : '변성암',
    difficulty: 'advanced', desc, hardness, img: specimenImage(id),
    fallbackColors: ['#687466', '#383f3b'],
    magnetic: false, acid: false, hammer_type: 'fracture', streakPlate: 'no-powder',
    logs: {
      magnify: desc, hammer
    },
    ...details
  };
}

export const ADDITIONAL_ROCKS = [
  rock({
    id: 'shale', name: '셰일', en: 'Shale', category: '퇴적암', hardness: 3,
    hammer_type: 'layered',
    desc: '알갱이는 눈에 잘 안 보이고 얇은 층이 여러 겹 포개져 있어요.',
    hammer: '층과 나란한 방향으로 얇고 편평한 조각이 떨어져 나왔어요.',
    correctAnswer: '아주 고운 진흙이 쌓여 굳은 암석이에요. 얇은 판으로 잘 갈라지는 성질이 특징이에요.',
    realWorld: '일부 셰일은 벽돌을 만들거나 시멘트 원료를 섞을 때 쓰여요.'
  }),
  rock({
    id: 'conglomerate', name: '역암', en: 'Conglomerate', category: '퇴적암', hardness: 6,
    desc: '둥글게 닳은 자갈 여러 개가 작은 알갱이 사이에 박혀 있어요.',
    hammer: '자갈 주변과 알갱이 사이를 지나 울퉁불퉁하게 깨졌어요.',
    correctAnswer: '둥근 자갈이 모래 같은 작은 퇴적물과 함께 굳은 암석이에요. 둥근 자갈은 지름이 2 mm보다 커요.',
    realWorld: '단단하고 무늬가 뚜렷한 것은 장식용 석재로 쓰여요.'
  }),
  rock({
    id: 'quartzite', name: '규암', en: 'Quartzite', category: '변성암', hardness: 7,
    streakPlate: 'scratch',
    desc: '밝은 표면에 작은 알갱이들이 서로 맞물려 있고 반짝이는 면이 보여요.',
    hammer: '알갱이가 흩어지기보다 알갱이를 가로질러 각진 조각으로 깨졌어요.',
    correctAnswer: '석영이 많은 사암이 열과 압력을 받아 변성되면 석영 알갱이가 서로 맞물린 규암이 될 수 있어요.',
    realWorld: '단단한 성질을 이용해 건축 마감재나 바닥재로 쓰여요.'
  }),
  rock({
    id: 'mudstone', name: '이암', en: 'Mudstone', category: '퇴적암', hardness: 3,
    desc: '고운 알갱이로 이루어져 표면이 매끈하고 뚜렷한 판 모양 층은 보이지 않아요.',
    hammer: '얇은 판 여러 장보다 둔한 모서리가 있는 덩어리로 깨졌어요.',
    correctAnswer: '점토와 실트처럼 눈에 잘 보이지 않는 고운 퇴적물이 쌓여 굳은 암석이에요.',
    realWorld: '성분이 알맞은 이암은 부순 뒤 점토질 건축 재료의 원료로 쓸 수 있어요.'
  })
];
