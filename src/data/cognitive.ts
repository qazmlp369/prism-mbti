export type CognitiveCode = 'Ni' | 'Ne' | 'Si' | 'Se' | 'Ti' | 'Te' | 'Fi' | 'Fe';

export type MbtiBaseType =
  | 'INTJ' | 'INTP' | 'ENTJ' | 'ENTP'
  | 'INFJ' | 'INFP' | 'ENFJ' | 'ENFP'
  | 'ISTJ' | 'ISFJ' | 'ESTJ' | 'ESFJ'
  | 'ISTP' | 'ISFP' | 'ESTP' | 'ESFP';

export interface CognitiveFunctionInfo {
  code: CognitiveCode;
  name: string;
  english: string;
  category: '感知 · 直觉' | '感知 · 实感' | '判断 · 思考' | '判断 · 情感';
  shortTag: string;
  summary: string;
  everydaySign: string;
}

export const COGNITIVE_FUNCTIONS: Record<CognitiveCode, CognitiveFunctionInfo> = {
  Ni: {
    code: 'Ni',
    name: '内倾直觉',
    english: 'Introverted Intuition',
    category: '感知 · 直觉',
    shortTag: '洞察演进 · 归一本质',
    summary: '在潜意识中将零散线索收敛成单一深层模型，擅长预判长期走势与看穿表象背后的底层逻辑。',
    everydaySign: '常常在毫无征兆的瞬间“突然想通整件事的脉络”，却需要花力气把它翻译成线性语言。',
  },
  Ne: {
    code: 'Ne',
    name: '外倾直觉',
    english: 'Extraverted Intuition',
    category: '感知 · 直觉',
    shortTag: '发散联结 · 探索可能',
    summary: '敏锐捕捉现实事物之间的隐秘关联与延展空间，思维如树状分支持续生长出新点子与新解法。',
    everydaySign: '聊天或看一件事时脑中会迅速跳出三五个跨界类比，对“如果换成另一种做法会怎样”充满兴致。',
  },
  Si: {
    code: 'Si',
    name: '内倾实感',
    english: 'Introverted Sensing',
    category: '感知 · 实感',
    shortTag: '经验归档 · 细节锚点',
    summary: '将过往亲历的细节、质感与已被验证有效的规律内化为精密参照库，重视稳定、可靠与循序渐进。',
    everydaySign: '对熟悉环境的细微变化极敏感，做决定前会本能回溯“上次类似情况是怎么稳妥解决的”。',
  },
  Se: {
    code: 'Se',
    name: '外倾实感',
    english: 'Extraverted Sensing',
    category: '感知 · 实感',
    shortTag: '当下临场 · 感官行动',
    summary: '全频段接收此刻环境中的视觉、声音、节奏与机会变化，擅长临场应变、动手实操与全身心体验当下。',
    everydaySign: '比起纸上谈兵更相信直接上手试一次，对现场氛围、构图美感与突发时机反应极快。',
  },
  Ti: {
    code: 'Ti',
    name: '内倾思考',
    english: 'Introverted Thinking',
    category: '判断 · 思考',
    shortTag: '原理拆解 · 内在自洽',
    summary: '追求概念边界的精准与推演链条的无懈可击，习惯拆开黑盒验证底层第一性原理，而非盲从权威结论。',
    everydaySign: '哪怕一件事结果是对的，只要中间推导有漏洞就会浑身难受，忍不住追问“为什么必然如此”。',
  },
  Te: {
    code: 'Te',
    name: '外倾思考',
    english: 'Extraverted Thinking',
    category: '判断 · 思考',
    shortTag: '结构统筹 · 结果落地',
    summary: '擅长把复杂目标拆解为可量化指标、清晰流程与高效分工，用客观标准与外部反馈推动事情闭环。',
    everydaySign: '看到混乱的场面会下意识梳理优先级、截止时间与责任边界，享受把计划稳稳落地的掌控感。',
  },
  Fi: {
    code: 'Fi',
    name: '内倾情感',
    english: 'Introverted Feeling',
    category: '判断 · 情感',
    shortTag: '内在价值 · 本真共鸣',
    summary: '拥有高度独立且细腻的内心价值罗盘，极度看重真诚、良知与自我一致性，能深度体察个体的独特处境。',
    everydaySign: '外表可能很克制，但心里对“这件事违不违背我的底线”异常笃定，反感虚假客套与强行迎合。',
  },
  Fe: {
    code: 'Fe',
    name: '外倾情感',
    english: 'Extraverted Feeling',
    category: '判断 · 情感',
    shortTag: '人际共振 · 氛围凝聚',
    summary: '敏锐感知群体情绪流动与他人的真实需求，善于建立信任、化解隔阂并促成彼此舒展的共同氛围。',
    everydaySign: '走进一个房间几秒内就能察觉谁有些拘谨或不开心，会自然地递台阶、照顾边缘人的感受。',
  },
};

export interface FunctionStack {
  dominant: CognitiveCode;
  auxiliary: CognitiveCode;
  tertiary: CognitiveCode;
  inferior: CognitiveCode;
  shadow: [CognitiveCode, CognitiveCode, CognitiveCode, CognitiveCode];
}

/** 严格遵循 Grant-Brownsword 荣格八维认知功能栈映射 */
export const TYPE_FUNCTION_STACKS: Record<MbtiBaseType, FunctionStack> = {
  INTJ: { dominant: 'Ni', auxiliary: 'Te', tertiary: 'Fi', inferior: 'Se', shadow: ['Ne', 'Ti', 'Fe', 'Si'] },
  INTP: { dominant: 'Ti', auxiliary: 'Ne', tertiary: 'Si', inferior: 'Fe', shadow: ['Te', 'Ni', 'Se', 'Fi'] },
  ENTJ: { dominant: 'Te', auxiliary: 'Ni', tertiary: 'Se', inferior: 'Fi', shadow: ['Ti', 'Ne', 'Si', 'Fe'] },
  ENTP: { dominant: 'Ne', auxiliary: 'Ti', tertiary: 'Fe', inferior: 'Si', shadow: ['Ni', 'Te', 'Fi', 'Se'] },

  INFJ: { dominant: 'Ni', auxiliary: 'Fe', tertiary: 'Ti', inferior: 'Se', shadow: ['Ne', 'Fi', 'Te', 'Si'] },
  INFP: { dominant: 'Fi', auxiliary: 'Ne', tertiary: 'Si', inferior: 'Te', shadow: ['Fe', 'Ni', 'Se', 'Ti'] },
  ENFJ: { dominant: 'Fe', auxiliary: 'Ni', tertiary: 'Se', inferior: 'Ti', shadow: ['Fi', 'Ne', 'Si', 'Te'] },
  ENFP: { dominant: 'Ne', auxiliary: 'Fi', tertiary: 'Te', inferior: 'Si', shadow: ['Ni', 'Fe', 'Ti', 'Se'] },

  ISTJ: { dominant: 'Si', auxiliary: 'Te', tertiary: 'Fi', inferior: 'Ne', shadow: ['Se', 'Ti', 'Fe', 'Ni'] },
  ISFJ: { dominant: 'Si', auxiliary: 'Fe', tertiary: 'Ti', inferior: 'Ne', shadow: ['Se', 'Fi', 'Te', 'Ni'] },
  ESTJ: { dominant: 'Te', auxiliary: 'Si', tertiary: 'Ne', inferior: 'Fi', shadow: ['Ti', 'Se', 'Ni', 'Fe'] },
  ESFJ: { dominant: 'Fe', auxiliary: 'Si', tertiary: 'Ne', inferior: 'Ti', shadow: ['Fi', 'Se', 'Ni', 'Te'] },

  ISTP: { dominant: 'Ti', auxiliary: 'Se', tertiary: 'Ni', inferior: 'Fe', shadow: ['Te', 'Si', 'Ne', 'Fi'] },
  ISFP: { dominant: 'Fi', auxiliary: 'Se', tertiary: 'Ni', inferior: 'Te', shadow: ['Fe', 'Si', 'Ne', 'Ti'] },
  ESTP: { dominant: 'Se', auxiliary: 'Ti', tertiary: 'Fe', inferior: 'Ni', shadow: ['Si', 'Te', 'Fi', 'Ne'] },
  ESFP: { dominant: 'Se', auxiliary: 'Fi', tertiary: 'Te', inferior: 'Ni', shadow: ['Si', 'Fe', 'Ti', 'Ne'] },
};

export const STACK_ROLE_LABELS = [
  { key: 'dominant' as const, label: '主导功能', badge: '核心天赋', desc: '最自然运转的底层视角，像呼吸一样毫不费力' },
  { key: 'auxiliary' as const, label: '辅助功能', badge: '平衡支柱', desc: '支撑并校准主导功能，是你与世界协作的关键桥梁' },
  { key: 'tertiary' as const, label: '第三功能', badge: '舒展潜能', desc: '随阅历渐趋成熟，带来创造力、幽默感与松弛感' },
  { key: 'inferior' as const, label: '劣势功能', badge: '压力暗面', desc: '平日较少调用，在疲惫高压时容易触发反向情绪爆发' },
];
