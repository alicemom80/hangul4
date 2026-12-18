// 자음편(1~3권)·모음편(4~6권)을 한 앱으로 묶을 때 쓰는 "어느 권을 열지" 고르기.
// 권은 앱이 켜질 때 한 번 정해진다. 지도에서 다른 권을 누르면 고른 권을 저장하고 앱을 다시 불러온다.
// (28개 화면 파일이 켜질 때 권 자료를 읽어 두므로, 켠 뒤에 바꾸면 별·노래가 엉뚱한 권 것이 된다)

const CHOICE_KEY = (group) => `hangul-${group}-choice`; // 마지막으로 고른 권 (localStorage)
const ENTER_KEY = (group) => `hangul-${group}-enter`; // 다시 불러온 뒤 바로 놀이 고르기로 갈지 (sessionStorage, 한 번만)

const safe = (fn, fallback) => {
  try {
    return fn();
  } catch {
    return fallback; // 저장소를 못 쓰는 기기: 첫 권으로 연다
  }
};

/** 저장된 권 번호. 없거나 이 묶음의 권이 아니면 첫 권. */
export function chooseVolume(group, ids, storage = globalThis.localStorage) {
  const saved = safe(() => storage?.getItem(CHOICE_KEY(group)), null);
  return ids.includes(saved) ? saved : ids[0];
}

/** 지도에서 권을 골랐다: 저장하고, 다시 불러온 뒤 바로 놀이 고르기로 가도록 표시한다. */
export function rememberChoice(group, id, { local = globalThis.localStorage, session = globalThis.sessionStorage } = {}) {
  safe(() => local.setItem(CHOICE_KEY(group), id));
  safe(() => session.setItem(ENTER_KEY(group), '1'));
}

/** 다시 불러온 직후인가? (한 번 읽으면 표시를 지운다) */
export function takeEnterFlag(group, session = globalThis.sessionStorage) {
  return safe(() => {
    const on = session.getItem(ENTER_KEY(group)) === '1';
    if (on) session.removeItem(ENTER_KEY(group));
    return on;
  }, false);
}
