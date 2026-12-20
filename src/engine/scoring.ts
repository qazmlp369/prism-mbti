import {
  COGNITIVE_FUNCTIONS,
  TYPE_FUNCTION_STACKS,
  type CognitiveCode,
  type MbtiBaseType,
} from '../data/cognitive';
import {
  getQuestionsByMode,
  type DimensionKey,
  type Question,
  type QuizMode,
} from '../data/questions';

export type AnswerValue = -3 | -2 | -1 | 0 | 1 | 2 | 3;

export const LIKERT_OPTIONS: { value: AnswerValue; label: string; shortLabel: string }[] = [
  { value: -3, label: '非常不同意', shortLabel: '非常不同意' },
  { value: -2, label: '比较不同意', shortLabel: '比较不同意' },
  { value: -1, label: '略微不同意', shortLabel: '略微不同意' },
  { value: 0, label: '中立 / 视情况', shortLabel: '中立' },
  { value: 1, label: '略微同意', shortLabel: '略微同意' },
  { value: 2, label: '比较同意', shortLabel: '比较同意' },
  { value: 3, label: '非常同意', shortLabel: '非常同意' },
];

export function getOptionLabel(value: number | undefined): string {
  const found = LIKERT_OPTIONS.find((item) => item.value === value);
  return found ? found.label : '未作答';
}

export interface DimensionPoleMeta {
  code: string;
  name: string;
  desc: string;
}

export interface DimensionMeta {
  key: DimensionKey;
  title: string;
  left: DimensionPoleMeta;
  right: DimensionPoleMeta;
}

export const DIMENSION_META: Record<DimensionKey, DimensionMeta> = {
  EI: {
    key: 'EI',
    title: '能量来源',
    left: { code: 'E', name: '外向 E', desc: '在互动交流与外部体验中汲取能量' },
    right: { code: 'I', name: '内向 I', desc: '在安静独处与内心沉淀中恢复能量' },
  },
  SN: {
    key: 'SN',
    title: '信息获取',
    left: { code: 'S', name: '实感 S', desc: '注重当下事实、感官细节与可验证经验' },
    right: { code: 'N', name: '直觉 N', desc: '擅长捕捉抽象关联、深层模式与未来可能' },
  },
  TF: {
    key: 'TF',
    title: '决策依据',
    left: { code: 'T', name: '思考 T', desc: '优先依据客观逻辑、公平准则与因果分析' },
    right: { code: 'F', name: '情感 F', desc: '优先考量内在价值、人情温度与彼此感受' },
  },
  JP: {
    key: 'JP',
    title: '生活节奏',
    left: { code: 'J', name: '判断 J', desc: '喜欢提前规划、明确结构与尽早收尾闭环' },
    right: { code: 'P', name: '感知 P', desc: '享受保留弹性、临场应变与开放式探索' },
  },
  AT: {
    key: 'AT',
    title: '情绪抗压',
    left: { code: 'A', name: '笃定 A', desc: '自我信任稳定，抗压从容、较少过度内耗' },
    right: { code: 'T', name: '谨慎 T', desc: '自我要求更高，善于复盘、对细节与反馈敏锐' },
  },
};

export interface DimensionScore {
  key: DimensionKey;
  raw: number;
  maxAbs: number;
  leftCode: string;
  rightCode: string;
  leftPct: number;
  rightPct: number;
  winnerCode: string;
  dominantPct: number;
  isBorderline: boolean;
  clarityLabel: '双栖边缘' | '温和倾向' | '清晰偏好' | '高度显著';
}

export interface CognitiveScoreItem {
  code: CognitiveCode;
  name: string;
  shortTag: string;
  score: number;
  role: 'dominant' | 'auxiliary' | 'tertiary' | 'inferior' | 'shadow';
}

export interface MbtiEvaluation {
  mode: QuizMode;
  baseType: MbtiBaseType;
  identity: 'A' | 'T';
  fullCode: string;
  dimensions: Record<DimensionKey, DimensionScore>;
  borderlineDimensions: DimensionKey[];
  alternateTypes: MbtiBaseType[];
  cognitiveScores: CognitiveScoreItem[];
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function getClarityLabel(dominantPct: number): DimensionScore['clarityLabel'] {
  if (dominantPct <= 56) return '双栖边缘';
  if (dominantPct <= 66) return '温和倾向';
  if (dominantPct <= 80) return '清晰偏好';
  return '高度显著';
}

function scoreSingleDimension(
  key: DimensionKey,
  questions: Question[],
  answers: Record<number, number>,
): DimensionScore {
  const meta = DIMENSION_META[key];
  const dimQs = questions.filter((q) => q.dimension === key);
  const maxAbs = Math.max(1, dimQs.length * 3);

  let raw = 0;
  for (const q of dimQs) {
    const val = answers[q.id] ?? 0;
    const safeVal = clamp(val, -3, 3);
    raw += safeVal * q.direction;
  }

  const normalized = ((raw + maxAbs) / (2 * maxAbs)) * 100;
  const leftPct = clamp(Math.round(normalized), 1, 99);
  const rightPct = 100 - leftPct;

  const isLeftWinner = raw >= 0;
  const winnerCode = isLeftWinner ? meta.left.code : meta.right.code;
  const dominantPct = isLeftWinner ? Math.max(50, leftPct) : Math.max(50, rightPct);
  const isBorderline = dominantPct <= 56;

  return {
    key,
    raw,
    maxAbs,
    leftCode: meta.left.code,
    rightCode: meta.right.code,
    leftPct,
    rightPct,
    winnerCode,
    dominantPct,
    isBorderline,
    clarityLabel: getClarityLabel(dominantPct),
  };
}

function flipDimensionLetter(baseType: MbtiBaseType, key: 'EI' | 'SN' | 'TF' | 'JP'): MbtiBaseType {
  const chars = baseType.split('');
  const idxMap: Record<'EI' | 'SN' | 'TF' | 'JP', [number, string, string]> = {
    EI: [0, 'E', 'I'],
    SN: [1, 'S', 'N'],
    TF: [2, 'T', 'F'],
    JP: [3, 'J', 'P'],
  };
  const [idx, a, b] = idxMap[key];
  chars[idx] = chars[idx] === a ? b : a;
  return chars.join('') as MbtiBaseType;
}

function estimateCognitiveScores(
  baseType: MbtiBaseType,
  dimensions: Record<DimensionKey, DimensionScore>,
): CognitiveScoreItem[] {
  const stack = TYPE_FUNCTION_STACKS[baseType];
  const strength = (key: DimensionKey) => (dimensions[key].dominantPct - 50) / 49; // 0 ~ 1

  const snBoost = Math.round(strength('SN') * 11);
  const tfBoost = Math.round(strength('TF') * 11);
  const eiBoost = Math.round(strength('EI') * 7);
  const jpBoost = Math.round(strength('JP') * 7);

  const functionAffinity = (code: CognitiveCode): number => {
    const isPerceiving = code === 'Ni' || code === 'Ne' || code === 'Si' || code === 'Se';
    const isExtro = code.endsWith('e');
    const axisBoost = isPerceiving ? snBoost : tfBoost;
    const attitudeBoost = (isExtro && dimensions.EI.winnerCode === 'E') || (!isExtro && dimensions.EI.winnerCode === 'I')
      ? eiBoost
      : -Math.round(eiBoost * 0.4);
    return Math.round((axisBoost + attitudeBoost + jpBoost * 0.35) * 0.75);
  };

  const orderedEntries: { code: CognitiveCode; base: number; role: CognitiveScoreItem['role'] }[] = [
    { code: stack.dominant, base: 83, role: 'dominant' },
    { code: stack.auxiliary, base: 70, role: 'auxiliary' },
    { code: stack.tertiary, base: 54, role: 'tertiary' },
    { code: stack.inferior, base: 36, role: 'inferior' },
    { code: stack.shadow[0], base: 58, role: 'shadow' },
    { code: stack.shadow[1], base: 49, role: 'shadow' },
    { code: stack.shadow[2], base: 38, role: 'shadow' },
    { code: stack.shadow[3], base: 28, role: 'shadow' },
  ];

  // 保证四维核心栈维持合理层级关系，同时体现用户真实维度分化
  const domScore = clamp(orderedEntries[0].base + functionAffinity(stack.dominant), 72, 98);
  const auxScore = clamp(
    Math.min(domScore - 4, orderedEntries[1].base + functionAffinity(stack.auxiliary)),
    58,
    92,
  );
  const terScore = clamp(
    Math.min(auxScore - 5, orderedEntries[2].base + Math.round(functionAffinity(stack.tertiary) * 0.6)),
    40,
    78,
  );
  const infScore = clamp(
    Math.min(terScore - 6, orderedEntries[3].base - Math.round(functionAffinity(stack.dominant) * 0.3)),
    20,
    56,
  );

  const primaryScores: Record<CognitiveCode, number> = {
    [stack.dominant]: domScore,
    [stack.auxiliary]: auxScore,
    [stack.tertiary]: terScore,
    [stack.inferior]: infScore,
    [stack.shadow[0]]: clamp(orderedEntries[4].base + Math.round(functionAffinity(stack.shadow[0]) * 0.4), 36, 74),
    [stack.shadow[1]]: clamp(orderedEntries[5].base + Math.round(functionAffinity(stack.shadow[1]) * 0.4), 30, 68),
    [stack.shadow[2]]: clamp(orderedEntries[6].base + Math.round(functionAffinity(stack.shadow[2]) * 0.3), 22, 56),
    [stack.shadow[3]]: clamp(orderedEntries[7].base + Math.round(functionAffinity(stack.shadow[3]) * 0.3), 16, 48),
  } as Record<CognitiveCode, number>;

  return orderedEntries.map((entry) => {
    const info = COGNITIVE_FUNCTIONS[entry.code];
    return {
      code: entry.code,
      name: info.name,
      shortTag: info.shortTag,
      score: primaryScores[entry.code],
      role: entry.role,
    };
  });
}

export function evaluateMbti(
  mode: QuizMode,
  answers: Record<number, number>,
): MbtiEvaluation {
  const questions = getQuestionsByMode(mode);
  const EI = scoreSingleDimension('EI', questions, answers);
  const SN = scoreSingleDimension('SN', questions, answers);
  const TF = scoreSingleDimension('TF', questions, answers);
  const JP = scoreSingleDimension('JP', questions, answers);
  const AT = scoreSingleDimension('AT', questions, answers);

  const dimensions: Record<DimensionKey, DimensionScore> = { EI, SN, TF, JP, AT };
  const baseType = `${EI.winnerCode}${SN.winnerCode}${TF.winnerCode}${JP.winnerCode}` as MbtiBaseType;
  const identity = AT.winnerCode as 'A' | 'T';

  const coreKeys: ('EI' | 'SN' | 'TF' | 'JP')[] = ['EI', 'SN', 'TF', 'JP'];
  const borderlineCore = coreKeys.filter((k) => dimensions[k].isBorderline);
  const borderlineDimensions: DimensionKey[] = (['EI', 'SN', 'TF', 'JP', 'AT'] as DimensionKey[]).filter(
    (k) => dimensions[k].isBorderline,
  );

  // 为所有处于双栖边缘的主维度提供相邻人格参考（最多展示前 2 个最接近 50% 的维度）
  const sortedBorderline = [...borderlineCore].sort(
    (a, b) => dimensions[a].dominantPct - dimensions[b].dominantPct,
  );
  const alternateTypes = sortedBorderline
    .slice(0, 2)
    .map((key) => flipDimensionLetter(baseType, key));

  const cognitiveScores = estimateCognitiveScores(baseType, dimensions);

  return {
    mode,
    baseType,
    identity,
    fullCode: `${baseType}-${identity}`,
    dimensions,
    borderlineDimensions,
    alternateTypes,
    cognitiveScores,
  };
}
