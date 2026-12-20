import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'portraits');
const RAW_DIR = path.join(ROOT, 'raw-portraits');
const USE_RAW_OVERRIDE = process.argv.includes('--use-raw');

const PALETTES = {
  NT: {
    bgTop: '#161030',
    bgMid: '#2D1F5E',
    bgBot: '#5B34A8',
    glow: '#DDD6FE',
    accent: '#A78BFA',
    rim: '#F5F3FF',
    spark: '#FEF08A',
    line: '#24183D',
  },
  NF: {
    bgTop: '#082620',
    bgMid: '#125444',
    bgBot: '#1E8C6E',
    glow: '#A7F3D0',
    accent: '#34D399',
    rim: '#ECFDF5',
    spark: '#FEF08A',
    line: '#13362E',
  },
  SJ: {
    bgTop: '#091F38',
    bgMid: '#144978',
    bgBot: '#2182C4',
    glow: '#BAE6FD',
    accent: '#38BDF8',
    rim: '#F0F9FF',
    spark: '#FEF3C7',
    line: '#132D4A',
  },
  SP: {
    bgTop: '#2E150A',
    bgMid: '#7D3B18',
    bgBot: '#D97B29',
    glow: '#FDE68A',
    accent: '#FBBF24',
    rim: '#FFFBEB',
    spark: '#FFFFFF',
    line: '#3D1E10',
  },
};

/**
 * 16 套截然不同的二次元动漫角色设定（8男8女，4种骨相，8种眼型，7种嘴型，4种肤色，16种发色发型）
 */
const ANIME_ROSTER = {
  // ===== 分析家 NT =====
  intj: {
    group: 'NT',
    bodyType: 'tallMale',
    faceType: 'sharpMale',
    tilt: -1.5,
    skin: ['#FAF0EB', '#EED4C7', '#D6B1A0'],
    blush: 0.05,
    hair: ['#141321', '#262340', '#8174D4'],
    hairStyle: 'coolSideMale',
    eyeType: 'coldNarrow',
    eye: ['#8B5CF6', '#2E1065', '#EDE9FE'],
    gazeX: 0,
    brows: 'stern',
    mouth: 'coolFlat',
    outfit: 'turtleneckCoat',
    outfitColors: ['#181529', '#3B2F6B', '#DDD6FE'],
    accessory: 'prismPin',
    motif: 'crystalGrid',
  },
  intp: {
    group: 'NT',
    bodyType: 'slimMale',
    faceType: 'softMale',
    tilt: 2.5,
    skin: ['#FFF4EE', '#F5DBCC', '#DFB9A5'],
    blush: 0.12,
    hair: ['#39466E', '#5E72AB', '#BAC8FA'],
    hairStyle: 'fluffyMessy',
    eyeType: 'sleepyHalf',
    eye: ['#6366F1', '#1E1B4B', '#E0E7FF'],
    gazeX: -2,
    brows: 'relaxed',
    mouth: 'smallCalm',
    outfit: 'academySweater',
    outfitColors: ['#312E59', '#6461A8', '#FFFFFF'],
    accessory: 'roundGlasses',
    motif: 'orbitPrism',
  },
  entj: {
    group: 'NT',
    bodyType: 'queenFemale',
    faceType: 'queenFemale',
    tilt: -2,
    skin: ['#FFF1EA', '#F4D5C6', '#DBB09E'],
    blush: 0.12,
    hair: ['#4A153B', '#87246B', '#F0ABFC'],
    hairStyle: 'himeLong',
    eyeType: 'catFierce',
    eye: ['#C026D3', '#4A044E', '#FAE8FF'],
    gazeX: 1.5,
    brows: 'fierceArch',
    mouth: 'redConfident',
    outfit: 'capeUniform',
    outfitColors: ['#211333', '#7E22CE', '#FDE68A'],
    accessory: 'crownClip',
    motif: 'royalBeams',
  },
  entp: {
    group: 'NT',
    bodyType: 'slimMale',
    faceType: 'sharpMale',
    tilt: 3.5,
    skin: ['#FFF2E9', '#F2D3C0', '#D9AE98'],
    blush: 0.08,
    hair: ['#6B668A', '#A59ECC', '#F5F3FF'],
    hairStyle: 'spikyRebel',
    eyeType: 'winkRight',
    eye: ['#4F46E5', '#1E1B4B', '#67E8F9'],
    gazeX: 0,
    brows: 'cocky',
    mouth: 'fangSmirk',
    outfit: 'streetBlazer',
    outfitColors: ['#241C45', '#7C3AED', '#E0E7FF'],
    accessory: 'lightningEar',
    motif: 'cyberSparks',
  },

  // ===== 外交家 NF =====
  infj: {
    group: 'NF',
    bodyType: 'queenFemale',
    faceType: 'queenFemale',
    tilt: -2,
    skin: ['#FFF6F1', '#F7E0D5', '#E0BDAD'],
    blush: 0.16,
    hair: ['#13302B', '#245E54', '#6EE7B7'],
    hairStyle: 'silkyLong',
    eyeType: 'sereneAlmond',
    eye: ['#10B981', '#064E3B', '#D1FAE5'],
    gazeX: 0,
    brows: 'gentle',
    mouth: 'sereneSmile',
    outfit: 'cloakDress',
    outfitColors: ['#0E3B31', '#217862', '#FEFCE8'],
    accessory: 'moonEarring',
    motif: 'starLantern',
  },
  infp: {
    group: 'NF',
    bodyType: 'cuteFemale',
    faceType: 'cuteFemale',
    tilt: 3,
    skin: ['#FFF7F2', '#FAE2D7', '#E6C2B2'],
    blush: 0.28,
    hair: ['#946268', '#CC8E96', '#FFE4E6'],
    hairStyle: 'wavyLong',
    eyeType: 'starryRound',
    eye: ['#10B981', '#065F46', '#FEF08A'],
    gazeX: 0,
    brows: 'softDroop',
    mouth: 'catSmile',
    outfit: 'cozyScarf',
    outfitColors: ['#225447', '#D6F5E8', '#FFFDF8'],
    accessory: 'flowerClip',
    motif: 'butterflies',
  },
  enfj: {
    group: 'NF',
    bodyType: 'tallMale',
    faceType: 'softMale',
    tilt: -1.5,
    skin: ['#FFF1E6', '#F2D2BC', '#D9AE93'],
    blush: 0.12,
    hair: ['#593822', '#99633D', '#FCD34D'],
    hairStyle: 'gentleCurtainMale',
    eyeType: 'warmSmileEye',
    eye: ['#0D9488', '#134E4A', '#FEF08A'],
    gazeX: 0,
    brows: 'warm',
    mouth: 'brightSmile',
    outfit: 'academyBlazer',
    outfitColors: ['#0F4A3B', '#10B981', '#FEF9C3'],
    accessory: 'prismPin',
    motif: 'sunHalo',
  },
  enfp: {
    group: 'NF',
    bodyType: 'cuteFemale',
    faceType: 'cuteFemale',
    tilt: -3.5,
    skin: ['#FFF4EC', '#F7D9C8', '#E2B7A1'],
    blush: 0.3,
    hair: ['#B84B27', '#F2794B', '#FDE68A'],
    hairStyle: 'doubleBunsAhoge',
    eyeType: 'starryRound',
    eye: ['#059669', '#064E3B', '#FEF08A'],
    gazeX: 1,
    brows: 'lively',
    mouth: 'happyOpen',
    outfit: 'hoodieJacket',
    outfitColors: ['#145E4C', '#34D399', '#FFFBEB'],
    accessory: 'starClip',
    motif: 'paperPlane',
  },

  // ===== 守护者 SJ =====
  istj: {
    group: 'SJ',
    bodyType: 'tallMale',
    faceType: 'sharpMale',
    tilt: 0,
    skin: ['#FAF0E8', '#ECD0BD', '#D1AC96'],
    blush: 0.04,
    hair: ['#122238', '#25426B', '#7DD3FC'],
    hairStyle: 'neatExecutiveMale',
    eyeType: 'hawkSharp',
    eye: ['#0284C7', '#0C4A6E', '#E0F2FE'],
    gazeX: 0,
    brows: 'stern',
    mouth: 'coolFlat',
    outfit: 'tieUniform',
    outfitColors: ['#10294A', '#2563EB', '#FFFFFF'],
    accessory: 'halfGlasses',
    motif: 'clockwork',
  },
  isfj: {
    group: 'SJ',
    bodyType: 'cuteFemale',
    faceType: 'cuteFemale',
    tilt: 2,
    skin: ['#FFF5EE', '#F8DFD1', '#E3BDA9'],
    blush: 0.24,
    hair: ['#7A5C48', '#B38C72', '#F5E6DC'],
    hairStyle: 'twinBraids',
    eyeType: 'sereneAlmond',
    eye: ['#0369A1', '#082F49', '#BAE6FD'],
    gazeX: 0,
    brows: 'softDroop',
    mouth: 'sereneSmile',
    outfit: 'pastelCardigan',
    outfitColors: ['#F6F0E8', '#8CC9F2', '#FFFFFF'],
    accessory: 'leafBrooch',
    motif: 'haloArcs',
  },
  estj: {
    group: 'SJ',
    bodyType: 'queenFemale',
    faceType: 'queenFemale',
    tilt: -1.5,
    skin: ['#FFF1E8', '#F2D2BE', '#D9AD94'],
    blush: 0.1,
    hair: ['#162642', '#2E4C80', '#93C5FD'],
    hairStyle: 'highPonytail',
    eyeType: 'catFierce',
    eye: ['#2563EB', '#172554', '#DBEAFE'],
    gazeX: 0,
    brows: 'fierceArch',
    mouth: 'redConfident',
    outfit: 'capeUniform',
    outfitColors: ['#0F2647', '#1D4ED8', '#FDE68A'],
    accessory: 'prismPin',
    motif: 'compassStar',
  },
  esfj: {
    group: 'SJ',
    bodyType: 'cuteFemale',
    faceType: 'cuteFemale',
    tilt: 2.5,
    skin: ['#FFF4EC', '#F7D9C9', '#E2B7A3'],
    blush: 0.26,
    hair: ['#633D2E', '#9E6650', '#F2C6B1'],
    hairStyle: 'sidePonytail',
    eyeType: 'warmSmileEye',
    eye: ['#0EA5E9', '#0C4A6E', '#E0F2FE'],
    gazeX: 0,
    brows: 'warm',
    mouth: 'happyOpen',
    outfit: 'sailorRibbon',
    outfitColors: ['#3B82C4', '#1E40AF', '#FFFFFF'],
    accessory: 'ribbonBow',
    motif: 'ribbonGlow',
  },

  // ===== 探险家 SP =====
  istp: {
    group: 'SP',
    bodyType: 'tallMale',
    faceType: 'sharpMale',
    tilt: -2.5,
    skin: ['#F2D4BF', '#DFB397', '#C28D70'],
    blush: 0.04,
    hair: ['#241C18', '#4A3A32', '#B89B8B'],
    hairStyle: 'wolfCutMale',
    eyeType: 'coldNarrow',
    eye: ['#D97706', '#451A03', '#FEF3C7'],
    gazeX: -2,
    brows: 'stern',
    mouth: 'coolFlat',
    outfit: 'techJacket',
    outfitColors: ['#1F1C1B', '#D97706', '#3D3532'],
    accessory: 'gogglesBandage',
    motif: 'gearLines',
  },
  isfp: {
    group: 'SP',
    bodyType: 'cuteFemale',
    faceType: 'queenFemale',
    tilt: 3,
    skin: ['#FFF6F0', '#F8DFD1', '#E3BDA9'],
    blush: 0.2,
    hair: ['#B38B4D', '#E3BD78', '#FEF9C3'],
    hairStyle: 'silkyLong',
    eyeType: 'sleepyHalf',
    eye: ['#EA580C', '#7C2D12', '#FDE68A'],
    gazeX: 2.5,
    brows: 'gentle',
    mouth: 'catSmile',
    outfit: 'artistScarf',
    outfitColors: ['#FCF4EA', '#EA580C', '#9A3412'],
    accessory: 'beret',
    motif: 'colorSplash',
  },
  estp: {
    group: 'SP',
    bodyType: 'tallMale',
    faceType: 'sharpMale',
    tilt: -3,
    skin: ['#F0CEB6', '#DCA88A', '#BF8365'],
    blush: 0.06,
    hair: ['#7A3B12', '#C96A22', '#FDE68A'],
    hairStyle: 'spikyRebel',
    eyeType: 'hawkSharp',
    eye: ['#F59E0B', '#78350F', '#FEF9C3'],
    gazeX: 1.5,
    brows: 'cocky',
    mouth: 'fangSmirk',
    outfit: 'racerJacket',
    outfitColors: ['#9A3412', '#1F1B19', '#FBBF24'],
    accessory: 'collarShades',
    motif: 'speedBurst',
  },
  esfp: {
    group: 'SP',
    bodyType: 'queenFemale',
    faceType: 'cuteFemale',
    tilt: 3.5,
    skin: ['#FFF3EB', '#F6D7C5', '#E0B29D'],
    blush: 0.28,
    hair: ['#CC4B66', '#F4728C', '#FFE4E6'],
    hairStyle: 'twinTailsWave',
    eyeType: 'winkLeft',
    eye: ['#F59E0B', '#7C2D12', '#FEF08A'],
    gazeX: 0,
    brows: 'lively',
    mouth: 'happyOpen',
    outfit: 'idolDress',
    outfitColors: ['#9A3412', '#F59E0B', '#FFFBEB'],
    accessory: 'starEarrings',
    motif: 'stageSparkle',
  },
};

function renderMotif(motif, p) {
  const dust = `
    <circle cx="102" cy="144" r="3" fill="#FFFFFF" opacity="0.7" />
    <circle cx="536" cy="184" r="3.8" fill="${p.spark}" opacity="0.78" />
    <circle cx="88" cy="404" r="2.8" fill="${p.glow}" opacity="0.62" />
    <circle cx="548" cy="434" r="3" fill="#FFFFFF" opacity="0.58" />
  `;
  switch (motif) {
    case 'crystalGrid':
      return `${dust}
        <g opacity="0.38" stroke="${p.glow}" fill="none">
          <polygon points="320,82 512,192 512,412 320,522 128,412 128,192" stroke-width="1.5" />
          <polygon points="320,132 468,216 468,386 320,470 172,386 172,216" stroke-width="0.9" stroke-dasharray="6 6" />
          <polygon points="102,212 118,238 102,264 86,238" fill="${p.accent}" fill-opacity="0.45" />
        </g>`;
    case 'orbitPrism':
      return `${dust}
        <g opacity="0.42" stroke="${p.glow}" fill="none">
          <ellipse cx="320" cy="300" rx="244" ry="92" transform="rotate(-24 320 300)" stroke-width="1.4" />
          <ellipse cx="320" cy="300" rx="244" ry="92" transform="rotate(24 320 300)" stroke-width="1.1" stroke-dasharray="6 7" />
          <circle cx="528" cy="212" r="6" fill="#FFFFFF" stroke="none" />
        </g>`;
    case 'royalBeams':
      return `${dust}
        <g opacity="0.34">
          <polygon points="320,280 20,0 160,0" fill="url(#beamGrad)" />
          <polygon points="320,280 480,0 620,0" fill="url(#beamGrad)" />
          <circle cx="320" cy="304" r="198" fill="none" stroke="${p.spark}" stroke-width="1.5" />
        </g>`;
    case 'cyberSparks':
      return `${dust}
        <g opacity="0.68" fill="${p.spark}">
          <path d="M112 196 L122 224 L150 234 L122 244 L112 272 L102 244 L74 234 L102 224 Z" />
          <path d="M524 166 L532 188 L554 196 L532 204 L524 226 L516 204 L494 196 L516 188 Z" fill="#FFFFFF" />
        </g>`;
    case 'starLantern':
      return `${dust}
        <g opacity="0.55">
          <circle cx="320" cy="296" r="200" fill="none" stroke="${p.spark}" stroke-width="1.2" opacity="0.55" />
          <path d="M514 134 A30 30 0 1 1 482 178 A24 24 0 1 0 514 134 Z" fill="${p.spark}" />
          <circle cx="118" cy="252" r="22" fill="${p.spark}" opacity="0.22" />
          <circle cx="118" cy="252" r="5" fill="#FFFFFF" />
        </g>`;
    case 'butterflies':
      return `${dust}
        <g opacity="0.62">
          <g transform="translate(114 202) rotate(-18)">
            <path d="M0 0 C-24 -26 -44 -6 -18 11 C-32 24 -14 36 0 15 C14 36 32 24 18 11 C44 -6 24 -26 0 0 Z" fill="${p.spark}" />
          </g>
          <g transform="translate(522 236) rotate(22) scale(0.8)">
            <path d="M0 0 C-24 -26 -44 -6 -18 11 C-32 24 -14 36 0 15 C14 36 32 24 18 11 C44 -6 24 -26 0 0 Z" fill="${p.rim}" />
          </g>
        </g>`;
    case 'sunHalo':
      return `${dust}
        <g opacity="0.44" stroke="${p.spark}" stroke-linecap="round">
          <circle cx="320" cy="304" r="186" fill="none" stroke-width="1.5" />
          ${Array.from({ length: 16 }, (_, i) => {
            const a = (i * Math.PI) / 8;
            return `<line x1="${(320 + Math.cos(a) * 194).toFixed(1)}" y1="${(304 + Math.sin(a) * 194).toFixed(1)}" x2="${(320 + Math.cos(a) * (i % 2 === 0 ? 244 : 216)).toFixed(1)}" y2="${(304 + Math.sin(a) * (i % 2 === 0 ? 244 : 216)).toFixed(1)}" stroke-width="1.4" />`;
          }).join('')}
        </g>`;
    case 'paperPlane':
      return `${dust}
        <g opacity="0.6">
          <path d="M72 362 Q178 268 238 206 T516 144" fill="none" stroke="${p.spark}" stroke-width="2" stroke-dasharray="7 8" />
          <polygon points="516,144 466,158 492,168 486,192" fill="#FFFFFF" />
        </g>`;
    case 'clockwork':
      return `${dust}
        <g opacity="0.4" stroke="${p.glow}" fill="none">
          <circle cx="320" cy="304" r="204" stroke-width="1.5" />
          <circle cx="320" cy="304" r="188" stroke-width="0.8" />
          ${Array.from({ length: 24 }, (_, i) => {
            const a = (i * Math.PI) / 12;
            const r1 = i % 2 === 0 ? 188 : 195;
            return `<line x1="${(320 + Math.cos(a) * r1).toFixed(1)}" y1="${(304 + Math.sin(a) * r1).toFixed(1)}" x2="${(320 + Math.cos(a) * 204).toFixed(1)}" y2="${(304 + Math.sin(a) * 204).toFixed(1)}" stroke-width="${i % 2 === 0 ? 1.7 : 0.9}" />`;
          }).join('')}
        </g>`;
    case 'haloArcs':
      return `${dust}
        <g opacity="0.44" stroke="${p.rim}" fill="none">
          <circle cx="320" cy="302" r="192" stroke-width="1.5" />
          <circle cx="320" cy="302" r="224" stroke-width="0.9" stroke-dasharray="6 8" opacity="0.7" />
        </g>`;
    case 'compassStar':
      return `${dust}
        <g opacity="0.42" stroke="${p.glow}" fill="none">
          <circle cx="320" cy="304" r="198" stroke-width="1.4" />
          <line x1="320" y1="80" x2="320" y2="528" stroke-width="0.9" />
          <line x1="92" y1="304" x2="548" y2="304" stroke-width="0.9" />
          <polygon points="320,86 332,140 320,126 308,140" fill="${p.spark}" stroke="none" />
        </g>`;
    case 'ribbonGlow':
      return `${dust}
        <g opacity="0.48" fill="none" stroke="${p.rim}">
          <path d="M24 384 C156 276 238 424 364 298 C466 196 546 278 628 184" stroke-width="2" />
          <path d="M18 424 C148 318 248 456 384 328 C486 236 556 308 628 224" stroke-width="1.1" opacity="0.6" />
        </g>`;
    case 'gearLines':
      return `${dust}
        <g opacity="0.4" stroke="${p.glow}" fill="none">
          <rect x="48" y="48" width="544" height="704" stroke-width="1" opacity="0.45" />
          <circle cx="524" cy="148" r="62" stroke-width="1.2" />
          <circle cx="112" cy="390" r="46" stroke-width="1" opacity="0.6" />
        </g>`;
    case 'colorSplash':
      return `${dust}
        <g opacity="0.54" fill="none">
          <path d="M46 416 C164 248 264 142 414 162 C510 176 568 226 608 286" stroke="${p.glow}" stroke-width="18" stroke-linecap="round" opacity="0.26" />
          <path d="M44 438 C174 284 284 176 426 198 C512 212 564 258 598 318" stroke="#FB7185" stroke-width="7" stroke-linecap="round" opacity="0.4" />
        </g>`;
    case 'speedBurst':
      return `${dust}
        <g opacity="0.54" stroke="${p.glow}" stroke-linecap="round">
          <line x1="40" y1="364" x2="220" y2="228" stroke-width="2.6" />
          <line x1="426" y1="262" x2="606" y2="128" stroke-width="2.6" />
        </g>`;
    case 'stageSparkle':
    default:
      return `${dust}
        <g opacity="0.58">
          <circle cx="118" cy="186" r="38" fill="${p.glow}" opacity="0.28" />
          <circle cx="524" cy="176" r="46" fill="#FDE68A" opacity="0.22" />
          <path d="M506 244 L514 268 L538 276 L514 284 L506 308 L498 284 L474 276 L498 268 Z" fill="#FFFFFF" />
        </g>`;
  }
}

/** 4 套截然不同的脸型骨相 */
function getFacePath(faceType) {
  switch (faceType) {
    case 'sharpMale':
      return 'M234 266 C234 198 268 172 320 172 C372 172 406 198 406 266 C406 322 396 368 364 404 L334 428 C326 434 314 434 306 428 L276 404 C244 368 234 322 234 266 Z';
    case 'softMale':
      return 'M236 270 C236 202 270 176 320 176 C370 176 404 202 404 270 C404 326 388 374 356 406 C338 422 330 428 320 428 C310 428 302 422 284 406 C252 374 236 326 236 270 Z';
    case 'queenFemale':
      return 'M240 274 C240 206 272 178 320 178 C368 178 400 206 400 274 C400 328 384 378 348 410 C332 424 326 428 320 428 C314 428 308 424 292 410 C256 378 240 328 240 274 Z';
    case 'cuteFemale':
    default:
      return 'M230 286 C230 214 266 184 320 184 C374 184 410 214 410 286 C410 342 390 384 352 408 C334 418 328 420 320 420 C312 420 306 418 288 408 C250 384 230 342 230 286 Z';
  }
}

/** 12 种截然不同的二次元后发剪影（双丸子、双麻花、高马尾、双马尾、狼尾、短发、长直、大波浪等） */
function renderBackHair(style, hc) {
  switch (style) {
    case 'silkyLong':
      return `<path d="M188 228 C166 340 156 472 178 608 C206 592 222 574 236 608 C294 614 346 614 404 608 C418 574 434 592 462 608 C484 472 474 340 452 228 C436 130 388 96 320 96 C252 96 204 130 188 228 Z" fill="url(#hairGrad)" />`;
    case 'wavyLong':
      return `<path d="M184 236 C154 316 178 394 148 480 C134 534 162 586 198 614 L442 614 C478 586 506 534 492 480 C462 394 486 316 456 236 C440 128 388 94 320 94 C252 94 200 128 184 236 Z" fill="url(#hairGrad)" />`;
    case 'himeLong':
      return `<path d="M192 230 C176 328 176 446 196 570 L444 570 C464 446 464 328 448 230 C436 132 388 98 320 98 C252 98 204 132 192 230 Z" fill="url(#hairGrad)" />`;
    case 'doubleBunsAhoge':
      return `
        <!-- 元气双丸子发髻 + 俏皮呆毛 -->
        <circle cx="192" cy="154" r="46" fill="url(#hairGrad)" />
        <circle cx="448" cy="154" r="46" fill="url(#hairGrad)" />
        <path d="M168 134 Q192 118 214 136" fill="none" stroke="${hc[2]}" stroke-width="4" stroke-opacity="0.55" stroke-linecap="round" />
        <path d="M426 134 Q448 118 470 136" fill="none" stroke="${hc[2]}" stroke-width="4" stroke-opacity="0.55" stroke-linecap="round" />
        <path d="M316 102 C326 60 362 52 378 78 C354 74 336 90 330 108 Z" fill="${hc[1]}" />
        <path d="M198 242 C182 318 192 386 220 444 C252 460 388 460 420 444 C448 386 458 318 442 242 C430 136 386 100 320 100 C254 100 210 136 198 242 Z" fill="url(#hairGrad)" />`;
    case 'twinTailsWave':
      return `
        <!-- 璀璨偶像长双马尾 -->
        <path d="M214 186 C132 204 94 294 114 434 C122 504 148 564 188 602 C170 518 170 424 196 332 Z" fill="url(#hairGrad)" />
        <path d="M426 186 C508 204 546 294 526 434 C518 504 492 564 452 602 C470 518 470 424 444 332 Z" fill="url(#hairGrad)" />
        <circle cx="204" cy="202" r="14" fill="#FEF08A" />
        <circle cx="436" cy="202" r="14" fill="#FEF08A" />
        <path d="M202 240 C196 144 248 102 320 102 C392 102 444 144 438 240 C432 316 416 372 396 404 L244 404 C224 372 208 316 202 240 Z" fill="url(#hairGrad)" />`;
    case 'twinBraids':
      return `
        <!-- 治愈系低双麻花辫 -->
        <g fill="url(#hairGrad)">
          <ellipse cx="212" cy="436" rx="22" ry="26" transform="rotate(-10 212 436)" />
          <ellipse cx="216" cy="480" rx="20" ry="24" transform="rotate(8 216 480)" />
          <ellipse cx="212" cy="522" rx="18" ry="22" transform="rotate(-8 212 522)" />
          <path d="M212 540 C200 568 204 596 220 612 C228 590 228 566 220 540 Z" />
          <ellipse cx="428" cy="436" rx="22" ry="26" transform="rotate(10 428 436)" />
          <ellipse cx="424" cy="480" rx="20" ry="24" transform="rotate(-8 424 480)" />
          <ellipse cx="428" cy="522" rx="18" ry="22" transform="rotate(8 428 522)" />
          <path d="M428 540 C440 568 436 596 420 612 C412 590 412 566 420 540 Z" />
        </g>
        <rect x="200" y="534" width="26" height="8" rx="4" fill="#8CC9F2" />
        <rect x="414" y="534" width="26" height="8" rx="4" fill="#8CC9F2" />
        <path d="M198 240 C190 142 248 102 320 102 C392 102 450 142 442 240 C436 334 420 392 396 428 L244 428 C220 392 204 334 198 240 Z" fill="url(#hairGrad)" />`;
    case 'highPonytail':
      return `
        <!-- 飒爽高马尾 -->
        <path d="M320 98 C386 64 468 118 492 244 C506 326 490 420 452 486 C458 396 456 306 426 228 C406 172 368 134 320 120 Z" fill="url(#hairGrad)" />
        <ellipse cx="324" cy="108" rx="26" ry="11" fill="#FDE68A" />
        <path d="M206 242 C200 146 250 106 320 106 C390 106 440 146 434 242 C428 312 414 362 394 392 L246 392 C226 362 212 312 206 242 Z" fill="url(#hairGrad)" />`;
    case 'sidePonytail':
      return `
        <path d="M394 188 C472 204 508 286 494 408 C484 484 456 544 416 584 C432 504 434 414 414 334 Z" fill="${hc[0]}" />
        <path d="M202 238 C194 144 248 102 320 102 C392 102 446 144 438 238 C432 322 416 378 394 416 L246 416 C224 378 208 322 202 238 Z" fill="url(#hairGrad)" />`;
    case 'wolfCutMale':
      return `
        <path d="M202 242 C194 146 248 102 320 102 C392 102 446 146 438 242 C448 314 454 372 436 434 C418 416 408 424 396 446 L244 446 C232 424 222 416 204 434 C186 372 192 314 202 242 Z" fill="url(#hairGrad)" />`;
    case 'spikyRebel':
      return `
        <path d="M196 244 C184 156 232 102 320 96 C408 90 462 152 444 244 L470 218 L442 292 L456 336 L418 362 L222 362 L184 336 L198 292 L170 218 Z" fill="url(#hairGrad)" />`;
    default:
      return `<path d="M206 246 C200 148 250 104 320 104 C390 104 440 148 434 246 C438 298 430 340 416 368 L224 368 C210 340 202 298 206 246 Z" fill="url(#hairGrad)" />`;
  }
}

/** 多种完全不同的刘海与光泽层次 */
function renderFrontHair(style, hc) {
  const silkyShine = `
    <g fill="${hc[2]}" opacity="0.52">
      <path d="M244 182 Q266 166 288 172 Q270 179 246 190 Z" />
      <path d="M298 170 Q318 164 336 170 Q320 176 300 178 Z" />
      <path d="M346 172 Q368 166 394 182 Q370 178 348 180 Z" />
    </g>
  `;

  const crown = `<path d="M198 286 C194 190 238 102 320 100 C402 102 446 190 442 286 C430 234 402 206 362 198 C332 194 308 194 278 198 C238 206 210 234 198 286 Z" fill="url(#hairGrad)" />`;

  if (style === 'neatExecutiveMale') {
    // 露出部分额头的经典精英偏分短发
    return `<g>
      <path d="M204 282 C202 184 246 106 324 102 C402 98 442 180 436 282 C424 226 398 192 356 184 C312 178 262 198 232 246 Z" fill="url(#hairGrad)" />
      <path d="M266 176 C244 204 228 238 220 278 C242 252 264 224 286 188 Z" fill="url(#hairGrad)" />
      <path d="M362 178 C382 208 398 238 416 276 C410 236 396 202 378 178 Z" fill="url(#hairGrad)" />
      ${silkyShine}
    </g>`;
  }
  if (style === 'coolSideMale') {
    // 遮住一侧额头的冷酷不对称斜刘海
    return `<g>
      ${crown}
      <path d="M222 222 C210 274 214 330 234 364 C224 322 226 276 236 238 Z" fill="url(#hairGrad)" />
      <path d="M418 222 C430 274 426 330 406 364 C416 322 414 276 404 238 Z" fill="url(#hairGrad)" />
      <path d="M354 174 C316 206 276 248 242 302 C276 274 316 242 368 192 Z" fill="url(#hairGrad)" />
      <path d="M372 178 C362 222 354 260 356 296 C374 262 384 224 388 184 Z" fill="url(#hairGrad)" />
      <path d="M280 176 C254 206 236 242 226 288 C248 262 268 232 294 192 Z" fill="${hc[1]}" opacity="0.88" />
      ${silkyShine}
    </g>`;
  }
  if (style === 'gentleCurtainMale') {
    // 阳光温柔中分括号刘海（括号弧度）
    return `<g>
      ${crown}
      <path d="M316 172 C280 198 252 238 232 292 C258 266 286 234 320 190 Z" fill="url(#hairGrad)" />
      <path d="M324 172 C360 198 388 238 408 292 C382 266 354 234 320 190 Z" fill="url(#hairGrad)" />
      <path d="M220 228 C210 282 214 336 236 372 C224 328 226 282 236 242 Z" fill="url(#hairGrad)" />
      <path d="M420 228 C430 282 426 336 404 372 C416 328 414 282 404 242 Z" fill="url(#hairGrad)" />
      ${silkyShine}
    </g>`;
  }
  if (style === 'spikyRebel' || style === 'wolfCutMale') {
    return `<g>
      ${crown}
      <path d="M218 224 C204 286 210 348 236 392 C222 340 224 288 236 244 Z" fill="url(#hairGrad)" />
      <path d="M422 224 C436 286 430 348 404 392 C418 340 416 288 404 244 Z" fill="url(#hairGrad)" />
      <path d="M274 176 C248 208 228 248 220 298 C244 268 268 236 292 194 Z" fill="url(#hairGrad)" />
      <path d="M314 170 C296 214 282 256 278 294 C300 264 318 232 334 186 Z" fill="url(#hairGrad)" />
      <path d="M340 172 C346 214 354 252 368 290 C368 248 364 210 356 176 Z" fill="url(#hairGrad)" />
      <path d="M374 120 C426 116 462 148 476 194 C446 168 412 156 378 154 Z" fill="${hc[1]}" />
      ${silkyShine}
    </g>`;
  }
  if (style === 'himeLong') {
    return `<g>
      ${crown}
      <path d="M220 222 C210 296 208 366 214 426 L238 422 C236 356 234 292 238 236 Z" fill="url(#hairGrad)" />
      <path d="M420 222 C430 296 432 366 426 426 L402 422 C404 356 406 292 402 236 Z" fill="url(#hairGrad)" />
      <path d="M236 226 C258 266 288 274 320 274 C352 274 382 266 404 226 C398 188 368 170 320 170 C272 170 242 188 236 226 Z" fill="url(#hairGrad)" />
      ${silkyShine}
    </g>`;
  }
  // 柔美空气刘海 + 修饰脸庞长鬓角
  const isLongLock = style !== 'fluffyMessy' && style !== 'highPonytail';
  return `<g>
    ${crown}
    ${isLongLock
      ? `<path d="M224 224 C204 298 208 398 244 484 C222 410 220 326 236 246 Z" fill="url(#hairGrad)" />
         <path d="M416 224 C436 298 432 398 396 484 C418 410 420 326 404 246 Z" fill="url(#hairGrad)" />`
      : `<path d="M222 224 C208 282 212 344 236 382 C222 336 224 286 236 244 Z" fill="url(#hairGrad)" />
         <path d="M418 224 C432 282 428 344 404 382 C418 336 416 286 404 244 Z" fill="url(#hairGrad)" />`}
    <path d="M276 176 C252 204 234 242 226 286 C248 260 270 232 294 192 Z" fill="url(#hairGrad)" />
    <path d="M312 172 C292 210 276 246 264 280 C288 258 308 228 326 186 Z" fill="url(#hairGrad)" />
    <path d="M326 172 C330 210 336 246 348 280 C352 244 350 208 344 176 Z" fill="url(#hairGrad)" />
    <path d="M350 176 C370 208 388 242 414 286 C406 244 392 206 370 178 Z" fill="url(#hairGrad)" />
    <path d="M318 182 C314 220 308 254 300 282 C312 260 322 230 328 188 Z" fill="${hc[1]}" opacity="0.9" />
    ${silkyShine}
  </g>`;
}

/** 8 种截然不同的动漫眼型！（含高冷半睁眼、星星大眼、单眼Wink、月牙笑眼、猫眼、慵懒垂眼） */
function renderDiverseEyes(cfg, lineColor) {
  const [irisTop, irisBot, irisGlow] = cfg.eye;
  const gx = cfg.gazeX || 0;

  const drawClosedHappyEye = (cx, isRight) => {
    const dir = isRight ? 1 : -1;
    return `
      <g>
        <path d="M${cx - 26} 320 Q${cx} 296 ${cx + 26} 319" fill="none" stroke="${lineColor}" stroke-width="4.4" stroke-linecap="round" />
        <path d="M${cx + dir * 24} 318 L${cx + dir * 32} 312" fill="none" stroke="${lineColor}" stroke-width="2.4" stroke-linecap="round" />
      </g>`;
  };

  const drawWinkEye = (cx, isRight) => {
    const dir = isRight ? 1 : -1;
    return `
      <g>
        <path d="M${cx - dir * 24} 318 Q${cx} 302 ${cx + dir * 26} 314" fill="none" stroke="${lineColor}" stroke-width="4.5" stroke-linecap="round" />
        <path d="M${cx + dir * 24} 314 L${cx + dir * 31} 308 M${cx + dir * 22} 316 L${cx + dir * 29} 321" fill="none" stroke="${lineColor}" stroke-width="2.2" stroke-linecap="round" />
      </g>`;
  };

  const drawStandardEye = (cx, isRight, variant) => {
    const dir = isRight ? 1 : -1;
    const isNarrow = variant === 'coldNarrow' || variant === 'hawkSharp';
    const isSleepy = variant === 'sleepyHalf';
    const isCat = variant === 'catFierce';
    const isStarry = variant === 'starryRound';

    const topY = isNarrow ? 306 : isSleepy ? 304 : isStarry ? 290 : 296;
    const botY = isNarrow ? 327 : isStarry ? 338 : 332;
    const outerY = isCat ? 306 : isNarrow ? 311 : isStarry ? 318 : 315;
    const outerX = cx + dir * (isNarrow ? 31 : 33);
    const innerX = cx - dir * 23;
    const irisRx = isNarrow ? 12.5 : isStarry ? 17 : 15;
    const irisRy = isNarrow ? 11.5 : isStarry ? 19.5 : 16;
    const irisCy = isNarrow ? 316 : isSleepy ? 319 : 316;
    const clipId = `eyeClip_${cx}_${variant}`;

    return `
      <g>
        <defs>
          <clipPath id="${clipId}">
            <path d="M${innerX} 318 C${innerX + dir * 8} ${topY} ${outerX - dir * 8} ${topY - 2} ${outerX} ${outerY} C${outerX - dir * 10} ${botY} ${innerX + dir * 12} ${botY} ${innerX} 318 Z" />
          </clipPath>
        </defs>
        <!-- 眼白 -->
        <path d="M${innerX} 318 C${innerX + dir * 8} ${topY} ${outerX - dir * 8} ${topY - 2} ${outerX} ${outerY} C${outerX - dir * 10} ${botY} ${innerX + dir * 12} ${botY} ${innerX} 318 Z" fill="#FFFFFF" />
        <g clip-path="url(#${clipId})">
          <!-- 上睑阴影 -->
          <rect x="${cx - 38}" y="${topY - 4}" width="76" height="${isSleepy ? 18 : 11}" fill="#94A3B8" opacity="0.32" />
          <!-- 虹膜 -->
          <ellipse cx="${cx + gx}" cy="${irisCy}" rx="${irisRx}" ry="${irisRy}" fill="url(#irisGrad)" />
          <ellipse cx="${cx + gx}" cy="${irisCy}" rx="${irisRx}" ry="${irisRy}" fill="none" stroke="${irisBot}" stroke-width="1.6" opacity="0.72" />
          <!-- 下部亮月牙 -->
          <path d="M${cx + gx - irisRx * 0.72} ${irisCy + irisRy * 0.3} Q${cx + gx} ${irisCy + irisRy * 0.92} ${cx + gx + irisRx * 0.72} ${irisCy + irisRy * 0.3} Q${cx + gx} ${irisCy + irisRy * 0.62} ${cx + gx - irisRx * 0.72} ${irisCy + irisRy * 0.3} Z" fill="${irisGlow}" opacity="0.92" />
          <!-- 瞳仁 -->
          <ellipse cx="${cx + gx}" cy="${irisCy}" rx="${irisRx * 0.44}" ry="${irisRy * 0.46}" fill="${irisBot}" />
          <!-- 星光高光 -->
          ${isStarry
            ? `<path d="M${cx + gx} ${irisCy - 11} L${cx + gx + 2.5} ${irisCy - 2.5} L${cx + gx + 10} ${irisCy} L${cx + gx + 2.5} ${irisCy + 2.5} L${cx + gx} ${irisCy + 11} L${cx + gx - 2.5} ${irisCy + 2.5} L${cx + gx - 10} ${irisCy} L${cx + gx - 2.5} ${irisCy - 2.5} Z" fill="#FFFFFF" opacity="0.88" />
               <circle cx="${cx + gx - 7.5}" cy="${irisCy - 8}" r="4.6" fill="#FFFFFF" />
               <circle cx="${cx + gx + 7}" cy="${irisCy + 8}" r="2.4" fill="#FFFFFF" />`
            : `<ellipse cx="${cx + gx - 5.5}" cy="${irisCy - 5.5}" rx="4.2" ry="3.4" transform="rotate(-18 ${cx + gx - 5.5} ${irisCy - 5.5})" fill="#FFFFFF" />
               <circle cx="${cx + gx + 5.5}" cy="${irisCy + 5}" r="2" fill="#FFFFFF" opacity="0.88" />`}
        </g>
        <!-- 上睫毛轮廓 -->
        <path d="M${innerX - dir * 2} 317 C${innerX + dir * 6} ${topY - 2} ${outerX - dir * 8} ${topY - 5} ${outerX + dir * 3} ${outerY} C${outerX - dir * 6} ${outerY - 5} ${innerX + dir * 10} ${topY + 4} ${innerX - dir * 2} 317 Z" fill="${lineColor}" />
        ${isCat ? `<path d="M${outerX} ${outerY} Q${outerX + dir * 9} ${outerY - 4} ${outerX + dir * 13} ${outerY - 11}" fill="none" stroke="${lineColor}" stroke-width="3" stroke-linecap="round" />` : ''}
        <!-- 双眼皮 -->
        <path d="M${innerX + dir * 4} ${topY - 3} Q${cx} ${topY - 11} ${outerX - dir * 2} ${outerY - 11}" fill="none" stroke="#9C7468" stroke-width="1.3" stroke-opacity="0.6" stroke-linecap="round" />
      </g>`;
  };

  let eyesSvg = '';
  if (cfg.eyeType === 'warmSmileEye') {
    eyesSvg = `${drawClosedHappyEye(274, false)}${drawClosedHappyEye(366, true)}`;
  } else if (cfg.eyeType === 'winkRight') {
    eyesSvg = `${drawStandardEye(274, false, 'catFierce')}${drawWinkEye(366, true)}`;
  } else if (cfg.eyeType === 'winkLeft') {
    eyesSvg = `${drawWinkEye(274, false)}${drawStandardEye(366, true, 'starryRound')}`;
  } else {
    eyesSvg = `${drawStandardEye(274, false, cfg.eyeType)}${drawStandardEye(366, true, cfg.eyeType)}`;
  }

  // 6 种截然不同的眉形
  let browsSvg = '';
  switch (cfg.brows) {
    case 'stern':
      browsSvg = `
        <path d="M244 287 L276 283 L304 291" fill="none" stroke="${cfg.hair[0]}" stroke-width="4.2" stroke-linecap="round" />
        <path d="M336 291 L364 283 L396 287" fill="none" stroke="${cfg.hair[0]}" stroke-width="4.2" stroke-linecap="round" />`;
      break;
    case 'fierceArch':
      browsSvg = `
        <path d="M244 284 Q276 272 303 287" fill="none" stroke="${cfg.hair[0]}" stroke-width="3.2" stroke-linecap="round" />
        <path d="M337 287 Q364 272 396 284" fill="none" stroke="${cfg.hair[0]}" stroke-width="3.2" stroke-linecap="round" />`;
      break;
    case 'cocky':
      browsSvg = `
        <path d="M244 286 Q274 280 302 287" fill="none" stroke="${cfg.hair[0]}" stroke-width="3.8" stroke-linecap="round" />
        <path d="M338 286 Q366 268 396 280" fill="none" stroke="${cfg.hair[0]}" stroke-width="3.8" stroke-linecap="round" />`;
      break;
    case 'softDroop':
      browsSvg = `
        <path d="M246 284 Q274 276 300 278" fill="none" stroke="${cfg.hair[0]}" stroke-width="2.5" stroke-opacity="0.82" stroke-linecap="round" />
        <path d="M340 278 Q366 276 394 284" fill="none" stroke="${cfg.hair[0]}" stroke-width="2.5" stroke-opacity="0.82" stroke-linecap="round" />`;
      break;
    case 'lively':
      browsSvg = `
        <path d="M248 278 Q274 268 300 276" fill="none" stroke="${cfg.hair[0]}" stroke-width="2.8" stroke-linecap="round" />
        <path d="M340 276 Q366 268 392 278" fill="none" stroke="${cfg.hair[0]}" stroke-width="2.8" stroke-linecap="round" />`;
      break;
    default:
      browsSvg = `
        <path d="M246 284 Q274 276 302 283" fill="none" stroke="${cfg.hair[0]}" stroke-width="3" stroke-opacity="0.85" stroke-linecap="round" />
        <path d="M338 283 Q366 276 394 284" fill="none" stroke="${cfg.hair[0]}" stroke-width="3" stroke-opacity="0.85" stroke-linecap="round" />`;
  }

  return `<g>${eyesSvg}${browsSvg}</g>`;
}

/** 7 种完全不同的动漫表情嘴型 */
function renderDiverseMouth(mouth) {
  switch (mouth) {
    case 'coolFlat':
      return `<path d="M307 386 L333 385" fill="none" stroke="#8C4E4B" stroke-width="2.6" stroke-linecap="round" />`;
    case 'smallCalm':
      return `<path d="M312 385 Q320 388 328 385" fill="none" stroke="#9E5E5B" stroke-width="2.4" stroke-linecap="round" />`;
    case 'redConfident':
      return `
        <path d="M298 381 Q312 375 320 379 Q328 375 342 381 Q320 393 298 381 Z" fill="#C94A5A" />
        <path d="M300 381 Q320 386 340 381" fill="none" stroke="#7A2130" stroke-width="1.5" />
        <path d="M312 387 Q320 389 328 387" fill="none" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="1.6" stroke-linecap="round" />`;
    case 'fangSmirk':
      return `
        <path d="M302 386 Q324 391 344 374" fill="none" stroke="#8C4642" stroke-width="2.8" stroke-linecap="round" />
        <polygon points="333,381 339,378 337,388" fill="#FFFFFF" />`;
    case 'catSmile':
      return `<path d="M304 380 Q312 388 320 382 Q328 388 336 380" fill="none" stroke="#A6585C" stroke-width="2.5" stroke-linecap="round" />`;
    case 'happyOpen':
      return `
        <path d="M300 377 Q320 401 340 377 Q320 381 300 377 Z" fill="#F27988" stroke="#994652" stroke-width="2" stroke-linejoin="round" />
        <path d="M306 380 Q320 384 334 380" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" />`;
    case 'brightSmile':
      return `
        <path d="M298 380 Q320 396 342 380" fill="none" stroke="#964C48" stroke-width="2.8" stroke-linecap="round" />
        <path d="M310 390 Q320 393 330 390" fill="none" stroke="#E89E9B" stroke-width="1.8" stroke-linecap="round" opacity="0.65" />`;
    default:
      return `<path d="M306 382 Q320 390 334 382" fill="none" stroke="#A65E62" stroke-width="2.4" stroke-linecap="round" />`;
  }
}

function renderAnimeOutfit(cfg, p) {
  const [c1, c2, c3] = cfg.outfitColors;
  const isBroad = cfg.bodyType === 'tallMale';
  const isSlim = cfg.bodyType === 'cuteFemale';
  const sx = isBroad ? 132 : isSlim ? 174 : 156;
  const ex = 640 - sx;

  const body = `
    <path d="M${sx - 38} 800 C${sx - 24} 704 ${sx - 12} 612 ${sx} 562 C${sx + 16} 518 220 494 282 478 L358 478 C420 494 ${ex - 16} 518 ${ex} 562 C${ex + 12} 612 ${ex + 24} 704 ${ex + 38} 800 Z" fill="${c1}" />
    <path d="M${sx} 562 C${sx + 16} 518 220 494 282 478" fill="none" stroke="${p.rim}" stroke-width="2.4" stroke-opacity="0.48" stroke-linecap="round" />
    <path d="M${sx + 46} 592 C${sx + 38} 654 ${sx + 32} 726 ${sx + 28} 800 M${ex - 46} 592 C${ex - 38} 654 ${ex - 32} 726 ${ex - 28} 800" fill="none" stroke="#000000" stroke-opacity="0.18" stroke-width="2.4" stroke-linecap="round" />
  `;

  switch (cfg.outfit) {
    case 'turtleneckCoat':
      return `${body}
        <path d="M280 456 C302 465 338 465 360 456 L366 532 C342 546 298 546 274 532 Z" fill="#131024" />
        <path d="M272 478 C246 504 228 526 222 544 L268 614 L320 712 L372 614 L418 544 C412 526 394 504 368 478 L344 568 L320 632 L296 568 Z" fill="${c2}" />`;
    case 'capeUniform':
      return `${body}
        <path d="M282 478 L320 606 L358 478 Z" fill="#FFFFFF" />
        <path d="M274 478 C244 508 222 534 212 552 L264 626 L320 722 L376 626 L428 552 C418 534 396 508 366 478 L344 584 L320 644 L296 584 Z" fill="${c2}" />
        <path d="M234 528 Q278 552 320 562 Q362 552 406 528" fill="none" stroke="${c3}" stroke-width="3.2" stroke-linecap="round" />`;
    case 'academySweater':
      return `${body}
        <path d="M278 478 L320 548 L362 478 Z" fill="${c3}" />
        <path d="M266 486 C284 514 302 538 320 558 C338 538 356 514 374 486" fill="none" stroke="${c2}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M312 522 L328 522 L332 602 L320 618 L308 602 Z" fill="${c2}" />`;
    case 'streetBlazer':
      return `${body}
        <path d="M280 478 L320 598 L360 478 Z" fill="${c3}" />
        <path d="M272 478 L230 540 L270 608 L320 688 L370 608 L410 540 L368 478 Z" fill="${c2}" opacity="0.88" />
        <path d="M310 508 L330 508 L342 612 L320 594 L298 612 Z" fill="#18122B" />`;
    case 'cloakDress':
      return `${body}
        <path d="M276 478 L320 572 L364 478 Z" fill="${c3}" />
        <path d="M222 508 C258 574 290 622 320 656 C350 622 382 574 418 508 C436 534 452 558 462 580 C418 652 368 698 320 732 C272 698 222 652 178 580 C188 558 204 534 222 508 Z" fill="${c2}" />
        <circle cx="320" cy="574" r="9" fill="${p.spark}" />`;
    case 'cozyScarf':
      return `${body}
        <path d="M248 474 C282 522 358 522 392 474 C404 498 410 524 406 544 C362 582 278 582 234 544 C230 524 236 498 248 474 Z" fill="${c2}" />
        <path d="M254 542 C242 608 232 670 226 726 C248 732 266 734 282 732 C288 672 294 612 302 554 Z" fill="${c3}" />`;
    case 'academyBlazer':
    case 'tieUniform':
      return `${body}
        <path d="M280 478 L320 606 L360 478 Z" fill="${c3}" />
        <path d="M312 506 L328 506 L334 620 L320 638 L306 620 Z" fill="${c2}" />
        <path d="M274 478 L224 544 L270 618 L320 712 L370 618 L416 544 L366 478 L344 574 L320 634 L296 574 Z" fill="${c2}" opacity="0.88" />`;
    case 'hoodieJacket':
      return `${body}
        <path d="M258 478 C282 524 358 524 382 478 C394 498 398 514 396 528 C356 564 284 564 244 528 C242 514 246 498 258 478 Z" fill="${c2}" />
        <line x1="298" y1="544" x2="298" y2="622" stroke="${c3}" stroke-width="3.6" stroke-linecap="round" />
        <line x1="342" y1="544" x2="342" y2="622" stroke="${c3}" stroke-width="3.6" stroke-linecap="round" />`;
    case 'pastelCardigan':
      return `${body}
        <path d="M280 478 L320 582 L360 478 Z" fill="${c3}" />
        <path d="M276 478 C262 496 250 512 246 524 L280 552 L320 614 L360 552 L394 524 C390 512 378 496 364 478 Z" fill="${c2}" opacity="0.78" />
        <line x1="320" y1="614" x2="320" y2="800" stroke="#D8CEC2" stroke-width="2.2" />`;
    case 'sailorRibbon':
      return `${body}
        <path d="M230 500 L280 478 L320 562 L360 478 L410 500 L390 568 L320 598 L250 568 Z" fill="${c3}" />
        <path d="M242 508 L256 558 L320 586 L384 558 L398 508" fill="none" stroke="${c2}" stroke-width="3.6" />`;
    case 'techJacket':
      return `${body}
        <path d="M276 472 C302 480 338 480 364 472 L370 532 C344 548 296 548 270 532 Z" fill="${c3}" />
        <path d="M${sx} 562 C164 514 220 492 276 478 L296 550 L214 582 L${sx - 20} 618 Z" fill="${c2}" />
        <path d="M${ex} 562 C476 514 420 492 364 478 L344 550 L426 582 L${ex + 20} 618 Z" fill="${c2}" opacity="0.9" />
        <line x1="320" y1="542" x2="320" y2="800" stroke="${p.glow}" stroke-width="3" stroke-dasharray="6 5" />`;
    case 'artistScarf':
      return `${body}
        <path d="M256 476 C286 528 354 528 384 476 C396 498 400 520 396 534 C358 574 282 574 244 534 C240 520 244 498 256 476 Z" fill="${c2}" />
        <path d="M332 536 C354 590 374 656 386 742 L340 734 C328 654 316 592 298 544 Z" fill="${c3}" />`;
    case 'racerJacket':
      return `${body}
        <path d="M276 478 L320 582 L364 478 Z" fill="${c2}" />
        <path d="M268 478 L216 536 L258 586 L320 624 L382 586 L424 536 L372 478 L346 548 L320 582 L294 548 Z" fill="${c1}" stroke="${c3}" stroke-width="2.2" />
        <line x1="320" y1="582" x2="320" y2="800" stroke="${c3}" stroke-width="3" />`;
    case 'idolDress':
    default:
      return `${body}
        <path d="M278 478 L320 612 L362 478 Z" fill="#1C120E" />
        <path d="M274 478 L224 542 L268 622 L320 712 L372 622 L416 542 L366 478 Z" fill="${c2}" opacity="0.88" />
        <path d="M286 518 Q320 554 354 518" fill="none" stroke="${c3}" stroke-width="2.4" />
        <polygon points="320,540 328,555 320,570 312,555" fill="${c3}" />`;
  }
}

function renderAnimeAccessories(acc, p) {
  switch (acc) {
    case 'roundGlasses':
      return `
        <g stroke="#FDE68A" stroke-width="3.6" fill="rgba(255,255,255,0.14)">
          <circle cx="274" cy="316" r="32" />
          <circle cx="366" cy="316" r="32" />
          <path d="M306 315 Q320 309 334 315" fill="none" />
          <line x1="242" y1="314" x2="222" y2="309" />
          <line x1="398" y1="314" x2="418" y2="309" />
          <line x1="256" y1="302" x2="270" y2="314" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="2.4" stroke-linecap="round" />
          <line x1="348" y1="302" x2="362" y2="314" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="2.4" stroke-linecap="round" />
        </g>`;
    case 'halfGlasses':
      return `
        <g stroke="#E2E8F0" stroke-width="3.6" fill="rgba(255,255,255,0.14)">
          <path d="M242 299 L306 299 L306 325 Q274 334 242 325 Z" />
          <path d="M334 299 L398 299 L398 325 Q366 334 334 325 Z" />
          <line x1="306" y1="307" x2="334" y2="307" />
          <line x1="254" y1="305" x2="266" y2="317" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="2.2" stroke-linecap="round" />
          <line x1="346" y1="305" x2="358" y2="317" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="2.2" stroke-linecap="round" />
        </g>`;
    case 'gogglesBandage':
      return `
        <g>
          <path d="M210 212 C250 192 390 192 430 212" fill="none" stroke="#3B271B" stroke-width="17" stroke-linecap="round" />
          <rect x="236" y="182" width="72" height="48" rx="21" fill="#231913" stroke="#F59E0B" stroke-width="4.2" />
          <rect x="332" y="182" width="72" height="48" rx="21" fill="#231913" stroke="#F59E0B" stroke-width="4.2" />
          <rect x="244" y="190" width="56" height="32" rx="15" fill="rgba(254,243,199,0.26)" />
          <rect x="340" y="190" width="56" height="32" rx="15" fill="rgba(254,243,199,0.26)" />
          <path d="M254 198 L278 214 M350 198 L374 214" stroke="#FFFFFF" stroke-opacity="0.56" stroke-width="3" stroke-linecap="round" />
          <rect x="308" y="200" width="24" height="13" rx="5" fill="#D97706" />
          <!-- 酷感鼻梁/颧骨小创可贴 -->
          <rect x="364" y="344" width="26" height="10" rx="4" transform="rotate(-12 377 349)" fill="#FAF3E8" stroke="#D9B99B" stroke-width="1.2" />
        </g>`;
    case 'beret':
      return `
        <g>
          <path d="M196 200 C206 120 294 90 394 112 C450 124 470 162 448 192 C408 168 260 166 196 200 Z" fill="#B84B27" />
          <path d="M228 156 C284 122 368 120 424 144" fill="none" stroke="#FDE68A" stroke-opacity="0.34" stroke-width="3.2" stroke-linecap="round" />
          <path d="M332 108 L340 88" stroke="#7C2D12" stroke-width="4.2" stroke-linecap="round" />
        </g>`;
    case 'ribbonBow':
      return `
        <g transform="translate(320 558)">
          <path d="M0 0 C-18 -14 -34 -18 -38 -6 C-40 6 -22 18 0 4 Z M0 0 C18 -14 34 -18 38 -6 C40 6 22 18 0 4 Z" fill="${p.accent}" />
          <path d="M-4 4 C-14 22 -22 38 -24 50 L-6 40 Z M4 4 C14 22 22 38 24 50 L6 40 Z" fill="${p.accent}" opacity="0.9" />
          <circle cx="0" cy="2" r="7.5" fill="${p.spark}" />
        </g>`;
    case 'crownClip':
      return `<polygon points="366,184 374,164 384,176 396,162 400,188" fill="#FDE68A" transform="rotate(14 382 178)" />`;
    case 'flowerClip':
      return `
        <g transform="translate(388 214)">
          <circle cx="0" cy="-8.5" r="6.5" fill="#FEF08A" /><circle cx="8.5" cy="0" r="6.5" fill="#FEF08A" />
          <circle cx="0" cy="8.5" r="6.5" fill="#FEF08A" /><circle cx="-8.5" cy="0" r="6.5" fill="#FEF08A" />
          <circle cx="0" cy="0" r="4.8" fill="#F59E0B" />
        </g>`;
    case 'starClip':
      return `<path d="M388 194 L393 206 L406 210 L393 214 L388 226 L383 214 L370 210 L383 206 Z" fill="#FEF08A" />`;
    case 'moonEarring':
      return `<path d="M226 354 A9 9 0 1 1 218 368 A7 7 0 1 0 226 354 Z" fill="#FDE68A" /><path d="M422 354 A9 9 0 1 1 414 368 A7 7 0 1 0 422 354 Z" fill="#FDE68A" />`;
    case 'starEarrings':
      return `
        <g fill="#FEF08A">
          <path d="M224 350 L228 362 L240 366 L228 370 L224 382 L220 370 L208 366 L220 362 Z" />
          <path d="M416 350 L420 362 L432 366 L420 370 L416 382 L412 370 L400 366 L412 362 Z" />
        </g>`;
    case 'lightningEar':
      return `<polygon points="224,346 232,346 226,360 234,360 220,378 225,362 218,362" fill="#A5F3FC" />`;
    case 'prismPin':
      return `<polygon points="380,552 391,567 380,582 369,567" fill="${p.spark}" />`;
    case 'leafBrooch':
      return `
        <g transform="translate(382 562)" stroke="#FFFFFF" stroke-width="2" fill="none">
          <path d="M-12 12 Q0 0 14 -12" />
          <ellipse cx="0" cy="2" rx="6" ry="3" transform="rotate(-40 0 2)" fill="#E0F2FE" />
          <ellipse cx="8" cy="-6" rx="6" ry="3" transform="rotate(-40 8 -6)" fill="#E0F2FE" />
        </g>`;
    case 'collarShades':
      return `
        <g transform="translate(320 584)" stroke="#FBBF24" stroke-width="2.4" fill="#18181B">
          <path d="M-26 0 L-6 0 C-4 14 -24 18 -26 0 Z" />
          <path d="M6 0 L26 0 C24 18 4 14 6 0 Z" />
          <line x1="-6" y1="2" x2="6" y2="2" />
        </g>`;
    default:
      return '';
  }
}

function buildAnimeSvg(cfg) {
  const p = PALETTES[cfg.group];
  const [skinLight, skinMid, skinShadow] = cfg.skin;
  const [hairDark, hairMid] = cfg.hair;
  const [eyeTop, eyeBot] = cfg.eye;
  const facePath = getFacePath(cfg.faceType);
  const neckW = cfg.bodyType === 'tallMale' ? 35 : cfg.bodyType === 'cuteFemale' ? 27 : 30;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="800" viewBox="0 0 640 800">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="640" y2="800" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${p.bgTop}" />
      <stop offset="56%" stop-color="${p.bgMid}" />
      <stop offset="100%" stop-color="${p.bgBot}" />
    </linearGradient>
    <radialGradient id="animeHalo" cx="50%" cy="38%" r="48%">
      <stop offset="0%" stop-color="${p.glow}" stop-opacity="0.46" />
      <stop offset="52%" stop-color="${p.accent}" stop-opacity="0.14" />
      <stop offset="100%" stop-color="${p.bgTop}" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="beamGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${p.rim}" stop-opacity="0.52" />
      <stop offset="100%" stop-color="${p.rim}" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="skinGrad" x1="234" y1="210" x2="406" y2="426" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${skinLight}" />
      <stop offset="72%" stop-color="${skinMid}" />
      <stop offset="100%" stop-color="${skinShadow}" />
    </linearGradient>
    <linearGradient id="hairGrad" x1="184" y1="100" x2="456" y2="560" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${hairMid}" />
      <stop offset="58%" stop-color="${hairDark}" />
      <stop offset="100%" stop-color="#100D1B" />
    </linearGradient>
    <linearGradient id="irisGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${eyeBot}" />
      <stop offset="56%" stop-color="${eyeTop}" />
      <stop offset="100%" stop-color="${p.glow}" />
    </linearGradient>
    <clipPath id="faceClip">
      <path d="${facePath}" />
    </clipPath>
    <radialGradient id="vignette" cx="50%" cy="46%" r="65%">
      <stop offset="66%" stop-color="#000000" stop-opacity="0" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0.32" />
    </radialGradient>
  </defs>

  <rect width="640" height="800" fill="url(#bgGrad)" />
  <rect width="640" height="800" fill="url(#animeHalo)" />
  ${renderMotif(cfg.motif, p)}

  <!-- 身体服饰保持稳重，头部带个性微倾角（打破呆板证件照感） -->
  <g transform="rotate(${cfg.tilt} 320 440)">
    ${renderBackHair(cfg.hairStyle, cfg.hair)}
  </g>

  <path d="M${320 - neckW} 404 L${320 + neckW} 404 L${320 + neckW + 8} 508 L${320 - neckW - 8} 508 Z" fill="${skinMid}" />
  <path d="M${320 - neckW} 412 Q320 450 ${320 + neckW} 412 L${320 + neckW + 2} 440 Q320 464 ${320 - neckW - 2} 440 Z" fill="${skinShadow}" opacity="0.86" />
  ${renderAnimeOutfit(cfg, p)}

  <g transform="rotate(${cfg.tilt} 320 440)">
    <ellipse cx="234" cy="324" rx="10" ry="18" fill="${skinMid}" />
    <ellipse cx="406" cy="324" rx="10" ry="18" fill="${skinShadow}" />

    <path d="${facePath}" fill="url(#skinGrad)" stroke="#8A615C" stroke-opacity="0.24" stroke-width="1.5" />
    <g clip-path="url(#faceClip)">
      <path d="M226 172 L414 172 L414 282 C394 270 374 278 356 264 C338 278 316 282 294 270 C274 282 248 274 226 282 Z" fill="${p.line}" opacity="0.09" />
      ${cfg.blush > 0.08
        ? `<ellipse cx="264" cy="348" rx="25" ry="11" fill="#FF8FA3" opacity="${cfg.blush}" />
           <ellipse cx="376" cy="348" rx="25" ry="11" fill="#FF8FA3" opacity="${cfg.blush}" />`
        : ''}
      ${cfg.blush >= 0.22
        ? `<path d="M254 350 L260 344 M264 351 L270 345 M368 351 L374 345 M378 350 L384 344" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="1.6" stroke-linecap="round" />`
        : ''}
      <path d="M318 346 Q320 351 323 348" fill="none" stroke="${skinShadow}" stroke-width="2.2" stroke-linecap="round" />
    </g>

    ${renderDiverseEyes(cfg, p.line)}
    ${renderDiverseMouth(cfg.mouth)}
    ${renderFrontHair(cfg.hairStyle, cfg.hair)}
    ${renderAnimeAccessories(cfg.accessory, p)}
  </g>

  <circle cx="152" cy="542" r="3.5" fill="${p.spark}" opacity="0.55" />
  <circle cx="496" cy="508" r="2.8" fill="#FFFFFF" opacity="0.5" />
  <rect width="640" height="800" fill="url(#vignette)" />
</svg>`;
}

async function run() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const codes = Object.keys(ANIME_ROSTER);
  let totalBytes = 0;

  for (const code of codes) {
    const outPath = path.join(OUT_DIR, `${code}.webp`);
    const rawJpg = path.join(RAW_DIR, `${code}.jpg`);
    const rawPng = path.join(RAW_DIR, `${code}.png`);

    if (USE_RAW_OVERRIDE && (fs.existsSync(rawJpg) || fs.existsSync(rawPng))) {
      const src = fs.existsSync(rawJpg) ? rawJpg : rawPng;
      await sharp(src)
        .resize(640, 800, { fit: 'cover', position: 'top' })
        .webp({ quality: 86 })
        .toFile(outPath);
    } else {
      const svg = buildAnimeSvg(ANIME_ROSTER[code]);
      await sharp(Buffer.from(svg), { density: 144 })
        .resize(640, 800)
        .webp({ quality: 88 })
        .toFile(outPath);
    }

    const size = fs.statSync(outPath).size;
    totalBytes += size;
    console.log(`${code.toUpperCase()} -> ${(size / 1024).toFixed(1)} KB`);
  }

  console.log(`Generated ${codes.length} diverse anime portraits, total ${(totalBytes / 1024).toFixed(1)} KB`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
