export type DimensionKey = 'EI' | 'SN' | 'TF' | 'JP' | 'AT';
export type QuizMode = 'quick' | 'full';

export interface Question {
  id: number;
  dimension: DimensionKey;
  /** +1 表示同意倾向左极 (E/S/T/J/A)，-1 表示同意倾向右极 (I/N/F/P/T) */
  direction: 1 | -1;
  /** 是否入选 28 题快速精简版（每主维 3+/3-，AT 2+/2-） */
  quick: boolean;
  /** 细分心理面向，用于结尾彩蛋的精准侧写 */
  facet: string;
  text: string;
}

/**
 * 60 题原创中文双极心理测量量表：
 * - 覆盖 EI / SN / TF / JP / AT 五大维度
 * - 每维度严格 12 题（6 正向 + 6 反向），消除默许偏差
 * - 按五维交错穿插，降低连续作答心理暗示
 * - 28 题快速版子集严格对称（EI/SN/TF/JP 各 6 题 3+/3-，AT 4 题 2+/2-）
 */
export const QUESTIONS: Question[] = [
  // ===== 第 1 组（1~5）=====
  {
    id: 1,
    dimension: 'EI',
    direction: 1,
    quick: true,
    facet: '社交能量回血',
    text: '忙碌完一周后，和三五好友热热闹闹聚一顿，往往比一个人闷在房间更能让我恢复元气。',
  },
  {
    id: 2,
    dimension: 'SN',
    direction: -1,
    quick: true,
    facet: '抽象脉络与规律',
    text: '比起记住一连串琐碎的具体事实，我更习惯先抓住事物背后的核心概念和隐含规律。',
  },
  {
    id: 3,
    dimension: 'TF',
    direction: 1,
    quick: true,
    facet: '客观准则优先',
    text: '做重要抉择时，哪怕某个方案会让部分人不快，只要逻辑和数据证明它最合理，我依然会坚持执行。',
  },
  {
    id: 4,
    dimension: 'JP',
    direction: 1,
    quick: true,
    facet: '前置规划感',
    text: '出发旅行或开展新项目前，我习惯把关键节点和备选方案提前列好，心里才会踏实。',
  },
  {
    id: 5,
    dimension: 'AT',
    direction: -1,
    quick: true,
    facet: '事后自我复盘',
    text: '即便一件事情已经顺利结束，我也常常会在夜深人静时反复回想：“刚才是不是有哪个细节还能做得更好？”',
  },

  // ===== 第 2 组（6~10）=====
  {
    id: 6,
    dimension: 'EI',
    direction: -1,
    quick: true,
    facet: '独处心理空间',
    text: '哪怕聚会本身很愉快，连续社交几个小时后，我也会明显感到电量见底，需要一段无人打扰的独处时间。',
  },
  {
    id: 7,
    dimension: 'SN',
    direction: 1,
    quick: true,
    facet: '实证与可落地性',
    text: '听别人讲宏大构想时，我最先关心的是它有没有经过检验的案例，以及第一步到底怎么落地。',
  },
  {
    id: 8,
    dimension: 'TF',
    direction: -1,
    quick: true,
    facet: '共情与情绪承接',
    text: '朋友向我倾诉烦心事时，我的第一反应通常是先站在对方立场安抚情绪，而不是急着帮他分析对错。',
  },
  {
    id: 9,
    dimension: 'JP',
    direction: -1,
    quick: true,
    facet: '留白与临场弹性',
    text: '日程表排得太满反而会让我感到束缚，我更喜欢留出空白，看当时的状态和灵感决定接下来做什么。',
  },
  {
    id: 10,
    dimension: 'AT',
    direction: 1,
    quick: true,
    facet: '情绪抗压底座',
    text: '面对突如其来的变故或棘手难题时，我通常能较快稳住心态，很少长时间陷入焦虑内耗。',
  },

  // ===== 第 3 组（11~15）=====
  {
    id: 11,
    dimension: 'EI',
    direction: 1,
    quick: true,
    facet: '边聊边想的表达',
    text: '遇到卡壳的想法时，把思路大声讲给别人听、在来回碰撞中理顺，往往比独自默想更有效。',
  },
  {
    id: 12,
    dimension: 'SN',
    direction: -1,
    quick: true,
    facet: '未来可能性想象',
    text: '我经常会不由自主地构想未来几年可能发生的转变，并沉迷于探讨“如果世界换成另一种规则会怎样”。',
  },
  {
    id: 13,
    dimension: 'TF',
    direction: 1,
    quick: true,
    facet: '对事不对人',
    text: '在讨论方案时，我更欣赏直截了当地指出漏洞的反馈，哪怕语气不够委婉，也比含糊夸奖更有价值。',
  },
  {
    id: 14,
    dimension: 'JP',
    direction: 1,
    quick: true,
    facet: '尽早收尾闭环',
    text: '手头有未完成的待办事项时，我很难彻底放松下来玩乐，总想先把正事收尾再安心休息。',
  },
  {
    id: 15,
    dimension: 'AT',
    direction: -1,
    quick: true,
    facet: '他人评价敏感度',
    text: '别人一句不经意的否定或冷淡语气，很容易在我心里停留很久，甚至让我开始怀疑自己的判断。',
  },

  // ===== 第 4 组（16~20）=====
  {
    id: 16,
    dimension: 'EI',
    direction: -1,
    quick: true,
    facet: '深度一对一交流',
    text: '比起在热闹的大群聊或大型派对里左右逢源，我更享受和一两个合拍的人进行安静深入的长谈。',
  },
  {
    id: 17,
    dimension: 'SN',
    direction: 1,
    quick: true,
    facet: '当下感官细节',
    text: '走进一个新空间，我会很自然地注意到光线、陈设、材质和气味等具体细节，而不太会飘去想抽象寓意。',
  },
  {
    id: 18,
    dimension: 'TF',
    direction: -1,
    quick: true,
    facet: '价值与意义驱动',
    text: '判断一件事值不值得投入时，“它是否符合我内心的价值观、能否真正帮到人”比纯收益账更打动我。',
  },
  {
    id: 19,
    dimension: 'JP',
    direction: -1,
    quick: true,
    facet: '截止前的爆发节奏',
    text: '比起每天按固定配额匀速推进任务，我常常在灵感涌来或临近截止期时进入极高专注的冲刺状态。',
  },
  {
    id: 20,
    dimension: 'AT',
    direction: 1,
    quick: true,
    facet: '自我接纳与松弛',
    text: '我对目前的自己整体比较笃定，即使偶尔犯了错，也会把它当作普通经验翻篇，不会持续苛责自己。',
  },

  // ===== 第 5 组（21~25）=====
  {
    id: 21,
    dimension: 'EI',
    direction: 1,
    quick: true,
    facet: '主动破冰意愿',
    text: '在陌生场合里，如果气氛略显冷场，我通常不介意先开口找个话题，把大家的对话自然接起来。',
  },
  {
    id: 22,
    dimension: 'SN',
    direction: -1,
    quick: true,
    facet: '隐喻与弦外之音',
    text: '看电影、读书或听人讲话时，我常常更着迷于藏在台词背后的隐喻、伏笔和多重解读空间。',
  },
  {
    id: 23,
    dimension: 'TF',
    direction: 1,
    quick: true,
    facet: '规则一致性',
    text: '当团队出现分歧时，我觉得大家应该先对齐统一客观的标准，而不是为了照顾个别情面破例妥协。',
  },
  {
    id: 24,
    dimension: 'JP',
    direction: 1,
    quick: true,
    facet: '确定性偏好',
    text: '面对悬而未决的安排，我会倾向尽早拍板定下来，而不是一直拖着保留所有选项。',
  },
  {
    id: 25,
    dimension: 'AT',
    direction: -1,
    quick: false,
    facet: '完美主义拉扯',
    text: '哪怕别人觉得我已经做得足够优秀，我内心也常常紧绷着一根弦，总担心哪里还会突然出岔子。',
  },

  // ===== 第 6 组（26~30）=====
  {
    id: 26,
    dimension: 'EI',
    direction: -1,
    quick: true,
    facet: '深思后再开口',
    text: '在会议或群体讨论中，我通常先在脑海里把观点想透彻，很少在还没想清楚时就抢先发言。',
  },
  {
    id: 27,
    dimension: 'SN',
    direction: 1,
    quick: true,
    facet: '熟悉方法的可靠感',
    text: '做关键事务时，我更信任经过反复验证的成熟流程，除非确有必要，否则不太想冒险推翻重来。',
  },
  {
    id: 28,
    dimension: 'TF',
    direction: -1,
    quick: true,
    facet: '人际温度感知',
    text: '即便双方在争论一个技术或业务问题，只要现场火药味变重，我也会下意识想缓和气氛、顾全大家的体面。',
  },
  {
    id: 29,
    dimension: 'JP',
    direction: -1,
    quick: true,
    facet: '计划外惊喜接纳度',
    text: '如果旅途中或周末临时冒出更有趣的邀约，我会很乐意推翻原定安排，跟着新变化走。',
  },
  {
    id: 30,
    dimension: 'AT',
    direction: 1,
    quick: false,
    facet: '低内耗决策',
    text: '一旦做出决定，我很少反复回头纠结“如果当初选另一条路会不会更好”。',
  },

  // ===== 第 7 组（31~35）=====
  {
    id: 31,
    dimension: 'EI',
    direction: 1,
    quick: false,
    facet: '外显情绪与分享欲',
    text: '遇到好玩的新鲜事或开心瞬间时，我很容易第一时间发消息或找身边人分享，情绪藏不太住。',
  },
  {
    id: 32,
    dimension: 'SN',
    direction: -1,
    quick: false,
    facet: '跳脱常规的解法',
    text: '重复做流程完全相同的日常工作会很快让我失去耐心，我总忍不住想试着发明一套更巧的新做法。',
  },
  {
    id: 33,
    dimension: 'TF',
    direction: 1,
    quick: false,
    facet: '抽离情绪看问题',
    text: '当周围人都被某种情绪带节奏时，我往往能自动后退半步，用旁观者视角审视事实究竟如何。',
  },
  {
    id: 34,
    dimension: 'JP',
    direction: 1,
    quick: false,
    facet: '秩序与归位习惯',
    text: '桌面、文件夹或日程一旦保持井然有序，我的大脑才会觉得清爽，能够高效运转。',
  },
  {
    id: 35,
    dimension: 'AT',
    direction: -1,
    quick: false,
    facet: '情绪起伏敏感度',
    text: '我的情绪状态相对容易受环境压力或微小挫折牵动，同一天里可能会经历明显的能量高低起伏。',
  },

  // ===== 第 8 组（36~40）=====
  {
    id: 36,
    dimension: 'EI',
    direction: -1,
    quick: false,
    facet: '隐私边界与慢热',
    text: '只有和相处很久、真正信任的人在一起，我才会卸下防备展示自己古怪或柔软的一面。',
  },
  {
    id: 37,
    dimension: 'SN',
    direction: 1,
    quick: false,
    facet: '一步一步的实用主义',
    text: '学习新技能时，比起先听一大套理论体系，我更喜欢直接跟着清晰的操作步骤动手练一遍。',
  },
  {
    id: 38,
    dimension: 'TF',
    direction: -1,
    quick: false,
    facet: '动机的善意考量',
    text: '评价一个人的过失时，我会很在意他当时的难处与初衷，而不只是冷冰冰地对照后果扣分。',
  },
  {
    id: 39,
    dimension: 'JP',
    direction: -1,
    quick: false,
    facet: '多线并行的探索感',
    text: '我经常同时开着好几个感兴趣的小坑或文档，在不同方向之间切换能让我持续保持新鲜感。',
  },
  {
    id: 40,
    dimension: 'AT',
    direction: 1,
    quick: false,
    facet: '外部噪音屏蔽力',
    text: '即使周围的人对我的选择有不同声音，只要我心里评估过没问题，就很少因此动摇失眠。',
  },

  // ===== 第 9 组（41~45）=====
  {
    id: 41,
    dimension: 'EI',
    direction: 1,
    quick: false,
    facet: '广度社交好奇心',
    text: '认识来自不同行业、背景迥异的新朋友，常常会让我觉得世界变宽了，感到很兴奋。',
  },
  {
    id: 42,
    dimension: 'SN',
    direction: -1,
    quick: false,
    facet: '直觉跳跃洞察',
    text: '我有时会在证据还不算完全充分的时候，就凭借一种强烈的直觉预判某件事接下来的走向。',
  },
  {
    id: 43,
    dimension: 'TF',
    direction: 1,
    quick: false,
    facet: '逻辑漏洞敏感度',
    text: '听别人讲述经历时，即使我同情他的遭遇，脑子里还是会不自觉地挑出叙述里前后矛盾的地方。',
  },
  {
    id: 44,
    dimension: 'JP',
    direction: 1,
    quick: false,
    facet: '守时与契约感',
    text: '我非常看重时间约定和进度承诺，如果有人临时爽约或一再拖延节点，会让我明显感到烦躁。',
  },
  {
    id: 45,
    dimension: 'AT',
    direction: -1,
    quick: false,
    facet: '高标准自我施压',
    text: '驱动我不断进步的动力，很多时候来源于对“落后或不够好”的隐隐危机感。',
  },

  // ===== 第 10 组（46~50）=====
  {
    id: 46,
    dimension: 'EI',
    direction: -1,
    quick: false,
    facet: '文字优于即时通话',
    text: '能用文字消息沟通清楚的事情，我通常更愿意打字，不太喜欢突然响起的语音或视频电话。',
  },
  {
    id: 47,
    dimension: 'SN',
    direction: 1,
    quick: false,
    facet: '眼见为实的判断',
    text: '我更相信自己亲眼所见、亲手验证过的事实，对于缺乏实际支撑的宏大预言通常持保留态度。',
  },
  {
    id: 48,
    dimension: 'TF',
    direction: -1,
    quick: false,
    facet: '委婉表达与体谅',
    text: '哪怕我确信对方犯了错，在提意见前我也会斟酌措辞，尽量避免让对方感到尴尬或受伤。',
  },
  {
    id: 49,
    dimension: 'JP',
    direction: -1,
    quick: false,
    facet: '边走边调的适应力',
    text: '我觉得世界变化太快，与其花大量时间把计划做死，不如先行动起来，遇到问题再灵活调整。',
  },
  {
    id: 50,
    dimension: 'AT',
    direction: 1,
    quick: false,
    facet: '坦然面对不完美',
    text: '在公开场合不小心出了一点小糗或说错一句话时，我很快就能一笑了之，不会耿耿于怀。',
  },

  // ===== 第 11 组（51~55）=====
  {
    id: 51,
    dimension: 'EI',
    direction: 1,
    quick: false,
    facet: '集体行动参与感',
    text: '学习、运动或完成目标时，身边有人一起打卡互动，比自己一个人孤军奋战更有持续动力。',
  },
  {
    id: 52,
    dimension: 'SN',
    direction: -1,
    quick: false,
    facet: '抽象议题兴致',
    text: '我挺享受和人探讨人生意义、人性复杂性、科技未来这类没有标准答案的开放式话题。',
  },
  {
    id: 53,
    dimension: 'TF',
    direction: 1,
    quick: false,
    facet: '效率优先的沟通',
    text: '比起先寒暄拉近关系再切入主题，我更喜欢开门见山，把核心诉求和关键信息直接摆上桌面。',
  },
  {
    id: 54,
    dimension: 'JP',
    direction: 1,
    quick: false,
    facet: '长期目标拆解',
    text: '面对一个大目标，我天然喜欢把它拆分成清晰的阶段里程碑，每划掉一项都很有成就感。',
  },
  {
    id: 55,
    dimension: 'AT',
    direction: -1,
    quick: false,
    facet: '未雨绸缪型忧虑',
    text: '面对即将到来的重要场合，我往往会提前在脑中预演各种可能出错的糟糕场景，以防万一。',
  },

  // ===== 第 12 组（56~60）=====
  {
    id: 56,
    dimension: 'EI',
    direction: -1,
    quick: false,
    facet: '内心剧场丰富度',
    text: '即使一整天不和任何人说话，我也可以在阅读、思考、听歌或自己的小世界里过得非常充实。',
  },
  {
    id: 57,
    dimension: 'SN',
    direction: 1,
    quick: false,
    facet: '日常务实关注',
    text: '比起沉迷于天马行空的幻想，我更在意如何把眼下的衣食住行、工作收入和实际生活经营踏实。',
  },
  {
    id: 58,
    dimension: 'TF',
    direction: -1,
    quick: false,
    facet: '人情与善意联结',
    text: '真正让我长久记住一段经历的，往往不是事情办得多漂亮，而是过程中人与人之间真诚的善意。',
  },
  {
    id: 59,
    dimension: 'JP',
    direction: -1,
    quick: false,
    facet: '开放式信息收集',
    text: '在做选择（比如点餐、挑礼物或定方案）时，我常常想再多看看有没有更好的可能，不太喜欢仓促定案。',
  },
  {
    id: 60,
    dimension: 'AT',
    direction: 1,
    quick: false,
    facet: '稳定自我信任',
    text: '总体而言，我相信自己具备应对未来未知挑战的能力，很少被无来由的自我怀疑困住。',
  },
];

export function getQuestionsByMode(mode: QuizMode): Question[] {
  return mode === 'quick' ? QUESTIONS.filter((q) => q.quick) : QUESTIONS;
}
