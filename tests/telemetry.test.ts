import { describe, expect, it } from 'vitest';
import { getQuestionsByMode } from '../src/data/questions';
import { evaluateMbti } from '../src/engine/scoring';
import { analyzeEasterEgg, formatDurationZh, type QuestionBehavior } from '../src/engine/telemetry';

describe('潜意识作答行为彩蛋引擎', () => {
  it('能精确识别最纠结的题目、改选轨迹和最快本能直觉题', () => {
    const qs = getQuestionsByMode('quick');
    const answers: Record<number, number> = {};
    const behaviors: Record<number, QuestionBehavior> = {};

    qs.forEach((q, idx) => {
      const val = idx % 2 === 0 ? 2 : -2;
      answers[q.id] = val;
      behaviors[q.id] = {
        questionId: q.id,
        timeSpentMs: 4200,
        changeCount: 0,
        firstValue: val,
        finalValue: val,
      };
    });

    // 设定第 5 题（qs[4]）为最纠结且推翻第一直觉的题目
    const targetHesitated = qs[4];
    answers[targetHesitated.id] = -2;
    behaviors[targetHesitated.id] = {
      questionId: targetHesitated.id,
      timeSpentMs: 18500,
      changeCount: 2,
      firstValue: 2,
      finalValue: -2,
    };

    // 设定第 2 题（qs[1]）为最快秒选直觉题
    const targetFastest = qs[1];
    answers[targetFastest.id] = 3;
    behaviors[targetFastest.id] = {
      questionId: targetFastest.id,
      timeSpentMs: 1100,
      changeCount: 0,
      firstValue: 3,
      finalValue: 3,
    };

    const evaluation = evaluateMbti('quick', answers);
    const egg = analyzeEasterEgg({
      mode: 'quick',
      answers,
      behaviors,
      evaluation,
      completedAt: new Date(2026, 11, 20, 15, 30, 0),
    });

    expect(egg.mostHesitated?.question.id).toBe(targetHesitated.id);
    expect(egg.mostHesitated?.changedMind).toBe(true);
    expect(egg.mostHesitated?.firstLabel).toBe('比较同意');
    expect(egg.mostHesitated?.finalLabel).toBe('比较不同意');
    expect(egg.fastestInstinct?.question.id).toBe(targetFastest.id);
    expect(egg.totalChanges).toBe(2);
    expect(egg.timeSlotLabel).toBe('午后慢流时段');
  });

  it('深夜作答触发「深夜灵魂审视者」隐藏称号并防止单题异常挂机时长污染', () => {
    const qs = getQuestionsByMode('quick');
    const answers: Record<number, number> = {};
    const behaviors: Record<number, QuestionBehavior> = {};

    qs.forEach((q) => {
      answers[q.id] = 1;
      behaviors[q.id] = {
        questionId: q.id,
        timeSpentMs: 3000,
        changeCount: 0,
        firstValue: 1,
        finalValue: 1,
      };
    });

    // 模拟用户切去回微信挂机 30 分钟
    behaviors[qs[0].id].timeSpentMs = 1_800_000;

    const evaluation = evaluateMbti('quick', answers);
    const egg = analyzeEasterEgg({
      mode: 'quick',
      answers,
      behaviors,
      evaluation,
      completedAt: new Date(2026, 11, 20, 1, 25, 0),
    });

    expect(egg.hiddenTitle).toBe('深夜灵魂审视者');
    expect(egg.mostHesitated?.seconds).toBe(120);
    expect(egg.totalDurationSec).toBeLessThan(300);
    expect(formatDurationZh(125)).toBe('2 分 5 秒');
  });
});
