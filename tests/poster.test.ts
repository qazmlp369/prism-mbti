import { describe, expect, it } from 'vitest';
import { ALL_MBTI_TYPES, MBTI_PROFILES } from '../src/data/types';
import { wrapTextLines } from '../src/engine/poster';

const NO_LINE_START = new Set(Array.from('，。、；：！？）》」』”’·…—％%.,;:!?)]}'));
const NO_LINE_END = new Set(Array.from('（《「『“‘([{'));

// 近似等宽中文测量函数：每个中文/全角字符按 22px，ASCII 按 12px
function mockMeasure(text: string): number {
  let w = 0;
  for (const ch of Array.from(text)) {
    w += ch.charCodeAt(0) > 127 ? 22 : 12;
  }
  return w;
}

describe('海报中文排版避头尾标点校验', () => {
  it('ISTJ 名言在临界宽度下不会将“。”单独折行到第二行行首', () => {
    const motto = `“${MBTI_PROFILES.ISTJ.motto}”`;
    // 刚好容得下除末尾“。”之外的所有字符
    const criticalWidth = mockMeasure(motto.slice(0, -2));
    const lines = wrapTextLines(motto, criticalWidth, mockMeasure, 2);

    expect(lines).toHaveLength(2);
    expect(NO_LINE_START.has(Array.from(lines[1])[0])).toBe(false);
    expect(lines[1]).toBe('用。”');
  });

  it('全部 16 型海报文案在典型行宽下均不出现行首避头标点或行尾孤立开引号', () => {
    const widths = [320, 420, 500, 520];
    ALL_MBTI_TYPES.forEach((code) => {
      const profile = MBTI_PROFILES[code];
      expect(profile.relationships.style).not.toContain('安稳稳稳');

      const samples = [
        profile.oneLiner,
        `“${profile.motto}”`,
        `「${profile.eggWhisper}」`,
      ];

      samples.forEach((sample) => {
        widths.forEach((w) => {
          const lines = wrapTextLines(sample, w, mockMeasure, 4);
          expect(lines.length).toBeGreaterThan(0);
          lines.forEach((line, idx) => {
            const chars = Array.from(line);
            expect(NO_LINE_START.has(chars[0])).toBe(false);
            if (idx < lines.length - 1) {
              expect(NO_LINE_END.has(chars[chars.length - 1])).toBe(false);
            }
          });
        });
      });
    });
  });

  it('超出 maxLines 上限时优雅截断并补全省略号', () => {
    const longText = '这是一段故意写得特别长的测试文案，用来验证当内容超过最大允许行数时会自动截断并在末尾补上省略号。';
    const lines = wrapTextLines(longText, 220, mockMeasure, 2);
    expect(lines).toHaveLength(2);
    expect(lines[1].endsWith('…')).toBe(true);
    expect(mockMeasure(lines[1])).toBeLessThanOrEqual(220);
  });
});
