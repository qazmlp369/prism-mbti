import { describe, expect, it } from 'vitest';
import { COGNITIVE_FUNCTIONS, TYPE_FUNCTION_STACKS } from '../src/data/cognitive';
import { getPortraitUrl } from '../src/data/portraits';
import { getQuestionsByMode, QUESTIONS, type DimensionKey } from '../src/data/questions';
import { ALL_MBTI_TYPES, MBTI_PROFILES } from '../src/data/types';
import { evaluateMbti } from '../src/engine/scoring';

describe('心理测量题库结构与均衡性校验', () => {
  it('60 题完整版每维度严格 12 题且 6 正 6 反对称', () => {
    expect(QUESTIONS).toHaveLength(60);
    const ids = new Set(QUESTIONS.map((q) => q.id));
    expect(ids.size).toBe(60);

    const dims: DimensionKey[] = ['EI', 'SN', 'TF', 'JP', 'AT'];
    dims.forEach((dim) => {
      const list = QUESTIONS.filter((q) => q.dimension === dim);
      expect(list).toHaveLength(12);
      expect(list.filter((q) => q.direction === 1)).toHaveLength(6);
      expect(list.filter((q) => q.direction === -1)).toHaveLength(6);
    });
  });

  it('28 题快速精简版四主维各 6 题（3+/3-）、AT 4 题（2+/2-）', () => {
    const quickQs = getQuestionsByMode('quick');
    expect(quickQs).toHaveLength(28);

    const coreDims: DimensionKey[] = ['EI', 'SN', 'TF', 'JP'];
    coreDims.forEach((dim) => {
      const list = quickQs.filter((q) => q.dimension === dim);
      expect(list).toHaveLength(6);
      expect(list.filter((q) => q.direction === 1)).toHaveLength(3);
      expect(list.filter((q) => q.direction === -1)).toHaveLength(3);
    });

    const atList = quickQs.filter((q) => q.dimension === 'AT');
    expect(atList).toHaveLength(4);
    expect(atList.filter((q) => q.direction === 1)).toHaveLength(2);
    expect(atList.filter((q) => q.direction === -1)).toHaveLength(2);
  });

  it('16 型人格深度档案与荣格八维映射表完整无缺失', () => {
    expect(ALL_MBTI_TYPES).toHaveLength(16);
    ALL_MBTI_TYPES.forEach((code) => {
      const profile = MBTI_PROFILES[code];
      expect(profile).toBeDefined();
      expect(profile.code).toBe(code);
      expect(profile.dailyTruths).toHaveLength(3);
      expect(profile.strengths).toHaveLength(4);
      expect(profile.blindSpots).toHaveLength(3);
      expect(profile.eggWhisper.length).toBeGreaterThan(10);

      const stack = TYPE_FUNCTION_STACKS[code];
      expect(stack).toBeDefined();
      const allEight = [
        stack.dominant,
        stack.auxiliary,
        stack.tertiary,
        stack.inferior,
        ...stack.shadow,
      ];
      expect(new Set(allEight).size).toBe(8);
      allEight.forEach((fn) => expect(COGNITIVE_FUNCTIONS[fn]).toBeDefined());

      const portraitUrl = getPortraitUrl(code);
      expect(portraitUrl).toBe(`./portraits/${code.toLowerCase()}.webp`);
    });
  });
});

describe('MBTI 计分引擎与荣格八维估算', () => {
  it('能精确还原全部 16 种基础人格类型与 A/T 身份', () => {
    ALL_MBTI_TYPES.forEach((target) => {
      (['A', 'T'] as const).forEach((identity) => {
        const targetMap: Record<DimensionKey, 1 | -1> = {
          EI: target[0] === 'E' ? 1 : -1,
          SN: target[1] === 'S' ? 1 : -1,
          TF: target[2] === 'T' ? 1 : -1,
          JP: target[3] === 'J' ? 1 : -1,
          AT: identity === 'A' ? 1 : -1,
        };

        const answers: Record<number, number> = {};
        QUESTIONS.forEach((q) => {
          answers[q.id] = targetMap[q.dimension] * q.direction * 3;
        });

        const res = evaluateMbti('full', answers);
        expect(res.baseType).toBe(target);
        expect(res.identity).toBe(identity);
        expect(res.fullCode).toBe(`${target}-${identity}`);
        expect(res.borderlineDimensions).toHaveLength(0);
        expect(res.cognitiveScores).toHaveLength(8);
        expect(res.cognitiveScores[0].code).toBe(TYPE_FUNCTION_STACKS[target].dominant);
        expect(res.cognitiveScores[0].score).toBeGreaterThan(res.cognitiveScores[1].score);
        expect(res.cognitiveScores[1].score).toBeGreaterThan(res.cognitiveScores[3].score);
      });
    });
  });

  it('全选 0 中立时百分比合理居中且触发边缘双栖检测与相邻人格提示', () => {
    const quickQs = getQuestionsByMode('quick');
    const neutralAnswers: Record<number, number> = {};
    quickQs.forEach((q) => {
      neutralAnswers[q.id] = 0;
    });

    const res = evaluateMbti('quick', neutralAnswers);
    expect(res.dimensions.EI.leftPct).toBe(50);
    expect(res.dimensions.EI.rightPct).toBe(50);
    expect(res.dimensions.EI.isBorderline).toBe(true);
    expect(res.borderlineDimensions).toHaveLength(5);
    expect(res.alternateTypes.length).toBeGreaterThan(0);
    expect(res.alternateTypes[0]).not.toBe(res.baseType);
  });

  it('极端作答时百分比平滑封顶在 1%~99% 连续谱内', () => {
    const answers: Record<number, number> = {};
    QUESTIONS.forEach((q) => {
      answers[q.id] = q.direction * 3;
    });

    const res = evaluateMbti('full', answers);
    expect(res.fullCode).toBe('ESTJ-A');
    expect(res.dimensions.EI.leftPct).toBe(99);
    expect(res.dimensions.EI.rightPct).toBe(1);
  });
});
