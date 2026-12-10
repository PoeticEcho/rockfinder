import { $ } from './ui.mjs';

const songs = [
  ['YNalQ0fOyVw', '암석송', '화성암·퇴적암·변성암을 비교해요. 퇴적암에 층리와 화석이 나타날 수 있지만, 모든 퇴적암에서 보이는 것은 아니에요.'],
  ['JAuzgZOvr24', '지각물질송', '지각의 주요 원소와 광물의 성질을 살펴봐요. 모스 굳기 숫자는 긁힘에 견디는 순서이고, 숫자 사이의 차이가 같은 굳기 차이를 뜻하지는 않아요.'],
  ['8jKqwSl0AfI', '지층송', '진흙·모래·자갈 등 퇴적물이 쌓이며 층이 생길 수 있어요. 셰일의 얇게 갈라지는 성질과 퇴적물이 쌓여 생긴 층리를 구분해 보세요.'],
  ['QNKZkfW1u38', 'NEW 지층송', '역암과 사암의 알갱이 크기를 비교해요. 층리가 잘 보이지 않는 퇴적암도 있어요.'],
  ['bc-J1H9VVAY', '화산송', '천천히 식으면 큰 결정이 자랄 시간이 생겨요. 화강암과 현무암의 색 차이는 들어 있는 광물의 종류와 비율에도 영향을 받아요.'],
  ['samPv9r0GmY', '지표송', '풍화는 바위가 그 자리에서 부서지거나 변하는 과정이에요. 물은 퇴적물을 깎고, 옮기고, 쌓을 수 있어요. 상류·중류·하류 어디에서도 조건에 따라 여러 과정이 일어날 수 있어요.'],
  ['-H5uBoLp4CE', '판구조론송', '판은 지각과 맨틀의 단단한 윗부분을 포함해요.'],
  ['ozPwFZfZwSI', '공룡 화석송', '화석은 생물의 몸 일부나 발자국 같은 흔적이 남은 것이에요.']
];

export function renderSongs() {
  const select = $('#song-select');
  const description = $('#song-note');
  const link = $('#song-link');
  const player = $('#song-player');
  const play = $('#song-play');
  if (select.options.length) return;
  songs.forEach((song, i) => select.add(new Option(song[1], String(i))));

  function updateSong() {
    const [id, title, note] = songs[Number(select.value)];
    description.textContent = note;
    link.href = `https://www.youtube.com/watch?v=${id}`;
    player.title = `LG사이언스랜드 ${title}`;
    stopSong();
  }
  select.addEventListener('change', updateSong);
  play.addEventListener('click', () => {
    player.src = `https://www.youtube-nocookie.com/embed/${songs[Number(select.value)][0]}?autoplay=1`;
    player.classList.remove('hidden');
    play.classList.add('hidden');
  });
  updateSong();
}

export function stopSong() {
  const player = $('#song-player');
  player.removeAttribute('src');
  player.classList.add('hidden');
  $('#song-play').classList.remove('hidden');
}
