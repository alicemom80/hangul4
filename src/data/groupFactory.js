// 묶음(자음편·모음편)의 권 자료 만들기: 고른 권의 자료를 그대로 내보내고, 지도에 필요한 정보를 덧붙인다.
// group-consonant.js · group-vowel.js 가 쓰고, vite 별칭 '@권자료' 가 그 파일을 가리킨다.
import { chooseVolume } from './groupChoice.js';

/**
 * @param key      'consonant' | 'vowel'
 * @param label    묶음 이름 (시작 화면 제목 아래 글자)
 * @param modules  { '1': zoo1 모듈, ... }  — 권 번호 순서로 적는다
 * @param mapBg    지도 배경 그림 이름 (public/images/backgrounds)
 * @param boxes    지도 그림에 그려진 푯말을 누르는 칸 [왼쪽, 위, 너비, 높이] (그림 픽셀), 권 수만큼
 * @param mapSize  지도 그림의 크기 { w, h }
 */
export function makeGroup({ key, label, modules, mapBg, boxes, mapSize }, storage) {
  const ids = Object.keys(modules);
  const activeId = chooseVolume(key, ids, storage);
  const chosen = modules[activeId];
  const volumes = ids.map((id, i) => ({
    id,
    number: i + 1,
    subtitle: modules[id].VOLUME.subtitle,
    letters: modules[id].ANIMALS.map((a) => a.letter),
    box: boxes[i],
  }));
  return {
    ...chosen,
    VOLUME: Object.freeze({
      ...chosen.VOLUME,
      groupSubtitle: label,
      timeKey: `hangul-${key}-time`, // 놀이 시간은 묶음 전체가 하나 (권을 바꿔도 제한을 다시 받지 못하게)
      mapBg,
    }),
    GROUP: Object.freeze({ key, label, ids, activeId, mapBg, mapSize, volumes }),
  };
}
