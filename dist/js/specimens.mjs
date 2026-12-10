import { addedCatalog } from './added-catalog.mjs';
import { specimenImage } from './assets.mjs';
import { ADDITIONAL_ROCKS } from './additional-rocks.mjs';
const MAX_TESTS = 5;
const STORAGE_KEY = 'geology_detective_v2_save';

function makeFallbackSvg(label, color1, color2) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${color1}"/><stop offset="100%" stop-color="${color2}"/></linearGradient></defs>
    <rect width="400" height="400" fill="#0f172a"/>
    <polygon points="110,270 85,180 155,105 265,115 315,195 275,295 170,310" fill="url(#g)" stroke="#ffffff" stroke-width="4" opacity="0.92"/>
    <text x="200" y="365" fill="#e2e8f0" font-family="sans-serif" font-size="20" font-weight="bold" text-anchor="middle">${label}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

const MINERALS = [
  {
    id: 'granite', name: '화강암', en: 'Granite', category: '화성암', subcat: '심성암', difficulty: 'basic',
    desc: '밝은 색, 굵은 결정 알갱이(조립질)',
    img: specimenImage('granite'),
    fallbackColors: ['#e2e8f0', '#94a3b8'],
    hardness: 7, magnetic: false, acid: false, hammer_type: 'fracture', streakPlate: 'scratch',
    logs: {
      magnify: '흰색·분홍색·검은색 광물 알갱이가 눈으로 뚜렷하게 보여요! (조립질, 줄무늬 없음)',
      hammer: '단단하게 버티다가 불규칙하고 거칠게 깨졌어요.'
    },
    correctAnswer: '마그마가 지하 깊은 곳에서 천천히 식어 결정이 크고(조립질) 밝은 색을 띠며, 띠(엽리)가 없어요.',
    realWorld: '단단하고 매끄럽게 다듬을 수 있어 건물 외장재나 기념비로 써요.'
  },
  {
    id: 'basalt', name: '현무암', en: 'Basalt', category: '화성암', subcat: '화산암', difficulty: 'basic',
    desc: '어두운 흑회색, 작은 구멍(기공)',
    img: specimenImage('basalt'),
    fallbackColors: ['#334155', '#0f172a'],
    hardness: 6, magnetic: false, acid: false, hammer_type: 'fracture', streakPlate: 'no-powder',
    logs: {
      magnify: '어두운 검은색이고 알갱이가 매우 작아요(세립질). 용암이 굳을 때 기체 방울이 남긴 구멍(기공)이 송송 보여요!',
      hammer: '울퉁불퉁하고 날카롭게 깨졌어요.'
    },
    correctAnswer: '용암이 지표에서 빠르게 식어 알갱이가 작고(세립질) 어두우며, 이 표본에는 기체 방울이 남긴 구멍도 보여요.',
    realWorld: '제주에서는 현무암을 깎아 돌하르방을 만들고 돌담도 쌓았어요. 부순 현무암은 도로에 쓰는 골재로도 활용해요.'
  },
  {
    id: 'sandstone', name: '사암', en: 'Sandstone', category: '퇴적암', subcat: '쇄설성 퇴적암', difficulty: 'basic',
    desc: '모래 알갱이가 굳어진 암석',
    img: specimenImage('sandstone'),
    fallbackColors: ['#d97706', '#92400e'],
    hardness: 6, magnetic: false, acid: false, hammer_type: 'fracture', streakPlate: 'loose-grains',
    logs: {
      magnify: '까슬까슬한 모래 알갱이들이 차곡차곡 뭉쳐 있는 모습이 보여요!',
      hammer: '부서지면서 작은 모래 알갱이들이 떨어져 나와요.'
    },
    correctAnswer: '모래 크기의 퇴적물이 쌓이고 다져져 만들어진 대표적인 퇴적암이에요.',
    realWorld: '단단하고 잘 다듬어지는 사암은 건물 외벽과 정원 포장석으로 쓰여요.'
  },
  {
    id: 'limestone', name: '석회암', en: 'Limestone', category: '퇴적암', subcat: '화학적·유기적 퇴적암', difficulty: 'basic',
    desc: '탄산칼슘 성분, 염산에 거품 반응',
    img: specimenImage('limestone'),
    fallbackColors: ['#cbd5e1', '#94a3b8'],
    hardness: 3, magnetic: false, acid: true, hammer_type: 'fracture', streakPlate: 'white',
    logs: {
      magnify: '회백색의 매끈하고 고운 암석 표면이 보여요. 큰 알갱이나 뚜렷한 결정면은 보이지 않아요.',
      hammer: '깨진 면이 울퉁불퉁하고 뚜렷한 큰 결정면은 보이지 않아요.',
      acid: '보글보글! 이산화탄소 거품이 올라와요!'
    },
    correctAnswer: '이 표본은 방해석이 많은 암석이에요. 방해석의 굳기는 3이고, 묽은 염산과 만나면 이산화탄소 거품을 내요.',
    realWorld: '탄산칼슘이 많아 시멘트를 만드는 원료로 써요.'
  },
  {
    id: 'quartz', name: '석영', en: 'Quartz', category: '광물', subcat: '규산염 광물', difficulty: 'basic', mohsRank: 7,
    desc: '유리 광택, 경도 7, 육각 기둥 결정',
    img: specimenImage('quartz'),
    fallbackColors: ['#f8fafc', '#cbd5e1'],
    hardness: 7, magnetic: false, acid: false, hammer_type: 'fracture', streakPlate: 'scratch', powderColor: '흰색',
    logs: {
      magnify: '✨ 유리처럼 투명하고 반짝이는 육각 기둥 모양의 결정이 보여요!',
      hammer: '일정한 면으로 쪼개지지 않고 조개껍데기 모양으로 깨졌어요.'
    },
    correctAnswer: '석영은 모스 굳기 7의 기준 광물이에요. 유리 같은 광택이 나고 깨진 면이 조개껍데기처럼 휘어 보일 수 있어요.',
    realWorld: '석영이 풍부한 모래는 유리의 원료예요. 규칙적으로 떨리는 석영 결정은 시계 부품에 쓰고, 석영이 풍부한 원료를 정제해 반도체에 쓰는 규소를 얻어요.'
  },
  {
    id: 'gold', name: '금', en: 'Gold', category: '광물', subcat: '원소 광물', difficulty: 'basic',
    desc: '황금색 금속 광택, 무르고 두드리면 얇게 펴짐',
    img: specimenImage('gold'),
    fallbackColors: ['#facc15', '#b45309'],
    hardness: 2.5, hardnessRange: [2.5, 3], magnetic: false, acid: false, hammer_type: 'malleable', streakPlate: 'gold',
    logs: {
      magnify: '✨ 따뜻하고 진한 황금빛 금속 광택이 번쩍여요!',
      hammer: '🔨 깨지지 않고 얇고 납작하게 펴졌어요! (두드리면 펴지는 성질인 전성)'
    },
    correctAnswer: '금은 굳기가 약 2.5~3으로 무른 편이에요. 노란 가루가 묻어나고 두드리면 얇게 펴지는 성질을 함께 살펴보세요.',
    realWorld: '아주 얇게 펼 수 있어 금박을 만들고, 전기가 잘 통하고 쉽게 부식되지 않아 일부 전자기기 접점을 얇게 덮는 데 써요.'
  },
  {
    id: 'diamond', name: '금강석 (다이아몬드)', en: 'Diamond', category: '광물', subcat: '원소 광물', difficulty: 'basic', mohsRank: 10,
    desc: '모스 굳기 10 (모스 기준 광물 중 가장 단단함)',
    img: specimenImage('diamond'),
    fallbackColors: ['#e0f2fe', '#38bdf8'],
    hardness: 10, magnetic: false, acid: false, hammer_type: 'cleavage', streakPlate: 'scratch',
    logs: {
      magnify: '💎 눈부신 금강 광택과 정팔면체 계열의 투명한 결정면이 빛나요!',
      hammer: '충격을 받은 표본이 결정의 일정한 면을 따라 쪼개졌어요. 긁힘에 강해도 충격으로 깨질 수 있어요.'
    },
    correctAnswer: '탄소로 이루어진 금강석은 모스 굳기 10의 기준 광물이에요. 긁힘에 강해도 충격을 받으면 일정한 면을 따라 쪼개질 수 있어요.',
    realWorld: '보석뿐 아니라 초정밀 절삭 공구, 암반 시추용 드릴 비트에 활용돼요.'
  },
  {
    id: 'magnetite', name: '자철석', en: 'Magnetite', category: '광물', subcat: '산화 광물', difficulty: 'basic',
    desc: '강한 자성, 검은색 금속 광택',
    img: specimenImage('magnetite'),
    fallbackColors: ['#475569', '#0f172a'],
    hardness: 6, hardnessRange: [5.5, 6.5], magnetic: true, acid: false, hammer_type: 'fracture', streakPlate: 'black',
    logs: {
      magnify: '묵직한 흑철색의 금속 광택을 띠는 결정들이 모여 있어요.',
      hammer: '불규칙하게 단단히 깨졌어요.'
    },
    correctAnswer: '자철석은 철과 산소로 이루어진 광물(Fe₃O₄)이에요. 자석에 강하게 끌리고 조흔색은 검은색이에요.',
    realWorld: '철을 얻는 중요한 광석이에요. 자철석 중 스스로 자석처럼 행동하는 표본은 초기 나침반의 재료로 쓰였어요.'
  },
  {
    id: 'calcite', name: '방해석', en: 'Calcite', category: '광물', subcat: '탄산염 광물', difficulty: 'basic', mohsRank: 3,
    desc: '마름모 쪼개짐, 염산 거품, 복굴절',
    img: specimenImage('calcite'),
    fallbackColors: ['#f1f5f9', '#cbd5e1'],
    hardness: 3, magnetic: false, acid: true, hammer_type: 'cleavage', streakPlate: 'white',
    logs: {
      magnify: '기울어진 마름모꼴 투명 결정이에요! 글자 위에 올리면 두 개로 겹쳐 보이는 복굴절 특징이 있어요.',
      hammer: '일정한 각도의 매끈한 평행사변형 면을 가진 입체 조각으로 쪼개졌어요! (벽개)',
      acid: '보글보글! 묽은 염산에 강한 거품이 일어나요!'
    },
    correctAnswer: '방해석은 모스 굳기 3의 기준 광물이에요. 묽은 염산에 거품을 내고, 일정한 면을 따라 쪼개지면 비스듬한 상자 모양이 생길 수 있어요.',
    realWorld: '맑은 방해석은 빛을 나누는 광학 부품에 쓰여요. 고운 탄산칼슘 가루는 종이와 페인트에도 쓰여요.'
  },
  {
    id: 'pyrite', name: '황철석', en: 'Pyrite', category: '광물', subcat: '황화 광물', difficulty: 'basic',
    desc: '"바보의 금", 정육면체 황동색 결정',
    img: specimenImage('pyrite'),
    fallbackColors: ['#ca8a04', '#713f12'],
    hardness: 6.5, hardnessRange: [6, 6.5], magnetic: false, acid: false, hammer_type: 'fracture', streakPlate: 'green-black',
    logs: {
      magnify: '✨ 금처럼 보이지만 차가운 황동빛 정육면체(주사위) 모양 결정이 반짝여요!',
      hammer: '펴지지 않고 바스러지며 불규칙하게 깨졌어요!'
    },
    correctAnswer: '금과 닮아 "바보의 금"이라 불려요. 굳기는 약 6~6.5이고, 녹흑색에서 갈흑색 가루가 남을 수 있어요. 두드리면 부스러지는 성질도 단서예요.',
    realWorld: '황산을 만드는 원료로 쓰였고, 옛날에는 부싯돌과 함께 불꽃을 내는 데 쓰였어요.'
  },
  {
    id: 'gabbro', name: '반려암', en: 'Gabbro', category: '화성암', subcat: '심성암', difficulty: 'advanced',
    desc: '어두운 색, 큰 광물 알갱이(조립질)',
    img: specimenImage('gabbro'),
    fallbackColors: ['#475569', '#1e293b'],
    hardness: 6, magnetic: false, acid: false, hammer_type: 'fracture', streakPlate: 'no-powder',
    logs: {
      magnify: '짙은 녹흑색·회흑색의 큰 결정 알갱이들이 빽빽하게 맞물려 있어요. 구멍은 없어요!',
      hammer: '매우 단단하고 불규칙하게 깨졌어요.'
    },
    correctAnswer: '현무암질 마그마가 지하 깊은 곳에서 천천히 식어 어둡고 알갱이가 큰 심성암이에요.',
    realWorld: '매끄럽게 닦은 반려암으로 상판이나 기념석을 만들어요. 석재 시장에서는 일부를 흑화강석이라는 이름으로 판매해요.'
  },
  {
    id: 'gneiss', name: '편마암', en: 'Gneiss', category: '변성암', subcat: '광역 변성암', difficulty: 'advanced',
    desc: '밝고 어두운 굵은 줄무늬(엽리/편마구조)',
    img: specimenImage('gneiss'),
    fallbackColors: ['#94a3b8', '#334155'],
    hardness: 6.5, magnetic: false, acid: false, hammer_type: 'fracture', streakPlate: 'no-powder',
    logs: {
      magnify: '흰색 광물 띠와 검은색 운모 띠가 번갈아 물결처럼 줄무늬(엽리)를 이루고 있어요!',
      hammer: '거칠게 깨졌고, 조각 표면에도 밝고 어두운 띠가 보여요.'
    },
    correctAnswer: '화강암 등이 지하 깊은 곳에서 높은 열과 압력을 받아 광물이 띠 모양으로 재배열된 변성암이에요.',
    realWorld: '단단하고 띠무늬가 뚜렷한 편마암은 건물 외벽이나 바닥을 마감하는 석재로 쓰여요.'
  },
  {
    id: 'andesite', name: '안산암', en: 'Andesite', category: '화성암', subcat: '화산암', difficulty: 'advanced',
    desc: '중간 회색, 세립질 바탕에 흩어진 결정',
    img: specimenImage('andesite'),
    fallbackColors: ['#64748b', '#334155'],
    hardness: 6, magnetic: false, acid: false, hammer_type: 'fracture', streakPlate: 'no-powder',
    logs: {
      magnify: '고운 회색 바탕에 밝은 결정 몇 개가 눈에 띄어요. 바탕과 결정의 크기를 비교해 보세요.',
      hammer: '거칠고 불규칙하게 깨졌어요.'
    },
    correctAnswer: '안데스 산맥에서 이름이 유래한 중성 조성의 화산암이에요. 이 표본에서는 고운 바탕과 그 속의 큰 결정이 함께 보여요.',
    realWorld: '단단한 안산암을 골라 부수면 도로를 만드는 골재로 쓸 수 있어요. 우리나라 경상분지에도 안산암이 나타나요.'
  },
  {
    id: 'marble', name: '대리암', en: 'Marble', category: '변성암', subcat: '접촉·광역 변성암', difficulty: 'advanced',
    desc: '석회암이 변성, 반짝이는 재결정, 염산 반응',
    img: specimenImage('marble'),
    fallbackColors: ['#f8fafc', '#cbd5e1'],
    hardness: 3, magnetic: false, acid: true, hammer_type: 'fracture', streakPlate: 'white',
    logs: {
      magnify: '✨ 설탕 알갱이처럼 반짝이는 하얀 결정들이 촘촘히 재결정되어 있어요!',
      hammer: '충격을 받은 부분이 깨지며 반짝이는 결정면이 드러나요.',
      acid: '보글보글! 묽은 염산이 닿은 자리에 거품이 모여요.'
    },
    correctAnswer: '석회암이나 백운암이 열과 압력을 받아 바뀐 암석이에요. 이 방해석질 표본에는 설탕처럼 반짝이는 결정이 보이고 묽은 염산에 거품이 나요.',
    realWorld: '매끄럽게 다듬으면 건물 바닥이나 벽을 꾸밀 수 있어요. 다비드상 조각과 타지마할 건축에도 쓰였어요.'
  },
  {
    id: 'talc', name: '활석', en: 'Talc', category: '광물', subcat: '규산염 광물', difficulty: 'advanced', mohsRank: 1,
    desc: '모스 굳기 1 (가장 무름), 비누처럼 매끄러움',
    img: specimenImage('talc'),
    fallbackColors: ['#f1f5f9', '#cbd5e1'],
    hardness: 1, magnetic: false, acid: false, hammer_type: 'cleavage', streakPlate: 'white',
    logs: {
      magnify: '진주 광택이 도는 연녹색·흰색의 부드러운 덩어리로, 만지면 비누처럼 미끌미끌해요!',
      hammer: '아주 약한 충격에도 얇은 판 모양으로 쉽게 쪼개져요.'
    },
    correctAnswer: '활석은 모스 굳기 1의 기준 광물이에요. 손톱으로 긁을 수 있고 비누처럼 매끄럽게 느껴질 수 있어요.',
    realWorld: '고운 활석을 일부 플라스틱에 넣어 잘 휘지 않도록 해요. 종이나 도자기를 만드는 데도 쓰여요.'
  },
  {
    id: 'gypsum', name: '석고', en: 'Gypsum', category: '광물', subcat: '황산염 광물', difficulty: 'advanced', mohsRank: 2,
    desc: '모스 굳기 2, 손톱으로 긁히는 투명·백색 결정',
    img: specimenImage('gypsum'),
    fallbackColors: ['#f8fafc', '#e2e8f0'],
    hardness: 2, magnetic: false, acid: false, hammer_type: 'cleavage', streakPlate: 'white',
    logs: {
      magnify: '투명하거나 뽀얀 가느다란 결정들이 여러 방향으로 뻗어 있어요.',
      hammer: '특히 잘 쪼개지는 면을 따라 얇고 반듯한 조각이 떨어졌어요.'
    },
    correctAnswer: '석고는 모스 굳기 2의 기준 광물이에요. 화면의 손톱에 긁히고 묽은 염산을 떨어뜨린 자리에서는 눈에 보이는 거품이 없어요.',
    realWorld: '가공한 석고는 건물 안쪽 벽판이나 미술용 석고 모형에 쓰여요.'
  },
  {
    id: 'fluorite', name: '형석', en: 'Fluorite', category: '광물', subcat: '할로겐화 광물', difficulty: 'advanced', mohsRank: 4,
    desc: '모스 굳기 4, 보라·청록 정육면체 결정, 형광성',
    img: specimenImage('fluorite'),
    fallbackColors: ['#a855f7', '#581c87'],
    hardness: 4, magnetic: false, acid: false, hammer_type: 'cleavage', streakPlate: 'white',
    logs: {
      magnify: '✨ 보랏빛이 감도는 투명한 정육면체(주사위) 결정이 아름답게 모여 있어요!',
      hammer: '반듯한 면을 따라 쪼개졌어요. 삼각형 면을 가진 조각이 보여요.'
    },
    correctAnswer: '형석은 모스 굳기 4의 기준 광물이에요. 네모난 결정도 일정한 면으로 쪼개지면 삼각형 면을 가진 조각이 생길 수 있어요.',
    realWorld: '형석과 같은 성분의 투명한 결정을 인공으로 만들면 색 번짐을 줄이는 정밀 렌즈에 쓸 수 있어요.'
  },
  {
    id: 'apatite', name: '인회석', en: 'Apatite', category: '광물', subcat: '인산염 광물', difficulty: 'advanced', mohsRank: 5,
    desc: '모스 굳기 5, 청록·녹색 육각 기둥 결정',
    img: specimenImage('apatite'),
    fallbackColors: ['#10b981', '#065f46'],
    hardness: 5, magnetic: false, acid: false, hammer_type: 'fracture', streakPlate: 'white',
    logs: {
      magnify: '유리 광택이 도는 맑은 연녹색·청록색 육각 기둥 결정이 보여요!',
      hammer: '쉽게 깨지며 불규칙한 파편이 생겼어요.'
    },
    correctAnswer: '인회석은 모스 굳기 5의 기준 광물이에요. 화면에서 굳기 5.5로 정한 유리판으로 긁으면 자국이 남아요.',
    realWorld: '인회석이 든 인광석을 가공해 인산 비료를 만들어요. 뼈 보강에는 몸속의 인산칼슘 결정과 성질이 비슷한 인공 재료를 써요.'
  },
  {
    id: 'orthoclase', name: '정장석', en: 'Orthoclase', category: '광물', subcat: '규산염 광물', difficulty: 'advanced', mohsRank: 6,
    desc: '모스 굳기 6, 분홍·유백색, 직각(90°) 쪼개짐',
    img: specimenImage('orthoclase'),
    fallbackColors: ['#fbcfe8', '#d97706'],
    hardness: 6, magnetic: false, acid: false, hammer_type: 'cleavage', streakPlate: 'white',
    logs: {
      magnify: '연분홍색·크림색의 불투명한 결정면이 반듯하게 빛나요! 거의 직각으로 만나는 평평한 면을 찾아보세요.',
      hammer: '두 방향이 거의 직각을 이루며 매끈하게 쪼개졌어요! (벽개)'
    },
    correctAnswer: '정장석은 모스 굳기 6의 기준 광물이에요. 쪼개진 면 두 개가 거의 직각으로 만날 수 있어요.',
    realWorld: '일부 도자기와 유약을 만들 때 정장석을 포함한 장석 원료를 써요.'
  },
  {
    id: 'topaz', name: '황옥', en: 'Topaz', category: '광물', subcat: '규산염 광물', difficulty: 'advanced', mohsRank: 8,
    desc: '모스 굳기 8, 석영을 긁는 투명·푸른/황금 보석 결정',
    img: specimenImage('topaz'),
    fallbackColors: ['#38bdf8', '#0284c7'],
    hardness: 8, magnetic: false, acid: false, hammer_type: 'cleavage', streakPlate: 'scratch',
    logs: {
      magnify: '✨ 옅은 꿀빛 기둥 모양 결정의 면이 유리처럼 빛나요.',
      hammer: '매우 단단하지만 밑면 한 방향으로는 반듯하게 쪼개질 수 있어요.'
    },
    correctAnswer: '모스 굳기계 8번 표준 광물로, 석영(7)을 긁을 만큼 단단하지만 강옥(9)에는 긁혀요.',
    realWorld: '11월의 탄생석(토파즈)으로 유명한 보석 광물이에요.'
  },
  {
    id: 'corundum', name: '강옥', en: 'Corundum', category: '광물', subcat: '산화 광물', difficulty: 'advanced', mohsRank: 9,
    desc: '모스 굳기 9 (루비·사파이어의 광물)',
    img: specimenImage('corundum'),
    fallbackColors: ['#f43f5e', '#881337'],
    hardness: 9, magnetic: false, acid: false, hammer_type: 'fracture', streakPlate: 'scratch', powderColor: '흰색',
    logs: {
      magnify: '✨ 푸른색을 띤 통 모양 결정에서 층층이 색이 달라 보이는 부분을 찾아보세요.',
      hammer: '쪼개짐 없이 매우 단단하게 버티다가 거칠게 깨져요.'
    },
    correctAnswer: '강옥은 모스 굳기 9의 기준 광물이에요. 보석으로 쓸 만큼 맑은 붉은 강옥은 루비, 그 밖의 색을 띤 보석 품질의 강옥은 사파이어라고 해요.',
    realWorld: '인공 강옥은 사포와 연마 공구에 쓰여요. 투명한 합성 사파이어는 일부 시계의 덮개에 쓰여요.'
  },
  ...ADDITIONAL_ROCKS,
  ...addedCatalog.map(entry => ({
    id: entry.id,
    name: entry.name,
    en: entry.en,
    category: entry.category,
    subcat: entry.subcat,
    hardness: entry.experiments.hardness,
    hardnessRange: entry.experiments.hardnessRange,
    magnetic: entry.experiments.magnetic,
    acid: entry.experiments.acid,
    hammer_type: entry.experiments.hammer_type,
    streakPlate: entry.experiments.streakPlate,
    streakPowder: entry.experiments.streakPowder,
    powderColor: entry.experiments.powderColor,
    img: specimenImage(`${entry.id}-a`),
    fallbackColors: ['#527b6b', '#18362e'],
    logs: { magnify: entry.observation.trait, hammer: entry.experiments.hammerDetail },
    brokenPhotos: entry.brokenPhotos,
    catalogAddition: true,
    correctAnswer: entry.overview,
    realWorld: entry.uses[0].caption
  }))
].map((specimen, index) => ({ ...specimen, catalogNumber: index + 1 }));

export { MAX_TESTS, STORAGE_KEY, MINERALS, makeFallbackSvg };
