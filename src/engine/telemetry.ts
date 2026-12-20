import type { DimensionKey, Question, QuizMode } from '../data/questions';
import { getQuestionsByMode } from '../data/questions';
import { MBTI_PROFILES } from '../data/types';
import { DIMENSION_META, getOptionLabel, type MbtiEvaluation } from './scoring';

export interface QuestionBehavior {
  questionId: number;
  timeSpentMs: number;
  changeCount: number;
  firstValue?: number;
  finalValue?: number;
}

export interface HesitatedHighlight {
  questionNumber: number;
  question: Question;
  seconds: number;
  changeCount: number;
  firstLabel: string | null;
  finalLabel: string;
  changedMind: boolean;
  insight: string;
}

export interface InstinctHighlight {
  questionNumber: number;
  question: Question;
  seconds: number;
  finalLabel: string;
  insight: string;
}

export interface EasterEggReport {
  totalDurationSec: number;
  durationFormatted: string;
  avgSecPerQuestion: number;
  totalChanges: number;
  extremePct: number;
  neutralPct: number;
  hiddenBadge: string;
  hiddenTitle: string;
  hiddenDesc: string;
  mostHesitated: HesitatedHighlight | null;
  fastestInstinct: InstinctHighlight | null;
  timeSlotLabel: string;
  timeSlotGreeting: string;
  personalityWhisper: string;
  completedHour: number;
}

const MAX_SINGLE_QUESTION_MS = 120_000;

export function formatDurationZh(totalSeconds: number): string {
  const safe = Math.max(1, Math.round(totalSeconds));
  const min = Math.floor(safe / 60);
  const sec = safe % 60;
  if (min === 0) return `${sec} 秒`;
  if (sec === 0) return `${min} 分钟`;
  return `${min} 分 ${sec} 秒`;
}

function getTimeSlotInsight(hour: number): { label: string; greeting: string } {
  if (hour >= 23 || hour < 5) {
    return {
      label: '深夜静思时段',
      greeting: '此刻已是夜深。人在安静下来的时候往往离真实的自己最近，谢谢你在这一刻认真听见内心的声音。',
    };
  }
  if (hour >= 5 && hour < 9) {
    return {
      label: '清晨初醒时段',
      greeting: '在一天尚未喧嚣前完成一次自我对话，这份清醒的仪式感本身就很难得。愿你今天步履从容。',
    };
  }
  if (hour >= 9 && hour < 12) {
    return {
      label: '上午专注时段',
      greeting: '趁着头脑清朗的时候审视自己，能看清很多日常惯性背后的选择。祝你今天顺心顺手。',
    };
  }
  if (hour >= 12 && hour < 18) {
    return {
      label: '午后慢流时段',
      greeting: '在白天的缝隙里偷出几分钟认识自己，就像给思绪泡了一杯温茶。愿接下来的时光轻盈自在。',
    };
  }
  return {
    label: '暮色沉淀时段',
    greeting: '结束了一天的奔波，夜晚正适合卸下外界的角色滤镜，回到那个只属于你自己的坐标。',
  };
}

function buildHesitationInsight(
  q: Question,
  seconds: number,
  changedMind: boolean,
  finalValue: number,
): string {
  const dimName = DIMENSION_META[q.dimension as DimensionKey].title;
  if (changedMind) {
    return `你在「${q.facet}」上停顿了 ${seconds.toFixed(1)} 秒，并且推翻了第一直觉。这说明你在「${dimName}」维度上并不是单向极端的，你的直觉与理性在这里进行了一场诚实的拉锯。`;
  }
  if (finalValue === 0) {
    return `你在「${q.facet}」上思考了 ${seconds.toFixed(1)} 秒，最终选了「中立」。这不是敷衍，而是因为你在不同情境下都能灵活切换，不愿被非黑即白的标签框死。`;
  }
  return `你在「${q.facet}」上驻足了 ${seconds.toFixed(1)} 秒——这是整场测试中最让你放慢节奏的一刻。越是认真斟酌的题目，往往越靠近你近期正在成长与磨合的内在课题。`;
}

function buildInstinctInsight(q: Question, seconds: number): string {
  const secStr = seconds < 1 ? '不到 1 秒' : `仅 ${seconds.toFixed(1)} 秒`;
  return `面对「${q.facet}」，你几乎零犹豫（${secStr}）就做出了明确表态——这大概率是你性格里最笃定、最不需要向外人解释的底层底色。`;
}

function resolveHiddenPersona(params: {
  completedHour: number;
  totalChanges: number;
  neutralPct: number;
  extremePct: number;
  avgSec: number;
}): { badge: string; title: string; desc: string } {
  const { completedHour, totalChanges, neutralPct, extremePct, avgSec } = params;

  if (completedHour >= 23 || completedHour < 5) {
    return {
      badge: 'NOCTURNE',
      title: '深夜灵魂审视者',
      desc: '在城市熄灯的深夜认真完成人格剖析，说明你内心住着一位偏爱安静对话的清醒观察家。',
    };
  }
  if (totalChanges >= 4) {
    return {
      badge: 'CALIBRATOR',
      title: '反复校准的诚实派',
      desc: `整场测评你回头修正了 ${totalChanges} 次答案——你并不满足于草率贴标签，而是在精雕细琢一个更逼近真实的自己。`,
    };
  }
  if (neutralPct >= 30) {
    return {
      badge: 'BALANCER',
      title: '人间端水平衡家',
      desc: `你有 ${neutralPct}% 的题目选择了「中立 / 视情况」。你看世界的分辨率很高，深知大多数问题都不能一刀切。`,
    };
  }
  if (extremePct >= 45) {
    return {
      badge: 'CRYSTAL',
      title: '棱角分明的直觉判官',
      desc: `近半数题目（${extremePct}%）你都给出了最强烈的表态。你的好恶与边界极其清澈，很少在原则问题上含糊其辞。`,
    };
  }
  if (avgSec <= 3.6) {
    return {
      badge: 'INSTINCT',
      title: '第一直觉快枪手',
      desc: `平均每题仅用 ${avgSec.toFixed(1)} 秒就果断落笔。你对自己足够熟悉，不需要太多自我拉扯就能认出内心的偏好。`,
    };
  }
  if (avgSec >= 9.5) {
    return {
      badge: 'DEEP DIVER',
      title: '慢煮思考的深潜观察家',
      desc: `平均每题沉吟 ${avgSec.toFixed(1)} 秒，你会把每个选项放回真实生活场景里仔细核验，这份认真本身就很迷人。`,
    };
  }
  if (totalChanges === 0) {
    return {
      badge: 'STEADY',
      title: '零反悔笃定派',
      desc: '从第一题到最后一题，你没有回头修改过任何一次选择——落子无悔，内心秩序清晰而稳定。',
    };
  }
  return {
    badge: 'PRISM',
    title: '清澈从容的自我漫游者',
    desc: '快慢有度、松弛真诚，你既信任自己的第一直觉，也愿意在关键议题上为自己留出几秒诚实的停顿。',
  };
}

export function analyzeEasterEgg(params: {
  mode: QuizMode;
  answers: Record<number, number>;
  behaviors: Record<number, QuestionBehavior>;
  evaluation: MbtiEvaluation;
  completedAt?: Date;
}): EasterEggReport {
  const { mode, answers, behaviors, evaluation } = params;
  const completedAt = params.completedAt ?? new Date();
  const completedHour = completedAt.getHours();
  const questions = getQuestionsByMode(mode);
  const totalQ = Math.max(1, questions.length);

  let totalMs = 0;
  let totalChanges = 0;
  let extremeCount = 0;
  let neutralCount = 0;

  let bestHesitationScore = -1;
  let mostHesitated: HesitatedHighlight | null = null;

  let fastestMs = Number.POSITIVE_INFINITY;
  let fastestInstinct: InstinctHighlight | null = null;

  questions.forEach((q, idx) => {
    const b = behaviors[q.id];
    const safeMs = b ? Math.min(Math.max(0, b.timeSpentMs), MAX_SINGLE_QUESTION_MS) : 3500;
    const changes = b ? Math.max(0, b.changeCount) : 0;
    const finalVal = answers[q.id] ?? 0;

    totalMs += safeMs;
    totalChanges += changes;
    if (Math.abs(finalVal) === 3) extremeCount += 1;
    if (finalVal === 0) neutralCount += 1;

    const seconds = Number((safeMs / 1000).toFixed(1));
    const hesitationScore = safeMs / 1000 + changes * 9;

    if (hesitationScore > bestHesitationScore) {
      bestHesitationScore = hesitationScore;
      const changedMind =
        changes > 0 && b?.firstValue !== undefined && b.firstValue !== finalVal;
      mostHesitated = {
        questionNumber: idx + 1,
        question: q,
        seconds: Math.max(0.5, seconds),
        changeCount: changes,
        firstLabel: changedMind ? getOptionLabel(b?.firstValue) : null,
        finalLabel: getOptionLabel(finalVal),
        changedMind,
        insight: buildHesitationInsight(q, Math.max(0.5, seconds), changedMind, finalVal),
      };
    }

    if (Math.abs(finalVal) >= 2 && safeMs > 0 && safeMs < fastestMs) {
      fastestMs = safeMs;
      fastestInstinct = {
        questionNumber: idx + 1,
        question: q,
        seconds: Math.max(0.4, seconds),
        finalLabel: getOptionLabel(finalVal),
        insight: buildInstinctInsight(q, Math.max(0.4, seconds)),
      };
    }
  });

  // 如果用户全程没有选到 >=2 的强表态，放宽至非中立项寻找最快直觉题
  if (!fastestInstinct) {
    questions.forEach((q, idx) => {
      const b = behaviors[q.id];
      const safeMs = b ? Math.min(Math.max(0, b.timeSpentMs), MAX_SINGLE_QUESTION_MS) : 3500;
      const finalVal = answers[q.id] ?? 0;
      if (finalVal !== 0 && safeMs < fastestMs) {
        fastestMs = safeMs;
        const seconds = Number((safeMs / 1000).toFixed(1));
        fastestInstinct = {
          questionNumber: idx + 1,
          question: q,
          seconds: Math.max(0.4, seconds),
          finalLabel: getOptionLabel(finalVal),
          insight: buildInstinctInsight(q, Math.max(0.4, seconds)),
        };
      }
    });
  }

  const totalDurationSec = Math.max(1, Math.round(totalMs / 1000));
  const avgSecPerQuestion = Number((totalMs / 1000 / totalQ).toFixed(1));
  const extremePct = Math.round((extremeCount / totalQ) * 100);
  const neutralPct = Math.round((neutralCount / totalQ) * 100);

  const persona = resolveHiddenPersona({
    completedHour,
    totalChanges,
    neutralPct,
    extremePct,
    avgSec: avgSecPerQuestion,
  });
  const timeSlot = getTimeSlotInsight(completedHour);
  const profile = MBTI_PROFILES[evaluation.baseType];

  return {
    totalDurationSec,
    durationFormatted: formatDurationZh(totalDurationSec),
    avgSecPerQuestion,
    totalChanges,
    extremePct,
    neutralPct,
    hiddenBadge: persona.badge,
    hiddenTitle: persona.title,
    hiddenDesc: persona.desc,
    mostHesitated,
    fastestInstinct,
    timeSlotLabel: timeSlot.label,
    timeSlotGreeting: timeSlot.greeting,
    personalityWhisper: profile.eggWhisper,
    completedHour,
  };
}
