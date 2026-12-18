// 모음편 묶음 앱: 권 고르기 저장, 묶음 자료, 놀이 시간 공유, 빌드에서 뺄 파일
import { describe, test, expect, vi, beforeEach } from 'vitest';
import { chooseVolume, rememberChoice, takeEnterFlag } from '../../src/data/groupChoice.js';
import { makeGroup } from '../../src/data/groupFactory.js';
import * as zoo4 from '../../src/data/zoo4.js';
import * as zoo5 from '../../src/data/zoo5.js';
import * as zoo6 from '../../src/data/zoo6.js';
import { removableFiles, GROUPS } from '../../scripts/volume.mjs';

const memory = () => {
  const map = new Map();
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, String(v)), removeItem: (k) => map.delete(k) };
};

describe('권 고르기 저장', () => {
  const IDS = ['4', '5', '6'];
  test('저장된 것이 없으면 첫 권', () => {
    expect(chooseVolume('vowel', IDS, memory())).toBe('4');
  });
  test('저장한 권을 돌려준다', () => {
    const local = memory();
    rememberChoice('vowel', '5', { local, session: memory() });
    expect(chooseVolume('vowel', IDS, local)).toBe('5');
  });
  test('이 묶음에 없는 권 번호는 첫 권으로', () => {
    const local = memory();
    rememberChoice('vowel', '2', { local, session: memory() });
    expect(chooseVolume('vowel', IDS, local)).toBe('4');
  });
  test('저장소를 못 쓰는 기기에서도 멈추지 않는다', () => {
    const broken = { getItem: () => { throw new Error('막힘'); }, setItem: () => { throw new Error('막힘'); } };
    expect(chooseVolume('vowel', IDS, broken)).toBe('4');
    expect(() => rememberChoice('vowel', '5', { local: broken, session: broken })).not.toThrow();
    expect(takeEnterFlag('vowel', broken)).toBe(false);
  });
  test('다시 불러온 표시는 한 번만 읽힌다', () => {
    const session = memory();
    rememberChoice('vowel', '6', { local: memory(), session });
    expect(takeEnterFlag('vowel', session)).toBe(true);
    expect(takeEnterFlag('vowel', session)).toBe(false);
  });
});

const vowel = {
  key: 'vowel', label: '(모음편)', modules: { 4: zoo4, 5: zoo5, 6: zoo6 }, mapBg: 'map-vowel',
  mapSize: { w: 1344, h: 756 }, boxes: [[70, 145, 315, 335], [512, 78, 320, 335], [945, 145, 350, 335]],
};

describe('묶음 자료', () => {
  test('권 세 개를 지도 정보(푯말 누르는 칸)로 내보낸다', () => {
    const g = makeGroup(vowel, memory());
    expect(g.GROUP.ids).toEqual(['4', '5', '6']);
    expect(g.GROUP.volumes.map((v) => v.number)).toEqual([1, 2, 3]);
    g.GROUP.volumes.forEach((v) => {
      expect(v.letters.length).toBeGreaterThan(0);
      const [x, y, w, h] = v.box; // 누르는 칸이 지도 그림 안에 있고, 48px 이상 크다
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + w).toBeLessThanOrEqual(vowel.mapSize.w);
      expect(y + h).toBeLessThanOrEqual(vowel.mapSize.h);
      expect(Math.min(w, h)).toBeGreaterThan(48);
    });
    expect(g.VOLUME.mapBg).toBe('map-vowel');
    expect(g.VOLUME.timeKey).toBe('hangul-vowel-time');
  });
  test('고른 권의 자료(동물·기록 키)를 그대로 내보낸다', () => {
    const local = memory();
    rememberChoice('vowel', '5', { local, session: memory() });
    const g = makeGroup(vowel, local);
    expect(g.GROUP.activeId).toBe('5');
    expect(g.ANIMALS).toBe(zoo5.ANIMALS);
    expect(g.VOLUME.storageKey).toBe(zoo5.VOLUME.storageKey);
  });
  test('지도 그림이 실제로 있다', async () => {
    const { existsSync } = await import('node:fs');
    expect(existsSync(`public/images/backgrounds/${vowel.mapBg}.webp`)).toBe(true);
  });
});

describe('놀이 시간 공유 (묶음 앱)', () => {
  beforeEach(() => vi.resetModules());
  const load = async () => {
    vi.doMock('@권자료', () => ({ VOLUME: { storageKey: 'vol-own', timeKey: 'group-time' } }));
    return import('../../src/storage/progress.js');
  };
  test('다른 권에서 쓴 시간이 이어진다', async () => {
    const { createProgressStore } = await load();
    const storage = memory();
    // 2권에서 10분을 썼다고 묶음 기록에 남아 있다
    storage.setItem('group-time', JSON.stringify({ limitMin: 15, day: '2026-12-18', usedMs: 600000, bonusMs: 0 }));
    // 3권 기록은 따로 있고 시간은 0이었다
    storage.setItem('vol-own', JSON.stringify({ stickers: ['x'], done: {}, limitMin: 15, day: '2026-12-18', usedMs: 0, bonusMs: 0 }));
    const p = createProgressStore(storage).load('2026-12-18');
    expect(p.usedMs).toBe(600000);
    expect(p.stickers).toEqual(['x']);
  });
  test('저장하면 묶음 기록에도 시간 칸만 쓴다', async () => {
    const { createProgressStore } = await load();
    const storage = memory();
    const store = createProgressStore(storage);
    store.save({ stickers: ['x'], done: {}, limitMin: 15, day: '2026-12-18', usedMs: 5000, bonusMs: 0 });
    expect(JSON.parse(storage.getItem('group-time'))).toEqual({ limitMin: 15, day: '2026-12-18', usedMs: 5000, bonusMs: 0 });
  });
});

describe('빌드에서 뺄 파일', () => {
  const info = (z) => ({ volume: z.VOLUME, animals: z.STICKERS });
  const all = [zoo4, zoo5, zoo6].map(info);

  test('모음편 앱은 세 권의 노래·배경·지도를 모두 남긴다', () => {
    const out = removableFiles(all, [], 'map-vowel');
    [zoo4, zoo5, zoo6].forEach((z) => {
      expect(out).not.toContain(`audio/${z.VOLUME.songFile}`);
      expect(out).not.toContain(`images/backgrounds/${z.VOLUME.songBg}.webp`);
    });
    expect(out).not.toContain('images/backgrounds/map-vowel.webp');
  });
  test('한 권짜리 앱은 지도 그림과 다른 권 노래를 뺀다', () => {
    const out = removableFiles([info(zoo5)], [zoo4, zoo6].map(info));
    expect(out).toContain('images/backgrounds/map-vowel.webp');
    expect(out).toContain(`audio/${zoo4.VOLUME.songFile}`);
    expect(out).not.toContain(`audio/${zoo5.VOLUME.songFile}`);
  });
  test('묶음 이름표가 권 번호와 맞는다', () => {
    expect(GROUPS.vowel).toEqual(['4', '5', '6']);
  });
});
