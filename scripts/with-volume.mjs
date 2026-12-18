// 권 번호를 정해서 명령을 실행한다 (윈도·맥 모두 같게). 사용: node scripts/with-volume.mjs <1|2|3> <명령...>
//   예) node scripts/with-volume.mjs 2 npm run dev   →  package.json 의 "dev:2"
import { spawnSync } from 'node:child_process';
import { VOLUME_IDS, GROUPS } from './volume.mjs';

// 첫 인자가 consonant / vowel 이면 묶음 앱(지도에서 1·2·3권을 고르는 앱)으로 실행한다.
const [target, ...command] = process.argv.slice(2);
const isGroup = Object.hasOwn(GROUPS, target);
if ((!isGroup && !VOLUME_IDS.includes(target)) || command.length === 0) {
  console.error('사용법: node scripts/with-volume.mjs <4~6|vowel> <명령...>');
  process.exit(2);
}
const env = isGroup ? { ...process.env, GROUP: target } : { ...process.env, VOLUME: target, GROUP: '' };
const { status } = spawnSync(command.join(' '), { stdio: 'inherit', shell: true, env });
process.exit(status ?? 1);
