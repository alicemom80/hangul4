// 모음 길 찾기(모음편 전용)의 자료와 안내 문장을 확인한다.
import { describe, test, expect } from 'vitest';
import { STAGES, NAME_OF, DIR_OF, ROUNDS_TOTAL, buildRounds, lettersOf } from '../../src/data/vowelPath.js';
import * as S from '../../src/audio/script.js';
import { ACTIVITIES, ACTIVITY_KEYS } from '../../src/data/zoo4.js';
// 자음편(한글-자음편 폴더)의 놀이 이름과 같은 틀을 지키는지 본다
const CONSONANT_KEYS = ['song', 'puzzle', 'sound', 'clap', 'match', 'tag', 'write', 'blank'];

describe('모음 길 찾기 자료', () => {
  test('기준 막대마다 짧은 막대를 붙이는 두 자리가 있고, 6개 모음이 한 번씩 나온다', () => {
    expect(STAGES.map((s) => s.base)).toEqual(['ㅣ', 'ㅡ']);
    expect(STAGES.map((s) => Object.values(s.sides))).toEqual([['ㅏ', 'ㅓ'], ['ㅗ', 'ㅜ']]);
    expect(STAGES.flatMap(lettersOf).sort()).toEqual(['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅡ', 'ㅣ'].sort());
  });

  test('모음마다 이름이 있고, 짧은 막대가 붙는 모음에는 방향 말이 있다', () => {
    Object.values(NAME_OF).forEach((n) => expect(n).toMatch(/^[가-힣]$/));
    ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ'].forEach((v) => expect(DIR_OF[v]).toMatch(/쪽$/));
  });

  test('한 판은 단계마다 붙이기 2번 + 고르기 3번이고, 정답이 그 단계 안의 모음이다', () => {
    const rounds = buildRounds();
    expect(rounds).toHaveLength(ROUNDS_TOTAL);
    STAGES.forEach((stage) => {
      const mine = rounds.filter((r) => r.stage === stage);
      expect(mine.map((r) => r.type)).toEqual(['make', 'make', 'choose', 'choose', 'choose']);
      expect(mine.filter((r) => r.type === 'make').map((r) => r.target).sort()).toEqual(Object.values(stage.sides).sort());
      mine.forEach((r) => expect(lettersOf(stage)).toContain(r.target));
    });
  });

  test('고르기는 단계의 모음 3개를 한 번씩 묻는다', () => {
    const rounds = buildRounds();
    STAGES.forEach((stage) => {
      const asked = rounds.filter((r) => r.stage === stage && r.type === 'choose').map((r) => r.target);
      expect(asked.sort()).toEqual(lettersOf(stage).sort());
    });
  });

  test('순서는 섞인다 (난수를 바꾸면 달라진다)', () => {
    const first = buildRounds(() => 0).map((r) => r.target).join('');
    const second = buildRounds(() => 0.99).map((r) => r.target).join('');
    expect(first).not.toBe(second);
  });
});

describe('모음 길 찾기 안내 문장', () => {
  test('방향 말과 모음 소리를 따로 말해서 "오른쪽 → 오" 같은 헷갈리는 짝을 만들지 않는다', () => {
    expect(S.pathMake('ㅏ')).toBe('짧은 막대를 오른쪽에 붙여서 아를 만들어 보자!');
    expect(S.pathMake('ㅜ')).toBe('짧은 막대를 아래쪽에 붙여서 우를 만들어 보자!');
    expect(S.pathAsk('ㅓ')).toBe('왼쪽에 붙은 어를 찾아 줘!');
    expect(S.pathAsk('ㅣ')).toBe('세로 막대 이를 찾아 줘!');
    expect(S.pathAsk('ㅡ')).toBe('가로 막대 으를 찾아 줘!');
    expect(S.pathRight('ㅗ')).toBe('오! 위쪽에 붙은 오야!');
  });

  test('틀렸을 때는 고른 모음을 알려 주고 정답으로 안내한다', () => {
    expect(S.pathMakeWrong('ㅓ', 'ㅏ')).toBe('이건 어야! 아는 오른쪽에 붙여 보자!');
    expect(S.pathChooseWrong('ㅏ', 'ㅓ')).toBe('이건 아야. 어를 다시 찾아 보자!');
  });

  test('조사: 받침 없는 모음 이름에는 를·가를 쓴다 (자음 이름은 기존대로 을·이)', () => {
    expect(S.writeAsk({ name: '악어', letterName: '아' })).toBe('악어! 아를 점선을 따라 써 보자!');
    expect(S.writeAsk({ name: '기린', letterName: '기역' })).toBe('기린! 기역을 점선을 따라 써 보자!');
    expect(S.blankRight({ name: '악어', letterName: '아' })).toBe('악어! 아가 맞아!');
    expect(S.blankRight({ name: '기린', letterName: '기역' })).toBe('기린! 기역이 맞아!');
  });
});

describe('모음편의 놀이 목록', () => {
  test('짝 맞추기 자리에 모음 길 찾기가 들어가고, 놀이는 자음편과 같은 8가지다', () => {
    expect(ACTIVITIES).toHaveLength(8);
    expect(ACTIVITY_KEYS).toContain('path');
    expect(ACTIVITY_KEYS).not.toContain('match');
    expect(ACTIVITY_KEYS.filter((k) => k !== 'path')).toEqual(CONSONANT_KEYS.filter((k) => k !== 'match'));
  });
});
