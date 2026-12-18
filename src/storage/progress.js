// 진행 기록 저장소: 브라우저 저장소(localStorage)에만 저장한다. 서버로 보내지 않는다.

import { VOLUME } from '@권자료';

export const STORAGE_KEY = VOLUME.storageKey; // 권마다 다른 키 (1권은 'hangul-consonant-vol1')
// 자음편·모음편 묶음 앱은 놀이 시간을 묶음 전체가 하나로 센다 (권을 바꿔도 하루 제한을 다시 받지 못하게). 한 권짜리 앱은 없다.
export const TIME_KEY = VOLUME.timeKey ?? null;
const TIME_FIELDS = ['limitMin', 'day', 'usedMs', 'bonusMs'];
const pickTime = (p) => Object.fromEntries(TIME_FIELDS.filter((k) => k in p).map((k) => [k, p[k]]));

/** 안쪽 목록까지 얼려서(바꿀 수 없게) 돌려준다. */
export const freezeProgress = (p) =>
  Object.freeze({ ...p, stickers: Object.freeze([...p.stickers]), done: Object.freeze({ ...p.done }) });

export const DEFAULT_PROGRESS = freezeProgress({
  stickers: [],        // 받은 동물 스티커 (동물 key 목록, 중복 없음)
  done: {},            // 끝낸 놀이 { puzzle: true, ... }
  limitMin: 15,        // 하루 놀이 시간(분)
  day: '',             // 마지막으로 논 날짜 (YYYY-MM-DD)
  usedMs: 0,           // 오늘 쓴 시간
  bonusMs: 0,          // 부모님이 더해 준 시간
});

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isCount = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;

/** 저장된 값을 칸별로 검사한다. 모양이 틀린 칸은 기본값으로 되돌린다(화면이 멈추지 않게). */
function sanitize(saved) {
  const d = DEFAULT_PROGRESS;
  return {
    stickers: Array.isArray(saved.stickers)
      ? [...new Set(saved.stickers.filter((s) => typeof s === 'string'))]
      : [],
    done: isPlainObject(saved.done)
      ? Object.fromEntries(Object.entries(saved.done).filter(([, v]) => v === true))
      : {},
    limitMin: isCount(saved.limitMin) && saved.limitMin > 0 ? saved.limitMin : d.limitMin,
    day: typeof saved.day === 'string' ? saved.day : d.day,
    usedMs: isCount(saved.usedMs) ? saved.usedMs : d.usedMs,
    bonusMs: isCount(saved.bonusMs) ? saved.bonusMs : d.bonusMs,
  };
}

const defaultsFor = (today) => ({ ...DEFAULT_PROGRESS, stickers: [], done: {}, day: today });

function readRaw(storage, key = STORAGE_KEY) {
  try {
    return storage.getItem(key);
  } catch (error) {
    console.warn('[progress] 저장소를 읽을 수 없어 기본값을 씁니다.', error);
    return null;
  }
}

function parse(raw) {
  if (raw == null) return null;
  try {
    const value = JSON.parse(raw);
    return isPlainObject(value) ? value : null;
  } catch (error) {
    console.warn('[progress] 저장된 기록이 깨져 있어 기본값을 씁니다.', error);
    return null;
  }
}

export function createProgressStore(storage = globalThis.localStorage) {
  function load(today) {
    const own = storage ? parse(readRaw(storage)) : null;
    const shared = storage && TIME_KEY ? parse(readRaw(storage, TIME_KEY)) : null;
    // 묶음 앱: 시간 칸은 묶음 기록이 있으면 그것을 쓴다 (처음 한 번은 이 권의 예전 기록)
    const saved = own || shared ? { ...(own ?? {}), ...pickTime(shared ?? {}) } : null;
    if (!saved) return defaultsFor(today);

    const clean = sanitize(saved);
    if (clean.day === today) return clean;
    // 날짜가 바뀌면 오늘 쓴 시간만 새로 시작한다.
    return { ...clean, day: today, usedMs: 0, bonusMs: 0 };
  }

  function save(progress) {
    if (!storage) return false;
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(progress));
      if (TIME_KEY) storage.setItem(TIME_KEY, JSON.stringify(pickTime(progress)));
      return true;
    } catch (error) {
      console.warn('[progress] 기록을 저장하지 못했습니다.', error);
      return false;
    }
  }

  return { load, save };
}
