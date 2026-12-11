import { addedCatalog } from './added-catalog.mjs';
import { useCards } from './use-card-data.mjs';
import { acidObservation, hardnessLabel, magnetObservation, streakPlateResult } from './specimen-properties.mjs';
import { brokenImage, specimenImage } from './assets.mjs';
import { calciteDemoHtml } from './optics.mjs';

export const specimenLearning = {
  "granite": {
    "overview": "마그마가 땅속 깊은 곳에서 천천히 식어 굳은 암석이에요. 식는 동안 결정이 크게 자라 석영, 장석, 검은 흑운모 같은 알갱이가 눈에 잘 보여요. 북한산에서 화강암 바위 봉우리를 볼 수 있어요.",
    "compare": "현무암의 고운 바탕과 달리 화강암은 여러 색의 굵은 알갱이가 맞물려 있어요. 반려암도 결정이 굵으니 색 하나보다 밝은 결정과 어두운 결정의 비율을 함께 보세요."
  },
  "basalt": {
    "overview": "용암이 지표 가까이에서 빠르게 식어 굳은 암석이에요. 결정이 작고, 용암이 굳는 동안 갇혀 있던 기체 방울이 둥근 구멍을 남기기도 해요. 구멍이 없는 현무암도 있어요.",
    "compare": "화강암과 반려암에는 굵은 결정이 보이지만 이 현무암은 바탕의 알갱이가 작아요. 현무암과 안산암은 색이나 구멍이 비슷한 표본도 있으니 바탕과 그 속의 결정을 함께 살펴보세요."
  },
  "sandstone": {
    "overview": "모래 알갱이가 쌓이고, 알갱이 사이를 다른 물질이 붙여 주어 단단해진 암석이에요. 모래가 여러 번 쌓인 자리에는 줄무늬 같은 층이 남을 수 있어요.",
    "compare": "사암에는 모래 크기의 알갱이가 보여요. 이암의 알갱이는 훨씬 작고, 규암에서는 석영 알갱이가 단단하게 맞물려요. 방해석이 모래를 붙인 사암은 묽은 염산에 거품이 날 수 있어요."
  },
  "limestone": {
    "overview": "탄산칼슘이 많은 퇴적암이에요. 바다에 쌓인 작은 생물의 껍데기나 탄산칼슘 알갱이가 굳어 생기기도 해요. 우리나라 삼척과 단양에는 석회암이 물에 조금씩 녹아서 생긴 동굴이 있어요.",
    "compare": "대리암도 탄산칼슘이 많아 거품이 날 수 있어요. 석회암 표본의 고운 바탕과 대리암 표본의 설탕 알갱이처럼 반짝이는 결정을 돋보기로 비교해 보세요."
  },
  "quartz": {
    "overview": "화강암이나 모래에서 흔히 만나는 광물이에요. 맑은 것도 있고 우윳빛도 있어요. 충분히 자란 결정은 육각 기둥과 뾰족한 끝을 보일 수 있어요.",
    "compare": "맑은 색만으로 방해석과 구별하기는 어려워요. 석영은 더 단단하고 조개껍데기처럼 휜 면이 생길 수 있지만, 방해석은 일정한 평면을 따라 쪼개져요."
  },
  "gold": {
    "overview": "자연에서 작은 알갱이나 덩이 같은 금속 상태로 발견되기도 해요. 자연의 금에는 은이 조금 섞여 있기도 해요. 노란 금속빛이 나고, 두드리면 납작하게 펴져요.",
    "compare": "황철석도 노란 금속빛이 나요. 망치 결과에서 금이 눌려 펴지는 모습과 황철석이 각진 조각으로 깨지는 모습을 비교해 보세요."
  },
  "diamond": {
    "overview": "금강석을 다이아몬드라고도 불러요. 탄소로 이루어져 긁힘에 강하지만, 충격을 받으면 일정한 면을 따라 쪼개질 수 있어요. 보석으로 쓸 때는 깎고 닦아요.",
    "compare": "맑은 석영도 반짝이지만 굳기는 달라요. 망치 결과에서 석영의 휜 파단면과 금강석의 평평한 벽개면을 비교해 보세요."
  },
  "magnetite": {
    "overview": "철과 산소로 이루어진 검은 광물이에요. 자석에 잘 끌리고 여덟 면을 가진 결정으로 자라기도 해요.",
    "compare": "검은색 현무암과 겉빛이 비슷해요. 자철석이 섞인 암석도 자석에 끌릴 수 있으니, 끌리는 정도와 검은 조흔을 함께 비교하세요."
  },
  "calcite": {
    "overview": "탄산칼슘으로 이루어져 있고 석회암과 대리암에 많이 들어 있어요. 일정한 면을 따라 쪼개지면 비스듬한 상자처럼 보이고, 맑은 결정은 글자를 두 겹으로 보이게 하기도 해요.",
    "compare": "석영은 더 단단하고 깨진 면이 조개껍데기처럼 휘어 보일 수 있어요. 방해석이 많은 석회암도 묽은 염산에 거품이 나요. 이 두 표본에서는 비스듬한 결정면이 보이는지 살펴보세요."
  },
  "pyrite": {
    "overview": "철과 황이 결합한 광물이에요. 황동처럼 빛나고 네모난 입방체 결정이 자라기도 해요. 반짝임이 금과 비슷해 ‘바보의 금’이라고 부르기도 해요.",
    "compare": "금은 두드리면 납작하게 펴지고 황금빛 가루가 남아요. 황철석은 깨지고 초록빛이나 갈색빛을 띤 검은 가루가 남을 수 있어요."
  },
  "gabbro": {
    "overview": "마그마가 땅속에서 천천히 식어 굳은 암석이에요. 어두운 광물과 밝은 장석의 결정이 크게 자라서 흑백 얼룩처럼 보일 때가 많아요.",
    "compare": "현무암과 성분이 비슷하지만, 땅속에서 천천히 굳은 반려암은 알갱이가 커요. 화강암과 비교할 때는 두 표본에 보이는 밝고 어두운 결정의 비율을 보세요."
  },
  "gneiss": {
    "overview": "원래 암석이 땅속에서 높은 열과 압력을 받아 바뀐 암석이에요. 밝은 광물과 어두운 광물이 띠처럼 나뉠 수 있어요.",
    "compare": "이 편마암에는 밝은 광물과 어두운 광물이 띠처럼 모여 있어요. 사암의 퇴적층도 휘어질 수 있으니, 띠를 이룬 광물 결정과 모래가 쌓인 층을 함께 비교하세요."
  },
  "andesite": {
    "overview": "용암이 땅 위에서 굳은 암석이에요. 먼저 자란 밝은 결정이 나중에 굳은 고운 회색 바탕 속에 박힌 표본을 볼 수 있어요.",
    "compare": "현무암과 안산암 모두 큰 결정이나 둥근 구멍이 있는 표본이 있어요. 두 표본을 돋보기로 보고 바탕의 알갱이와 먼저 자란 큰 결정의 차이를 살펴보세요."
  },
  "marble": {
    "overview": "석회암이나 백운암이 열과 압력을 받아 바뀐 암석이에요. 이 표본에서는 방해석 알갱이가 다시 자라 설탕 알갱이처럼 반짝여요. 다른 광물이 섞이면 여러 색의 무늬가 생길 수 있어요.",
    "compare": "석회암과 대리암은 둘 다 모의 염산 실험에서 거품이 날 수 있어요. 돋보기로 대리암의 다시 자란 결정과 석회암의 고운 바탕을 비교하세요."
  },
  "talc": {
    "overview": "모스 굳기 1인 아주 무른 광물이에요. 얇은 층이 나뉘기 쉽고, 만졌을 때 비누처럼 매끈하게 느껴지는 표본도 있어요.",
    "compare": "석고도 무르지만 모스 굳기는 2예요. 화면의 굳기 실험과 돋보기로 활석의 얇은 층을 살펴보세요."
  },
  "gypsum": {
    "overview": "광물 안에 물 성분을 품고 있고 모스 굳기는 2예요. 투명한 판처럼 자라거나, 결이 실처럼 보이거나, 하얀 덩어리로 나타나요.",
    "compare": "활석은 더 쉽게 긁혀요. 석고의 투명한 판이나 섬유 같은 줄과 활석의 매끈한 얇은 층을 나란히 살펴보세요."
  },
  "fluorite": {
    "overview": "보라색, 초록색, 투명한 형석도 있어요. 네모난 상자처럼 자란 결정도 여러 방향으로 쪼개지면 삼각형 면이 보이는 팔면체 조각이 될 수 있어요.",
    "compare": "색깔은 표본마다 달라요. 방해석의 비스듬한 상자형 조각과 형석의 삼각형 벽개면을 망치 실험으로 비교해 보세요."
  },
  "apatite": {
    "overview": "인을 품고 있는 광물 무리예요. 초록빛이나 푸른빛의 기둥 모양 결정도 있어요. 인회석은 모스 굳기 5의 기준 광물이에요.",
    "compare": "굳기 실험에서 형석과 정장석을 골라 비교해 보세요. 우리 뼈와 이에는 인회석 무리와 관련된 아주 작은 결정이 들어 있어요. 뼈 보강용으로는 이 결정과 성질이 비슷한 재료를 만들어 써요."
  },
  "orthoclase": {
    "overview": "장석 무리의 한 광물이에요. 분홍색이나 살구색, 회백색 표본이 있어요. 화강암 안에서 크게 자란 모습으로 발견되기도 해요.",
    "compare": "석영과 화강암에 함께 들어 있는 경우가 많아요. 정장석은 거의 직각으로 만나는 두 쪼개짐 면이, 석영은 휘어진 깨짐 면이 보일 수 있어요."
  },
  "topaz": {
    "overview": "색이 없는 것도 있고 노란색이나 파란색을 띠는 것도 있어요. 모스 굳기 8로 단단하지만, 결정 밑면과 나란한 면을 따라 쪼개지기 쉬워요.",
    "compare": "석영보다 단단하지만 색은 서로 겹칠 수 있어요. 황옥의 평평한 밑면 쪼개짐과 석영의 굽은 파단면을 비교해 보세요."
  },
  "corundum": {
    "overview": "알루미늄과 산소가 결합한 광물이고, 모스 굳기가 9예요. 투명하고 붉은 보석 품질의 강옥은 루비, 그 밖의 색 보석 품질 강옥은 사파이어라고 불러요.",
    "compare": "석영과 황옥보다 긁힘에 더 강해요. 금강석보다는 무르며, 모의 망치 실험에서는 뚜렷한 벽개면보다 불규칙한 단면을 관찰해요."
  },
  "shale": {
    "overview": "아주 고운 진흙이 물속에 쌓여 굳은 퇴적암이에요. 진흙이 쌓인 층을 따라 얇고 납작한 조각으로 잘 갈라져요.",
    "compare": "이암도 진흙이 굳어 생겨요. 이 모의실험에서 셰일은 층을 따라 얇은 판으로 갈라지고, 이암은 더 두꺼운 덩어리로 깨져요."
  },
  "conglomerate": {
    "overview": "강이나 파도에 굴러 모서리가 둥글어진 자갈이 쌓이고, 자갈 사이를 다른 물질이 붙여서 굳은 퇴적암이에요. 자갈의 종류와 크기가 한 덩어리 안에서 다를 수 있어요.",
    "compare": "사암은 모래 알갱이, 역암은 더 큰 둥근 자갈이 눈에 띄어요. 방해석이 자갈을 붙인 역암은 묽은 염산에 거품이 날 수 있어요."
  },
  "quartzite": {
    "overview": "석영이 많은 사암이 열과 압력을 받아 바뀐 암석이에요. 모래 알갱이들이 다시 자라 서로 단단히 맞물려요.",
    "compare": "사암과 비교하면 규암에서 따로 떨어져 나오는 모래 알갱이가 적어요. 대리암과 밝은색이 비슷할 때는 모의 굳기와 염산 실험 결과를 함께 비교해 보세요."
  },
  "mudstone": {
    "overview": "고운 진흙이 쌓여 굳은 퇴적암이에요. 셰일처럼 얇은 판으로 잘 나뉘기보다 두껍고 불규칙한 덩어리로 깨지는 표본이 많아요.",
    "compare": "사암보다 알갱이가 훨씬 작아서 눈으로 보기 어려워요. 셰일 표본과 비교할 때는 갈라진 방향과 떨어져 나온 조각이 얼마나 얇은지 살펴보세요."
  },
  ...Object.fromEntries(addedCatalog.map(({ id, overview, compare, sources, imageCredit }) => [id, { overview, compare, sources, imageCredit }]))
};

const volcanicTextureSpecimens = [
  {
    id: 'basalt', name: '현무암', trait: '빛을 덜 반사하는 고운 바탕',
    surface: '이 표본에서는 작은 둥근 구멍이 보여요. 구멍이 없는 현무암도 있어요.',
    fracture: '깨진 면은 울퉁불퉁하고 거칠어 보여요.'
  },
  {
    id: 'obsidian', name: '흑요석', trait: '유리처럼 반짝이는 매끈한 면',
    surface: '빛이 매끈한 검은 면을 따라 길게 띠처럼 비쳐요.',
    fracture: '굴곡진 단면에 조개껍데기처럼 둥근 무늬가 보여요.'
  }
];

function volcanicTextureFigures(showFracture = false) {
  const imageFor = showFracture ? brokenImage : specimenImage;
  return `<div class="volcanic-texture-pair">${volcanicTextureSpecimens.map(rock => `
    <figure>
      <img src="${imageFor(rock.id + '-a')}" alt="${rock.name} ${showFracture ? '깨진 단면' : '겉면'}" width="240" height="180" loading="lazy" decoding="async">
      <figcaption>
        ${showFracture ? `<strong>${rock.name}</strong>${rock.fracture}` : `<strong>${rock.name}</strong><span>${rock.trait}</span>${rock.surface}`}
      </figcaption>
    </figure>`).join('')}</div>`;
}

export function volcanicTextureComparisonHtml() {
  return `<section class="volcanic-texture-comparison">
    <h4>검은 화산암 비교 · 현무암과 흑요석</h4>
    <p>두 표본 모두 어두워요. 빛이 비치는 모습과 표면의 조직을 먼저 살펴보세요.</p>
    ${volcanicTextureFigures()}
    <details class="specimen-properties">
      <summary>깨진 단면 나란히 보기</summary>
      ${volcanicTextureFigures(true)}
    </details>
  </section>`;
}

export function specimenLearningHtml(specimen) {
  const { overview, compare, sources, imageCredit } = specimenLearning[specimen.id];
  const streak = streakPlateResult(specimen);
  const cards = Object.values(useCards[specimen.id]);
  return `<div class="specimen-learning">
    <section>
      <h4>어떤 표본인가요?</h4>
      <p>${overview}</p>
    </section>
    ${['basalt', 'obsidian'].includes(specimen.id) ? volcanicTextureComparisonHtml() : ''}
    ${specimen.id === 'calcite' ? calciteDemoHtml() : ''}
    <section>
      <h4>비교 관찰</h4>
      <p>${compare}</p>
    </section>
    <details class="specimen-properties">
      <summary>표본의 성질과 실험 결과</summary>
      <dl>
        <div><dt>굳기</dt><dd>${hardnessLabel(specimen)}</dd></div>
        <div><dt>자석</dt><dd>${magnetObservation(specimen.magnetic)}</dd></div>
        <div><dt>묽은 염산</dt><dd>${acidObservation(specimen.acid)}</dd></div>
        <div><dt>조흔판</dt><dd>${streak.detail}</dd></div>
        <div><dt>망치</dt><dd>${specimen.logs.hammer}</dd></div>
      </dl>
      ${specimen.powderColor ? `<p class="property-note">이 광물을 고운 가루로 만들었을 때의 색은 ${specimen.powderColor}이에요.</p>` : ''}
      ${specimen.category !== '광물' ? '<p class="property-note">이 결과는 화면 속 표본에서 관찰한 예예요. 같은 암석도 알갱이와 성분이 다르면 결과가 달라질 수 있어요.</p>' : ''}
    </details>
    <section>
      <h4>쓰임새</h4>
      <div class="use-card-grid">
        ${cards.map(card => `<article class="use-card">
          <img src="${card.image}" alt="${card.alt}" loading="lazy" decoding="async" onerror="this.hidden=true">
          <div class="use-card-copy"><h5>${card.title}</h5><p>${card.caption}</p></div>
        </article>`).join('')}
      </div>
    </section>
    ${sources ? `<details class="specimen-properties">
      <summary>검증 자료</summary>
      <p>이미지 자료 · ${imageCredit}</p>
      <ul>${sources.map(source => `<li><a class="underline" href="${source.url.replaceAll('&', '&amp;')}" target="_blank" rel="noopener noreferrer">${source.title}</a></li>`).join('')}</ul>
    </details>` : ''}
  </div>`;
}
