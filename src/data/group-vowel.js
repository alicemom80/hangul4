// 모음편 묶음(4·5·6권 = 모음편 1·2·3권). 사용자가 지도에서 고른 권의 자료를 내보낸다. 자세한 것은 groupFactory.js
import * as zoo4 from './zoo4.js';
import * as zoo5 from './zoo5.js';
import * as zoo6 from './zoo6.js';
import { makeGroup } from './groupFactory.js';

const group = makeGroup({
  key: 'vowel',
  label: '(모음편)',
  modules: { 4: zoo4, 5: zoo5, 6: zoo6 },
  mapBg: 'map-vowel',
  // 지도 그림(map-vowel.webp)에 푯말·글자·"누르기" 단추가 그려져 있다. 푯말마다 누르는 칸 [왼쪽, 위, 너비, 높이] (그림 픽셀)
  mapSize: { w: 1344, h: 756 },
  boxes: [[70, 145, 315, 335], [512, 78, 320, 335], [945, 145, 350, 335]],
});

export const {
  ACTIVITIES, ACTIVITY_KEYS, initialOf, VOLUME, ANIMALS, animalOf, STICKERS, stickerOf,
  MENU_PAGE_SIZE, VERSES, LINE_STARTS, LYRIC_END, SCENES, ELEPHANT_VERSE, LINES, GROUP,
} = group;
