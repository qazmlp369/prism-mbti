import { describe, expect, it } from 'vitest';
import {
  clearDraft,
  decodeCompactDraft,
  encodeCompactDraft,
  hasDraftProgress,
  loadDraft,
  saveDraft,
  type QuizDraft,
} from '../src/engine/storage';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k: string) => (map.has(k) ? map.get(k)! : null),
    key: (i: number) => Array.from(map.keys())[i] ?? null,
    removeItem: (k: string) => {
      map.delete(k);
    },
    setItem: (k: string, v: string) => {
      map.set(k, String(v));
    },
  };
}

function createCookieJar() {
  const jar = new Map<string, string>();
  return {
    get cookie(): string {
      return Array.from(jar.entries())
        .map(([k, v]) => `${k}=${v}`)
        .join('; ');
    },
    set cookie(raw: string) {
      const [pair, ...attrs] = raw.split(';');
      const eqIdx = pair.indexOf('=');
      if (eqIdx < 0) return;
      const key = pair.slice(0, eqIdx).trim();
      const val = pair.slice(eqIdx + 1).trim();
      const expired = attrs.some((a) => a.trim().toLowerCase() === 'max-age=0');
      if (expired) {
        jar.delete(key);
      } else {
        jar.set(key, val);
      }
    },
  };
}

describe('答题断点草稿紧凑编码与恢复校验', () => {
  it('60 题完整草稿可无损压缩为不到 90 字节短串并完整还原', () => {
    const answers: Record<number, number> = {};
    for (let id = 1; id <= 60; id += 1) {
      answers[id] = ((id % 7) - 3) as -3 | -2 | -1 | 0 | 1 | 2 | 3;
    }

    const draft: QuizDraft = {
      mode: 'full',
      currentIndex: 37,
      answers,
      behaviors: {
        1: { questionId: 1, timeSpentMs: 1800, changeCount: 1, firstValue: -1, finalValue: 2 },
      },
      updatedAt: 1766230000000,
    };

    const encoded = encodeCompactDraft(draft);
    expect(encoded.length).toBeLessThan(90);

    const decoded = decodeCompactDraft(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded?.mode).toBe('full');
    expect(decoded?.currentIndex).toBe(37);
    expect(decoded?.updatedAt).toBe(draft.updatedAt);
    expect(decoded?.answers).toEqual(answers);
  });

  it('28 题快速模式做了一半退出时能精准还原稀疏题号与当前索引', () => {
    const draft: QuizDraft = {
      mode: 'quick',
      currentIndex: 11,
      answers: { 1: 3, 2: -2, 7: 0, 14: 1, 25: -3 },
      behaviors: {},
      updatedAt: 1766230123456,
    };

    const encoded = encodeCompactDraft(draft);
    const decoded = decodeCompactDraft(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded?.mode).toBe('quick');
    expect(decoded?.currentIndex).toBe(11);
    expect(decoded?.answers).toEqual(draft.answers);
    expect(hasDraftProgress(decoded)).toBe(true);
  });

  it('无有效作答或损坏编码会被安全拒绝，不误触发自动恢复', () => {
    expect(
      hasDraftProgress({
        mode: 'full',
        currentIndex: 0,
        answers: {},
        behaviors: {},
        updatedAt: Date.now(),
      }),
    ).toBe(false);
    expect(decodeCompactDraft('')).toBeNull();
    expect(decodeCompactDraft('v1|f|5|abc|...')).toBeNull();
    expect(decodeCompactDraft('v2|bad|data')).toBeNull();
  });

  it('当 localStorage 与 sessionStorage 被清空时，仍可从 Cookie 兜底恢复全部已答题目与题号', () => {
    const ls = createMemoryStorage();
    const ss = createMemoryStorage();
    const doc = createCookieJar();
    const g = globalThis as unknown as Record<string, unknown>;
    const prevLs = g.localStorage;
    const prevSs = g.sessionStorage;
    const prevDoc = g.document;

    try {
      g.localStorage = ls;
      g.sessionStorage = ss;
      g.document = doc;

      const draft: QuizDraft = {
        mode: 'full',
        currentIndex: 12,
        answers: { 1: 3, 2: -2, 3: 1, 12: 2 },
        behaviors: {},
        updatedAt: 1766230999000,
      };

      saveDraft(draft);
      // 模拟部分手机浏览器或 WebView 清空了 WebStorage，仅剩 Cookie
      ls.clear();
      ss.clear();

      const restored = loadDraft();
      expect(restored).not.toBeNull();
      expect(restored?.mode).toBe('full');
      expect(restored?.currentIndex).toBe(12);
      expect(restored?.answers).toEqual(draft.answers);
      // 恢复后应自动回填 localStorage
      expect(ls.getItem('prism_mbti_draft_v1')).not.toBeNull();

      // clearDraft 应同步清空三层存储
      clearDraft();
      expect(loadDraft()).toBeNull();
    } finally {
      g.localStorage = prevLs;
      g.sessionStorage = prevSs;
      g.document = prevDoc;
    }
  });
});
