// 권 고르기 지도: 푯말까지 그려 둔 그림(map-consonant.webp) 위에 투명한 누르기 칸 3개(1·2·3권)를 올린다.
// 지금 열려 있는 권을 누르면 바로 들어가고, 다른 권을 누르면 고른 권을 저장하고 앱을 다시 불러온다 (data/groupChoice.js).
import { h, art } from '@공통/widgets/dom.js';
import { VOLUME } from '@권자료';
import { GROUP } from '../app/group.js';
import { rememberChoice } from '../data/groupChoice.js';

// 화면이 길쭉하면 그림의 위쪽(푯말 머리·깃발)을 더 남기고 아래를 자른다
const ART_FOCUS_Y = 0.3;

/** 그림을 stage에 꽉 채워(cover) 놓았을 때 그림 좌표 → 화면 좌표. focusY: 위아래가 잘릴 때 위쪽을 남기는 정도(0.5 = 가운데) */
function coverPlace(stageW, stageH, image, focusY = 0.5) {
  const scale = Math.max(stageW / image.w, stageH / image.h);
  return { scale, dx: (stageW - image.w * scale) / 2, dy: (stageH - image.h * scale) * focusY };
}

/** 푯말 자리에 올리는 투명한 누르기 칸. 지금 열린 권은 노란 테두리 */
function postButton(volume, isHere, onPick) {
  return h('button', {
    class: `map-hit press${isHere ? ' here' : ''}`,
    'aria-label': `${volume.number}권 ${volume.letters.join(' ')}`,
    onclick: onPick,
  });
}

export const mapScreen = {
  showBar: true,
  stopWatching: null,
  render(root, app) {
    const posts = GROUP.volumes.map((v) => {
      const here = v.id === GROUP.activeId;
      const el = postButton(v, here, () => {
        app.sfx.pop();
        if (here) {
          app.go('menu', { ask: true });
          return;
        }
        rememberChoice(GROUP.key, v.id);
        location.reload();
      });
      return [v, el];
    });
    root.append(
      art('background', VOLUME.mapBg, { class: 'map-art', style: `object-position:50% ${ART_FOCUS_Y * 100}%` }),
      h('div', { class: 'map-field' }, ...posts.map(([, el]) => el)),
    );

    // 그림이 화면을 꽉 채우도록(cover) 놓이므로, 누르기 칸도 같은 계산으로 그림 위의 자리에 맞춘다
    const place = () => {
      const { scale, dx, dy } = coverPlace(root.clientWidth, root.clientHeight, GROUP.mapSize, ART_FOCUS_Y);
      posts.forEach(([v, el]) => {
        const [x, y, w, hh] = v.box;
        Object.assign(el.style, { left: `${dx + x * scale}px`, top: `${dy + y * scale}px`, width: `${w * scale}px`, height: `${hh * scale}px` });
      });
    };
    place();
    const watcher = new ResizeObserver(place);
    watcher.observe(root);
    this.stopWatching = () => watcher.disconnect();
  },
  leave() {
    this.stopWatching?.();
    this.stopWatching = null;
  },
};
