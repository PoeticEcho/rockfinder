# 암석 탐험대

도감과 자유실험에서 암석·광물의 성질을 비교하는 한국어 학습 게임입니다. 도감의 화성암 탭에서는 대표 화성암 6종을 알갱이 크기와 색 경향으로 비교할 수 있습니다. 기초 수사, 모스 기준 광물 10종, 심화 수사, 시간 제한 수사, 스피드 퀴즈, 도감, 자유실험과 과학송을 제공합니다.

[암석 탐험대 플레이](https://findrock.zap15.chatgpt.site/) · [코드·에셋과 GitHub용 파일 다운로드](https://findrock.zap15.chatgpt.site/source/)

도감에는 암석·광물 32종이 있습니다. 표본마다 관찰 이미지와 쓰임새 카드 3장을 볼 수 있어요. 29번 달마시안 재스퍼에서는 판매 이름과 화성암 분류를 비교하고, 30번 흑요석은 현무암과 나란히 놓고 겉면과 깨진 단면을 관찰합니다.

[25종 과학 검증 기록](https://findrock.zap15.chatgpt.site/source/rock-explorers-science-audit.md)에 교육과정 근거와 표본별 실험 설명, 쓰임새 카드 검토 결과를 정리했습니다. 같은 문서를 [소스 다운로드 페이지](https://findrock.zap15.chatgpt.site/source/)에서 개별 파일로 받을 수 있습니다.

## GitHub Pages에 게시하기

1. [소스 ZIP](https://findrock.zap15.chatgpt.site/source/)을 같은 폴더에 모두 풀고 게임 소스의 `dist/` **안에 있는 파일과 폴더 전체**를 배포할 브랜치의 루트에 복사합니다. `index.html`, `assets/`, `js/`, CSS 파일의 상대 위치를 유지합니다. Jekyll 처리를 생략하려면 같은 위치에 빈 `.nojekyll` 파일을 둡니다.
2. 저장소에서 **Settings → Pages → Build and deployment**를 열고 **Deploy from a branch**를 선택합니다.
3. 배포할 브랜치(예: `main`)와 **/(root)**를 선택한 뒤 **Save**를 누릅니다. 게시 주소는 같은 화면에서 확인할 수 있습니다.

[GitHub Pages 게시 위치 설정 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 공유 이미지 설정

- **GitHub 저장소 링크**에 표시되는 미리보기는 저장소 **Settings → General → Social preview**에서 내려받은 `og.png`를 업로드해 설정합니다.
- **GitHub Pages 게임 링크**의 미리보기는 `index.html` 안의 `og:image`와 `twitter:image` 값으로 설정합니다. 자체 이미지를 사용하려면 배포 폴더의 `og.png`를 가리키는 전체 HTTPS 주소를 두 곳에 입력하세요. 예를 들어 프로젝트가 `findrock` 저장소라면 `https://USERNAME.github.io/findrock/og.png` 형태입니다.

[GitHub 저장소 소셜 미리보기 설정 안내](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview)

## 로컬에서 실행하기

저장소 루트에서 `python -m http.server 8000 --directory dist`를 실행한 뒤 브라우저에서 `http://localhost:8000`을 엽니다. `dist/`의 내용만 따로 복사한 경우에는 그 폴더에서 `python -m http.server 8000`을 실행하세요. 효과음은 브라우저에서 합성하며 별도의 음원이나 API 키가 필요하지 않습니다.

## 수업에서 읽어 줄 질문

- 석회암과 대리암 모두 거품이 났어요. 어느 쪽이 대리암인지 판단하려면 결정 알갱이에서 무엇을 더 살펴봐야 할까요?
- 표본이 유리판(이 모형에서 5.5)에 긁히지 않았어요. 이 결과로 굳기에 대해 어디까지 말할 수 있나요? 다음 도구를 골라 보세요.
- 반짝이는 노란 표본이 두 개예요. 하나는 두드리면 펴지고 하나는 부서져요. 조흔판에서 어떤 증거를 더 얻을 수 있을까요?

표본과 파편은 특징을 강조한 교육용 삽화입니다. 암석의 굳기·자석 반응·조흔은 구성 광물과 실험 지점에 따라 달라질 수 있습니다. 게임은 표본별 한 사례를 사용합니다. 모스 척도는 긁힘에 대한 상대 순서이며, 두 단계의 차이가 일정한 물리량을 뜻하지 않습니다. 긁히는 성질과 충격에 깨지는 성질을 구별해 지도하세요. 조흔판의 자국은 가루인지 판의 흠집인지 구분해서 읽습니다. 실제 산·타격 실험은 교사가 학교 안전 절차에 따라 지도합니다.

## 참고 자료

- [미국 지질조사국 · 흑요석의 유리질과 생성](https://volcanoes.usgs.gov/vsc/glossary/obsidian.html)
- [미국보석학회 학술지 · 달마시안 스톤의 구성 광물과 판매 이름](https://www.gia.edu/gems-gemology/fall-2017-dalmatian-jasper)
- [미국 국립공원관리청 · 모스 굳기 척도](https://www.nps.gov/articles/mohs-hardness-scale.htm)
- [미국 국립공원관리청 · 암석과 광물 감별 수업](https://home.nps.gov/teachers/classrooms/geology-lesson-2-global-building-blocks.htm)
- [Geology.com · 정장석의 물성](https://geology.com/minerals/orthoclase.shtml)
- [Geology.com · 탄산염 광물과 암석의 산 반응](https://geology.com/minerals/acid-test.shtml)
- [GitHub Pages 게시 위치 설정](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 초등 수업에서 사용하기

초등 5~6학년의 보조 활동으로, 시간 제한이 없는 **초급 탐정**을 먼저 사용합니다. 학생이 “나는 ___을 관찰했어요. ___ 단서와도 맞아서 ___라고 생각해요.”라고 말하게 하면 정답 점수와 별개로 추론을 확인할 수 있습니다. 사건 하나의 실험 기회는 5회입니다. 서로 다른 실험에서 얻은 증거 두 가지를 확인한 뒤 맞히면 남은 기회만큼 보너스를 받습니다.

조흔판의 가루색과 판 자체의 흠집을 구별해 보세요. 금, 황철석 등은 실제로 굳기 범위가 있으며 게임에서는 표본 한 점의 값을 사용합니다. 화면 속 염산·망치 실험은 가상 관찰입니다. 학생에게 가정에서 따라 하게 하지 않습니다.

- [미국 초등 과학 기준 NGSS 5-PS1-3 · 관찰한 성질로 물질 식별](https://www.nextgenscience.org/pe/5-ps1-3-matter-and-its-interactions)
- [Geology.com · 조흔과 조흔판 흠집](https://geology.com/minerals/streak-test.shtml)

## 스피드 퀴즈

홈의 **실험실**에서 **스피드 퀴즈**, **모스 굳기 비교실**, **과학송**을 엽니다. 스피드 퀴즈는 게임 화면 상단 메뉴에서도 열 수 있습니다. 한 라운드에 최대 10문제를 풉니다. 오답이면 다시 선택할 수 있고, 정답을 고르면 풀이를 잠깐 보여 준 뒤 선택 표시를 초기화하고 다음 문제를 엽니다. 같은 브라우저에서는 전체 문제를 한 번씩 볼 때까지 이미 나온 문항을 건너뜁니다. 도감에 등록하지 않은 광물도 문제에 나올 수 있습니다.

보내 주신 두 문제 목록에서 같은 단서로 같은 답을 묻는 문항을 통합했습니다. 문항·힌트·풀이와 선택지는 `dist/js/speed-questions.mjs`에서 편집합니다. 흑백 알갱이의 섬록암 쓰임새 문항에는 루브르가 섬록암으로 분류한 구데아 조각상을 사용했습니다. 함무라비 법전 비석의 재질은 루브르 기록상 현무암입니다. [구데아 조각상](https://collections.louvre.fr/en/ark:/53355/cl010119653) · [함무라비 법전](https://collections.louvre.fr/en/ark:/53355/cl010174436)

## 미니실험

- **물에 뜰까?** 부석 1점과 가라앉는 표본 3점을 매번 섞습니다. 처음 뜨는 마른 부석 표본으로 빈 공간과 전체 밀도의 관계를 보여 줍니다. 물방울과 기포는 표본이 물에 들어갈 때의 연출입니다.
- **빛을 비춰 봐요**에서는 맑은 방해석·수정·백운모 아래의 글자, 점, 격자를 바꿔 봅니다. 방해석을 돌려 제자리에 있는 상과 움직이는 상을 비교하고, 편광판을 결정 기준 0° 또는 90°로 놓아 두 상을 하나씩 볼 수 있습니다. 도감의 방해석과 자유실험에도 같은 모형을 제공합니다.
- **LED를 켜라**에서는 무작위로 나온 마른 표본 네 점을 골라 회로에 연결합니다. 금과 자철석은 이 모형에서 LED가 켜지는 사례이며, 황철석은 약하게 켜지는 사례입니다. 구리와 흑연은 별도로 시험할 수 있습니다. 실제 전류는 구성, 불순물, 표면, 접촉 상태와 회로에 따라 달라집니다. LED가 꺼져 있다는 관찰만으로 전류가 전혀 없다고 판단할 수 없습니다.

[방해석을 돌릴 때 두 상의 변화](https://micro.magnet.fsu.edu/primer/java/scienceopticsu/polarizedlight/icelandspar/index.html) · [방해석과 편광판](https://sciencedemonstrations.fas.harvard.edu/presentations/double-refraction) · [부석의 형성과 뜨는 까닭](https://volcanoes.usgs.gov/volcanic_ash/glossary/pumice.html) · [광물과 광석의 전기 저항 범위](https://stacks.cdc.gov/view/cdc/235187/cdc_235187_DS1.pdf#page=79) · [광물별 전기 저항 자료](https://journals.asm.org/doi/reader/tables/10.1128/mbio.00838-26)

## 도감에 새 표본 추가

[새 표본 작업지시서](https://findrock.zap15.chatgpt.site/source/specimen-kit/specimen-addition-guide.md)와 [공작석 JSON 예시](https://findrock.zap15.chatgpt.site/source/specimen-kit/malachite.example.json)를 사용합니다. 입력 폴더에 표본 사진 3장, 망치 실험 뒤 이미지 3장, 쓰임새 삽화 3장, `specimen.json`을 준비한 뒤 `node scripts/add-specimen.mjs --check <표본폴더>`로 검증하고 `node scripts/add-specimen.mjs <표본폴더>`로 등록합니다. 도감의 마지막 번호로 추가되며 자유실험과 수석 탐정·시간 제한 수사에 연결됩니다. 발견 수와 전체 표본 수는 같은 도감 목록에서 계산합니다.

다운로드 ZIP은 `python3 scripts/package-source.py`로 갱신합니다. 용량이 커지면 같은 폴더에 풀 수 있는 여러 ZIP으로 나뉩니다.

## 프로젝트 수정

`dist/index.html`이 게임 진입점입니다. `dist/` 안의 파일과 폴더가 정적 사이트를 구성합니다.

| 수정할 기능 | 파일 |
| --- | --- |
| 게임 진행, 점수, 제한 시간 | `dist/js/game.mjs`, `dist/js/state.mjs` |
| 실험 판정과 단서 기록 | `dist/js/experiments.mjs`, `dist/js/ui.mjs` |
| 실험 연출과 소리 | `dist/js/experiment-effects.mjs`, `dist/js/audio.mjs` |
| 표본 물성과 실험 표시 | `dist/js/specimens.mjs`, `dist/js/additional-rocks.mjs`, `dist/js/specimen-properties.mjs` |
| 도감·자유실험 설명과 쓰임새 | `dist/js/specimen-learning.mjs`, `dist/js/field-notes.mjs`, `dist/js/use-card-data.mjs` |
| 도구와 패널 PNG | `dist/assets/interface/` |
| 실험실 메뉴 그림과 미니실험 장비 | `dist/assets/mini-lab/`, `dist/mini-lab.css`, `dist/js/mini-lab.mjs`, `dist/js/optics.mjs` |
| 공유 이미지와 파비콘 | `dist/og.png`, `dist/favicon.ico`, `dist/favicon.png` |

## 과학송과 실험

- 공개 과학송의 저작권은 LG사이언스랜드에 있습니다. 수업용 요약과 확인 질문을 영상 곁에 배치했습니다.
- 셰일과 이암은 알갱이 크기가 유사합니다. 이 도감에서는 얇은 판으로 갈라지는 셰일 표본과 덩어리로 깨지는 이암 표본을 비교합니다.
- 암석은 여러 광물로 이루어질 수 있어 굳기와 산 반응은 표본에 따라 달라집니다. 각 실험은 선택한 가상 표본의 성질을 보여줍니다.
- 셰일·역암·규암·이암의 분류는 [영국 지질조사국 암석 분류](https://www.bgs.ac.uk/technologies/bgs-rock-classification-scheme/)와 [미국 국립공원관리청 수업 자료](https://www.nps.gov/teachers/classrooms/rock-id.htm)를 참고했습니다.
