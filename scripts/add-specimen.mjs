import { constants } from 'node:fs';
import { access, copyFile, mkdir, readFile, rename, rm, rmdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MINERALS } from '../dist/js/specimens.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const registry = new URL('../dist/js/added-catalog.mjs', import.meta.url);
const lock = join(root, '.specimen-import-lock');
const variants = ['a', 'b', 'c'];
const categories = ['화성암', '퇴적암', '변성암', '광물'];
const streaks = ['scratch', 'no-powder', 'loose-grains', 'white', 'gold', 'black', 'green-black', 'powder'];
const hammerResults = ['fracture', 'cleavage', 'malleable', 'layered'];

function requireField(valid, message) {
  if (!valid) throw new Error(message);
}

function plainText(value, name) {
  requireField(typeof value === 'string' && value.trim() && !/["<>&]/.test(value),
    `${name}에 일반 텍스트를 입력하세요. 큰따옴표와 < > &는 쓸 수 없습니다.`);
}

function validate(entry, existing) {
  requireField(entry && typeof entry === 'object', 'specimen.json에는 표본 한 개를 담아 주세요.');
  requireField(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(entry.id ?? ''), 'id는 영문 소문자로 시작하고 소문자·숫자·하이픈만 사용하세요.');
  for (const field of ['name', 'en', 'subcat', 'overview', 'compare', 'imageCredit']) plainText(entry[field], field);
  requireField(!existing.some(item => item.id === entry.id || item.name.normalize('NFC') === entry.name.normalize('NFC')),
    `이미 등록된 ID 또는 이름입니다. ${entry.id} / ${entry.name}`);
  requireField(categories.includes(entry.category), 'category는 화성암·퇴적암·변성암·광물 중 하나를 입력하세요.');
  requireField(entry.brokenPhotos === true, 'brokenPhotos를 true로 설정하고 깨짐 이미지 broken-a.webp, broken-b.webp, broken-c.webp를 준비하세요.');
  for (const field of ['trait', 'explanation', 'question']) plainText(entry.observation?.[field], `observation.${field}`);

  const experiment = entry.experiments ?? {};
  const hardness = experiment.hardness;
  requireField(Number.isFinite(hardness) && hardness >= 1 && hardness <= 10, 'experiments.hardness는 1부터 10까지의 모의 굳기 숫자입니다.');
  if (entry.category === '광물') {
    const range = experiment.hardnessRange;
    requireField(Array.isArray(range) && range.length === 2 && range.every(Number.isFinite) &&
      range[0] >= 1 && range[0] <= hardness && hardness <= range[1] && range[1] <= 10,
    '광물의 hardnessRange에 출처에서 확인한 범위를 [최솟값, 최댓값]으로 적으세요. 모의 굳기는 범위 안에 있어야 합니다.');
  } else {
    requireField(experiment.hardnessRange === undefined, '암석에는 hardnessRange 대신 표본의 모의 굳기만 입력하세요.');
  }
  for (const key of ['magnetic', 'acid']) {
    requireField(typeof experiment[key] === 'boolean', `experiments.${key}에 true 또는 false를 입력하세요.`);
  }
  requireField(hammerResults.includes(experiment.hammer_type), '망치 결과는 fracture, cleavage, malleable, layered 중 하나를 고르세요.');
  plainText(experiment.hammerDetail, 'experiments.hammerDetail');
  requireField(streaks.includes(experiment.streakPlate), '지원하는 조흔판 결과를 입력하세요.');
  if (experiment.streakPlate === 'powder') {
    const powder = experiment.streakPowder;
    plainText(powder?.label, 'streakPowder.label');
    plainText(powder?.detail, 'streakPowder.detail');
    requireField(/^#[0-9a-f]{6}$/i.test(powder?.color ?? ''), 'streakPowder.color는 #RRGGBB 형식입니다.');
  }
  if (experiment.powderColor !== undefined) plainText(experiment.powderColor, 'experiments.powderColor');

  requireField(Array.isArray(entry.uses) && entry.uses.length === 3, 'uses에는 쓰임새 카드 세 개를 입력하세요.');
  entry.uses.forEach((use, i) => {
    for (const field of ['title', 'caption', 'alt']) plainText(use?.[field], `uses[${i}].${field}`);
  });
  requireField(Array.isArray(entry.sources) && entry.sources.length > 0, 'sources에 검증 자료를 적어 주세요.');
  for (const source of entry.sources) {
    plainText(source?.title, 'sources.title');
    const url = URL.canParse(source?.url) ? new URL(source.url) : null;
    requireField(url?.protocol === 'https:' && !url.username && !url.password && !/["<>]/.test(source.url),
      'sources.url은 자격 증명이 들어 있지 않은 HTTPS 주소를 입력하세요.');
  }
}

function assetPaths(folder, id) {
  const kinds = [
    ['photo', 'specimens', ''],
    ['broken', 'broken', ''],
    ['use', 'use-cards', '-use']
  ];
  return kinds.flatMap(([input, target, infix]) => variants.map(key => [
    join(folder, `${input}-${key}.webp`),
    join(root, 'dist/assets', target, `${id}${infix}-${key}.webp`)
  ]));
}

async function validateAssets(paths) {
  for (const [source, target] of paths) {
    const bytes = await readFile(source);
    requireField(bytes.length > 20 && bytes.toString('ascii', 0, 4) === 'RIFF' &&
      bytes.toString('ascii', 8, 12) === 'WEBP', `${source}는 WebP 이미지여야 합니다.`);
    try {
      await access(target);
    } catch (error) {
      if (error.code === 'ENOENT') continue;
      throw error;
    }
    throw new Error(`기존 에셋과 이름이 겹칩니다. ${target}`);
  }
}

async function register(args) {
  const checkOnly = args[0] === '--check';
  const [folderArg] = checkOnly ? args.slice(1) : args;
  requireField(folderArg && args.length === (checkOnly ? 2 : 1),
    '사용법: node scripts/add-specimen.mjs [--check] <표본 작업 폴더>');
  const folder = resolve(folderArg);
  const entry = JSON.parse(await readFile(join(folder, 'specimen.json'), 'utf8'));
  const builtIn = MINERALS.filter(specimen => !specimen.catalogAddition);
  if (!checkOnly) await mkdir(lock);
  const copied = [];
  try {
    const { addedCatalog } = await import(registry.href);
    validate(entry, [...builtIn, ...addedCatalog]);
    const paths = assetPaths(folder, entry.id);
    await validateAssets(paths);
    const number = builtIn.length + addedCatalog.length + 1;
    if (!checkOnly) {
      for (const [source, target] of paths) {
        await copyFile(source, target, constants.COPYFILE_EXCL);
        copied.push(target);
      }
      const prepared = join(lock, 'added-catalog.mjs');
      await writeFile(prepared, `export const addedCatalog = ${JSON.stringify([...addedCatalog, entry], null, 2)};\n`);
      await rename(prepared, registry);
    }
    console.log(`${checkOnly ? '검사 완료 · 예정' : '등록 완료'} #${number} ${entry.name} · 이미지 ${paths.length}장`);
  } catch (error) {
    await Promise.all(copied.map(path => rm(path, { force: true })));
    if (!checkOnly) await rm(join(lock, 'added-catalog.mjs'), { force: true });
    throw error;
  } finally {
    if (!checkOnly) await rmdir(lock);
  }
}

try {
  await register(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
