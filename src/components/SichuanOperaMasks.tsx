export type OperaMaskId = 'crimson' | 'indigo' | 'bamboo' | 'obsidian';

export interface OperaMaskMeta {
  id: OperaMaskId;
  seal: string;
  label: string;
  sub: string;
  sleeveGradient: string;
  sparkColor: string;
}

export const OPERA_MASKS: OperaMaskMeta[] = [
  {
    id: 'crimson',
    seal: '赤焰',
    label: '赤焰忠勇脸',
    sub: '初亮相 · 蜀红鎏金',
    sleeveGradient: 'linear-gradient(105deg, transparent 0%, rgba(185, 28, 28, 0.94) 24%, rgba(245, 158, 11, 0.95) 52%, rgba(153, 27, 27, 0.96) 76%, transparent 100%)',
    sparkColor: '#F59E0B',
  },
  {
    id: 'indigo',
    seal: '靛青',
    label: '靛青智谋脸',
    sub: '一变 · 青花银霜',
    sleeveGradient: 'linear-gradient(105deg, transparent 0%, rgba(30, 58, 138, 0.95) 24%, rgba(186, 230, 253, 0.92) 52%, rgba(23, 37, 84, 0.96) 76%, transparent 100%)',
    sparkColor: '#38BDF8',
  },
  {
    id: 'bamboo',
    seal: '蜀竹',
    label: '蜀竹灵韵脸',
    sub: '二变 · 青竹玉润',
    sleeveGradient: 'linear-gradient(105deg, transparent 0%, rgba(6, 95, 70, 0.95) 24%, rgba(167, 243, 208, 0.92) 52%, rgba(4, 120, 87, 0.96) 76%, transparent 100%)',
    sparkColor: '#34D399',
  },
  {
    id: 'obsidian',
    seal: '玄金',
    label: '玄金华彩脸',
    sub: '三变 · 褪面见真',
    sleeveGradient: 'linear-gradient(105deg, transparent 0%, rgba(88, 28, 135, 0.95) 24%, rgba(253, 224, 71, 0.96) 52%, rgba(185, 28, 28, 0.95) 76%, transparent 100%)',
    sparkColor: '#FDE047',
  },
];

interface MaskPalette {
  baseTop: string;
  baseMid: string;
  baseBot: string;
  cheekFill: string;
  cheekOpacity: number;
  browPrimary: string;
  browAccent: string;
  eyeSocket: string;
  lipColor: string;
  goldLight: string;
  goldDark: string;
  crownBg: string;
  plumeColor: string;
  gemColor: string;
}

const PALETTES: Record<OperaMaskId, MaskPalette> = {
  crimson: {
    baseTop: '#DC2626',
    baseMid: '#B91C1C',
    baseBot: '#7F1D1D',
    cheekFill: '#FEF3C7',
    cheekOpacity: 0.16,
    browPrimary: '#1A0B0E',
    browAccent: '#FDE047',
    eyeSocket: '#2B090E',
    lipColor: '#FDE68A',
    goldLight: '#FFF6D6',
    goldDark: '#C28A2A',
    crownBg: '#450A0A',
    plumeColor: '#EF4444',
    gemColor: '#FACC15',
  },
  indigo: {
    baseTop: '#1E40AF',
    baseMid: '#1E3A8A',
    baseBot: '#0F172A',
    cheekFill: '#F8FAFC',
    cheekOpacity: 0.88,
    browPrimary: '#0F172A',
    browAccent: '#7DD3FC',
    eyeSocket: '#172554',
    lipColor: '#DC2626',
    goldLight: '#F1F5F9',
    goldDark: '#64748B',
    crownBg: '#0B132B',
    plumeColor: '#38BDF8',
    gemColor: '#E0F2FE',
  },
  bamboo: {
    baseTop: '#047857',
    baseMid: '#065F46',
    baseBot: '#064E3B',
    cheekFill: '#ECFDF5',
    cheekOpacity: 0.86,
    browPrimary: '#052E16',
    browAccent: '#6EE7B7',
    eyeSocket: '#064E3B',
    lipColor: '#E11D48',
    goldLight: '#FEF9C3',
    goldDark: '#B4882E',
    crownBg: '#022C22',
    plumeColor: '#34D399',
    gemColor: '#FDE68A',
  },
  obsidian: {
    baseTop: '#2E1065',
    baseMid: '#181029',
    baseBot: '#090710',
    cheekFill: '#C084FC',
    cheekOpacity: 0.14,
    browPrimary: '#FDE047',
    browAccent: '#F97316',
    eyeSocket: '#3B0764',
    lipColor: '#EF4444',
    goldLight: '#FEF08A',
    goldDark: '#B45309',
    crownBg: '#1C0B2B',
    plumeColor: '#F59E0B',
    gemColor: '#FB7185',
  },
};

interface SichuanOperaMaskProps {
  maskId: OperaMaskId;
  className?: string;
}

/**
 * 原创国潮川剧全脸脸谱（含戏冠绒球、对称彩绘、额心巴蜀印记与立体烤漆质感）
 */
export function SichuanOperaMask({ maskId, className = 'opera-mask-svg' }: SichuanOperaMaskProps) {
  const p = PALETTES[maskId];
  const uid = `om-${maskId}`;

  return (
    <svg
      className={className}
      viewBox="0 0 240 296"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-face`} x1="120" y1="48" x2="120" y2="274" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={p.baseTop} />
          <stop offset="56%" stopColor={p.baseMid} />
          <stop offset="100%" stopColor={p.baseBot} />
        </linearGradient>
        <linearGradient id={`${uid}-gold`} x1="36" y1="24" x2="204" y2="268" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={p.goldLight} />
          <stop offset="48%" stopColor="#E6B95C" />
          <stop offset="100%" stopColor={p.goldDark} />
        </linearGradient>
        <radialGradient id={`${uid}-gloss`} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(96 108) rotate(56) scale(130 98)">
          <stop offset="0%" stopColor="rgba(255,255,255,0.26)" />
          <stop offset="55%" stopColor="rgba(255,255,255,0.03)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.26)" />
        </radialGradient>
      </defs>

      {/* 两侧飘逸戏曲翎羽饰带 */}
      <path
        d="M52 74 C24 54 14 26 26 12 C34 26 44 42 64 56 Z"
        fill={p.plumeColor}
        fillOpacity="0.82"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="1.4"
      />
      <path
        d="M188 74 C216 54 226 26 214 12 C206 26 196 42 176 56 Z"
        fill={p.plumeColor}
        fillOpacity="0.82"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="1.4"
      />

      {/* 顶部川剧鎏金盔冠与双绒球 */}
      <path
        d="M62 66 C74 34 98 20 120 18 C142 20 166 34 178 66 C158 56 140 52 120 52 C100 52 82 56 62 66 Z"
        fill={p.crownBg}
        stroke={`url(#${uid}-gold)`}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* 冠顶祥云回纹弧线 */}
      <path
        d="M84 54 C96 40 108 35 120 34 C132 35 144 40 156 54"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.8"
      />
      {/* 冠顶中心宝珠 */}
      <circle cx="120" cy="30" r="8.5" fill={p.gemColor} stroke={`url(#${uid}-gold)`} strokeWidth="2" />
      <circle cx="118" cy="28" r="2.6" fill="#FFFFFF" fillOpacity="0.85" />
      {/* 戏帽两侧经典川剧绒球 */}
      <circle cx="62" cy="64" r="9.5" fill={p.plumeColor} stroke={`url(#${uid}-gold)`} strokeWidth="1.6" />
      <circle cx="178" cy="64" r="9.5" fill={p.plumeColor} stroke={`url(#${uid}-gold)`} strokeWidth="1.6" />
      <circle cx="59" cy="61" r="2.8" fill="#FFFFFF" fillOpacity="0.55" />
      <circle cx="175" cy="61" r="2.8" fill="#FFFFFF" fillOpacity="0.55" />

      {/* 脸谱主体：饱满古典全脸面廓 */}
      <path
        d="M120 50 C162 50 194 76 196 124 C198 172 182 222 156 250 C142 265 130 272 120 272 C110 272 98 265 84 250 C58 222 42 172 44 124 C46 76 78 50 120 50 Z"
        fill={`url(#${uid}-face)`}
        stroke={`url(#${uid}-gold)`}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />

      {/* 脸颊底色分区（按不同行当脸谱呈现经典构图） */}
      {maskId === 'indigo' && (
        <>
          {/* 经典青花三块瓦白颊构图 */}
          <path
            d="M52 146 C64 138 82 142 96 156 C94 188 86 218 76 232 C58 206 50 176 52 146 Z"
            fill={p.cheekFill}
            fillOpacity={p.cheekOpacity}
          />
          <path
            d="M188 146 C176 138 158 142 144 156 C146 188 154 218 164 232 C182 206 190 176 188 146 Z"
            fill={p.cheekFill}
            fillOpacity={p.cheekOpacity}
          />
          <path
            d="M104 68 C110 58 130 58 136 68 L128 112 L112 112 Z"
            fill="#F8FAFC"
            fillOpacity="0.9"
          />
        </>
      )}

      {maskId === 'bamboo' && (
        <>
          {/* 蜀竹玉面双颊玉白构图 */}
          <path
            d="M54 114 C72 96 98 96 112 112 L106 178 C92 198 76 214 68 222 C52 192 48 152 54 114 Z"
            fill={p.cheekFill}
            fillOpacity={p.cheekOpacity}
          />
          <path
            d="M186 114 C168 96 142 96 128 112 L134 178 C148 198 164 214 172 222 C188 192 192 152 186 114 Z"
            fill={p.cheekFill}
            fillOpacity={p.cheekOpacity}
          />
        </>
      )}

      {(maskId === 'crimson' || maskId === 'obsidian') && (
        <>
          {/* 赤焰 / 玄金对称颊翼高光色块 */}
          <path
            d="M54 156 C68 146 88 152 100 170 C92 194 82 214 74 226 C58 204 52 180 54 156 Z"
            fill={p.cheekFill}
            fillOpacity={p.cheekOpacity}
          />
          <path
            d="M186 156 C172 146 152 152 140 170 C148 194 158 214 166 226 C182 204 188 180 186 156 Z"
            fill={p.cheekFill}
            fillOpacity={p.cheekOpacity}
          />
        </>
      )}

      {/* 额心巴蜀文化图腾（各脸谱专属） */}
      {maskId === 'crimson' && (
        <g>
          {/* 太阳神鸟意象火焰金印 */}
          <circle cx="120" cy="84" r="14" stroke={`url(#${uid}-gold)`} strokeWidth="2.2" fill="rgba(254, 240, 138, 0.14)" />
          <path
            d="M120 62 C126 72 132 76 138 80 C130 84 126 90 120 100 C114 90 110 84 102 80 C108 76 114 72 120 62 Z"
            fill={`url(#${uid}-gold)`}
          />
          <circle cx="120" cy="83" r="4" fill="#991B1B" />
        </g>
      )}

      {maskId === 'indigo' && (
        <g>
          {/* 智谋太极云印 */}
          <circle cx="120" cy="86" r="13.5" fill="#1E3A8A" stroke={`url(#${uid}-gold)`} strokeWidth="2" />
          <path d="M120 72.5 A13.5 13.5 0 0 1 120 99.5 A6.75 6.75 0 0 1 120 86 A6.75 6.75 0 0 0 120 72.5 Z" fill="#F8FAFC" />
          <circle cx="120" cy="79.2" r="2.2" fill="#1E3A8A" />
          <circle cx="120" cy="92.8" r="2.2" fill="#F8FAFC" />
        </g>
      )}

      {maskId === 'bamboo' && (
        <g>
          {/* 巴蜀青竹叶金印 */}
          <path d="M120 64 C126 76 126 90 120 102 C114 90 114 76 120 64 Z" fill={`url(#${uid}-gold)`} />
          <path d="M119 82 C108 76 100 78 96 86 C105 87 113 87 119 82 Z" fill="#A7F3D0" />
          <path d="M121 82 C132 76 140 78 144 86 C135 87 127 87 121 82 Z" fill="#A7F3D0" />
        </g>
      )}

      {maskId === 'obsidian' && (
        <g>
          {/* 玄金凤羽菱晶 */}
          <path d="M120 62 L133 84 L120 104 L107 84 Z" fill={`url(#${uid}-gold)`} />
          <path d="M120 70 L127 84 L120 96 L113 84 Z" fill="#BE123C" />
          <circle cx="120" cy="84" r="3" fill="#FFFBEB" />
          <path d="M96 84 C104 76 110 74 116 74 M144 84 C136 76 130 74 124 74" stroke={`url(#${uid}-gold)`} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      )}

      {/* 飞扬戏曲双眉（上挑烈焰/剑眉造型） */}
      <path
        d="M112 118 C98 104 76 96 54 108 C64 90 88 86 108 102 C112 106 115 112 112 118 Z"
        fill={p.browPrimary}
        stroke={p.browAccent}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M128 118 C142 104 164 96 186 108 C176 90 152 86 132 102 C128 106 125 112 128 118 Z"
        fill={p.browPrimary}
        stroke={p.browAccent}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* 眉梢鎏金勾锋 */}
      <path
        d="M58 100 C74 88 94 88 108 100 M182 100 C166 88 146 88 132 100"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* 丹凤眼窝晕染与传神镂空双眸 */}
      <path
        d="M54 134 C66 118 94 118 110 136 C96 150 68 150 54 134 Z"
        fill={p.eyeSocket}
        stroke={`url(#${uid}-gold)`}
        strokeWidth="1.8"
      />
      <path
        d="M186 134 C174 118 146 118 130 136 C144 150 172 150 186 134 Z"
        fill={p.eyeSocket}
        stroke={`url(#${uid}-gold)`}
        strokeWidth="1.8"
      />
      {/* 眼裂高光眼线与锐利瞳光 */}
      <path
        d="M62 134 C74 125 93 126 104 136 C92 143 74 143 62 134 Z"
        fill="#090710"
      />
      <path
        d="M178 134 C166 125 147 126 136 136 C148 143 166 143 178 134 Z"
        fill="#090710"
      />
      <circle cx="85" cy="134" r="3.4" fill={p.goldLight} fillOpacity="0.92" />
      <circle cx="155" cy="134" r="3.4" fill={p.goldLight} fillOpacity="0.92" />
      {/* 飞扬眼尾戏妆挑锋 */}
      <path
        d="M54 134 C48 128 45 120 48 114 M186 134 C192 128 195 120 192 114"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* 立体中轴鼻梁彩绘 */}
      <path
        d="M120 116 L126 168 C126 176 114 176 114 168 Z"
        fill={`url(#${uid}-gold)`}
        fillOpacity="0.88"
      />
      <path
        d="M107 170 C112 178 128 178 133 170"
        stroke={p.browPrimary}
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* 双颊对称祥云卷纹 */}
      <path
        d="M66 168 C78 164 88 174 84 186 C80 196 68 194 68 184 C68 178 74 176 78 180"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M174 168 C162 164 152 174 156 186 C160 196 172 194 172 184 C172 178 166 176 162 180"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {/* 下颊法式/川剧经典回钩纹 */}
      <path
        d="M68 206 C80 218 92 224 102 224 M172 206 C160 218 148 224 138 224"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="1.6"
        strokeOpacity="0.72"
        strokeLinecap="round"
      />

      {/* 口唇与戏曲胡须/唇纹 */}
      <path
        d="M94 202 C104 194 114 196 120 202 C126 196 136 194 146 202 C136 214 104 214 94 202 Z"
        fill={p.lipColor}
        stroke={p.browPrimary}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M96 202 C108 205 132 205 144 202"
        stroke="#1C090C"
        strokeWidth="1.4"
        strokeOpacity="0.6"
      />
      {/* 下颌云雷托纹 */}
      <path
        d="M100 236 C108 248 132 248 140 236 C132 256 108 256 100 236 Z"
        fill={`url(#${uid}-gold)`}
        fillOpacity="0.82"
      />
      <path
        d="M112 254 L120 264 L128 254"
        stroke={`url(#${uid}-gold)`}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* 内嵌鎏金细边 + 整体烤漆立体光泽覆盖 */}
      <path
        d="M120 56 C158 56 187 80 189 124 C191 169 176 217 152 244 C139 258 129 265 120 265 C111 265 101 258 88 244 C64 217 49 169 51 124 C53 80 82 56 120 56 Z"
        stroke={`url(#${uid}-gold)`}
        strokeOpacity="0.34"
        strokeWidth="1.1"
      />
      <path
        d="M120 50 C162 50 194 76 196 124 C198 172 182 222 156 250 C142 265 130 272 120 272 C110 272 98 265 84 250 C58 222 42 172 44 124 C46 76 78 50 120 50 Z"
        fill={`url(#${uid}-gloss)`}
      />
    </svg>
  );
}

/**
 * 精致国潮川剧红金折扇（作为互动装饰，烘托“拂袖挥扇”四川戏韵）
 */
export function OperaFanSvg({ className = 'opera-fan-svg' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 84" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="fanRed" x1="18" y1="10" x2="106" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#DC2626" />
          <stop offset="55%" stopColor="#991B1B" />
          <stop offset="100%" stopColor="#450A0A" />
        </linearGradient>
        <linearGradient id="fanGold" x1="14" y1="8" x2="108" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF7D6" />
          <stop offset="50%" stopColor="#EAB308" />
          <stop offset="100%" stopColor="#A16207" />
        </linearGradient>
      </defs>
      {/* 扇面 */}
      <path
        d="M60 72 L12 34 C26 14 44 8 60 8 C76 8 94 14 108 34 Z"
        fill="url(#fanRed)"
        stroke="url(#fanGold)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* 扇面内金弧 */}
      <path
        d="M28 46 C38 33 49 28 60 28 C71 28 82 33 92 46"
        stroke="url(#fanGold)"
        strokeWidth="1.2"
        strokeOpacity="0.6"
      />
      {/* 放射竹骨 */}
      <path
        d="M60 72 L24 22 M60 72 L40 12 M60 72 L60 8 M60 72 L80 12 M60 72 L96 22"
        stroke="url(#fanGold)"
        strokeWidth="1.3"
        strokeOpacity="0.82"
      />
      {/* 扇钉 */}
      <circle cx="60" cy="72" r="4.5" fill="url(#fanGold)" />
      <circle cx="60" cy="72" r="1.8" fill="#450A0A" />
    </svg>
  );
}
