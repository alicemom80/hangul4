// 어느 권(1·2·3권)을 만들지 고른다. 환경변수 VOLUME (없으면 1권).
//   npm run dev:2 / build:2 / dev:3 / build:3  (package.json), 또는 VOLUME=2 npm run build
// vite.config.js 와 node 로 직접 돌리는 스크립트가 함께 쓴다.
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const VOLUME_IDS = ['4', '5', '6']; // 모음편 1~3권 (자음편은 `한글-자음편` 폴더)

export function volumeId(env = process.env) {
  const id = env.VOLUME ?? '4'; // 이 폴더는 모음편이라 안 적으면 모음편 1권(4)
  if (!VOLUME_IDS.includes(id)) throw new Error(`[volume] VOLUME 은 ${VOLUME_IDS.join(', ')} 중 하나여야 합니다: ${id}`);
  return id;
}

/** 그 권의 자료 파일 (src/data/zoo<권>.js) */
export const dataFileUrl = (id) => new URL(`../src/data/zoo${id}.js`, import.meta.url);

/** 묶음 빌드(GROUP=consonant|vowel): 한 앱에 들어가는 권 번호. 지도에서 권을 고르는 앱이 이 묶음을 쓴다. */
export const GROUPS = { vowel: ['4', '5', '6'] };
export const GROUP_MAPS = { vowel: 'map-vowel' };

/**
 * 환경변수 GROUP. 이 폴더(한글-모음편)는 안 적으면 모음편 묶음 앱이다.
 * 빈 글자('')는 "한 권짜리로 만들기" (npm run dev:4 처럼 권 번호를 정한 명령이 넣는다).
 */
export function groupId(env = process.env) {
  const id = env.GROUP ?? 'vowel';
  if (!id) return null;
  if (!Object.hasOwn(GROUPS, id)) throw new Error(`[volume] GROUP 은 ${Object.keys(GROUPS).join(', ')} 중 하나여야 합니다: ${id}`);
  return id;
}

/** 묶음의 권 선택 파일 (src/data/group-<묶음>.js) */
export const groupDataUrl = (id) => new URL(`../src/data/group-${id}.js`, import.meta.url);

const mapFile = (name) => `images/backgrounds/${name}.webp`;

/**
 * 지금 만드는 앱에 안 쓰이는 파일(노래·노래 배경·동물 그림·지도)의 dist 안 위치 목록.
 * mine: 이 앱에 들어가는 권들, others: 안 들어가는 권들, keepMap: 이 앱이 쓰는 지도 그림 이름(없으면 null)
 */
export function removableFiles(mine, others, keepMap = null) {
  const keepKeys = new Set(mine.flatMap((c) => c.animals.map((a) => a.key)));
  const keep = new Set([
    ...mine.flatMap((c) => [`audio/${c.volume.songFile}`, `images/backgrounds/${c.volume.songBg}.webp`]),
    ...(keepMap ? [mapFile(keepMap)] : []),
  ]);
  const maps = Object.values(GROUP_MAPS).map(mapFile);
  return [
    ...others.flatMap((o) => [
      `audio/${o.volume.songFile}`,
      `images/backgrounds/${o.volume.songBg}.webp`,
      ...o.animals.filter((a) => !keepKeys.has(a.key)).map((a) => `images/characters/${a.key}.webp`),
    ]),
    ...maps,
  ].filter((f) => !keep.has(f));
}

/** 한 권짜리 앱: 다른 권 전용 파일을 뺀다 (지도 그림은 한 권짜리 앱에 쓰이지 않는다) */
export const otherVolumeFiles = (current, others) => removableFiles([current], others);

/**
 * 제목·홈 화면 이름을 그 권에 맞게 바꾸고, 다른 권 전용 파일을 빌드 결과에서 뺀다(용량·오프라인 저장 줄이기).
 * volume 은 자료 파일의 VOLUME 이름표, remove 는 빼 낼 파일 목록(dist 기준).
 */
export function volumeMeta(volume, remove = []) {
  let outDir = 'dist';
  return {
    name: 'volume-meta',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    transformIndexHtml(html) {
      return html
        .replace(/<title>.*<\/title>/, `<title>${volume.title} ${volume.subtitle}</title>`)
        .replace(/(name="apple-mobile-web-app-title" content=")[^"]*"/, `$1${volume.shortName}"`);
    },
    // 홈 화면에 설치할 때 보이는 이름. sw 만드는 플러그인(closeBundle)보다 먼저 끝난다.
    writeBundle() {
      remove.forEach((f) => rmSync(join(outDir, f), { force: true }));
      const file = join(outDir, 'manifest.webmanifest');
      const manifest = JSON.parse(readFileSync(file, 'utf8'));
      writeFileSync(file, `${JSON.stringify({
        ...manifest,
        name: `${volume.title} ${volume.subtitle}`,
        short_name: volume.shortName,
        description: volume.description,
      }, null, 2)}\n`);
    },
  };
}
