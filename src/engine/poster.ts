import { preloadPortrait } from '../data/portraits';
import { GROUP_THEMES, MBTI_PROFILES } from '../data/types';
import { DIMENSION_META, type MbtiEvaluation } from './scoring';
import type { EasterEggReport } from './telemetry';

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
) {
  ctx.save();
  drawRoundRect(ctx, x, y, w, h, radius);
  ctx.clip();

  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  let offsetX = x;
  let offsetY = y;

  if (imgRatio > boxRatio) {
    drawH = h;
    drawW = h * imgRatio;
    offsetX = x - (drawW - w) / 2;
  } else {
    drawW = w;
    drawH = w / imgRatio;
    // 稍微偏上居中，确保人物头面部永不被裁切
    offsetY = y - (drawH - h) * 0.25;
  }

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  ctx.restore();
}

const NO_LINE_START_CHARS = new Set(
  Array.from('，。、；：！？）》」』”’·…—％%.,;:!?)]}'),
);
const NO_LINE_END_CHARS = new Set(Array.from('（《「『“‘([{'));

function trimWithEllipsis(
  line: string,
  maxWidth: number,
  measureWidth: (text: string) => number,
): string {
  const chars = Array.from(line);
  while (chars.length > 1) {
    const candidate = `${chars.join('')}…`;
    if (measureWidth(candidate) <= maxWidth && !NO_LINE_END_CHARS.has(chars[chars.length - 1])) {
      return candidate;
    }
    chars.pop();
  }
  return `${chars.join('')}…`;
}

/**
 * 中文友好断行（带行首避头标点与行尾避尾标点禁则）
 */
export function wrapTextLines(
  text: string,
  maxWidth: number,
  measureWidth: (text: string) => number,
  maxLines = 4,
): string[] {
  const chars = Array.from(text);
  const lines: string[] = [];
  let lineChars: string[] = [];

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const testStr = `${lineChars.join('')}${ch}`;

    if (measureWidth(testStr) <= maxWidth || lineChars.length === 0) {
      lineChars.push(ch);
      continue;
    }

    // 已经到达最后一行上限且仍有后续字符，截断并补省略号
    if (lines.length + 1 >= maxLines) {
      lines.push(trimWithEllipsis(lineChars.join(''), maxWidth, measureWidth));
      return lines;
    }

    let splitIdx = lineChars.length;
    if (NO_LINE_START_CHARS.has(ch)) {
      // 将末尾连续避头标点及其前一个正文字符一并带入下一行，避免孤立标点落到行首
      let idx = lineChars.length - 1;
      while (idx > 0 && NO_LINE_START_CHARS.has(lineChars[idx])) {
        idx -= 1;
      }
      while (idx > 0 && NO_LINE_END_CHARS.has(lineChars[idx - 1])) {
        idx -= 1;
      }
      if (idx > 0) {
        splitIdx = idx;
      }
    } else {
      // 避免前引号/前括号孤立留在行尾
      let idx = lineChars.length;
      while (idx > 1 && NO_LINE_END_CHARS.has(lineChars[idx - 1])) {
        idx -= 1;
      }
      splitIdx = idx;
    }

    lines.push(lineChars.slice(0, splitIdx).join(''));
    lineChars = [...lineChars.slice(splitIdx), ch];
  }

  if (lineChars.length > 0) {
    lines.push(lineChars.join(''));
  }

  return lines;
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4,
): number {
  const lines = wrapTextLines(text, maxWidth, (s) => ctx.measureText(s).width, maxLines);
  let currentY = y;
  for (const row of lines) {
    ctx.fillText(row, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export async function generatePosterDataUrl(
  evaluation: MbtiEvaluation,
  easterEgg: EasterEggReport,
  includeEggTitle: boolean,
): Promise<string> {
  const width = 1080;
  const height = 1780;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const profile = MBTI_PROFILES[evaluation.baseType];
  const theme = GROUP_THEMES[profile.group];
  const font = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
  const portraitImg = await preloadPortrait(evaluation.baseType, 4500);

  // 全幅清爽高定基底
  ctx.fillStyle = '#F7F8FB';
  ctx.fillRect(0, 0, width, height);

  // 顶部杂志封面级深邃渐变舞台
  const headerH = 740;
  const grad = ctx.createLinearGradient(0, 0, width, headerH);
  grad.addColorStop(0, '#121022');
  grad.addColorStop(0.55, theme.accentDark);
  grad.addColorStop(1, theme.accent);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, headerH);

  // 顶部柔和舞台光晕
  const orb = ctx.createRadialGradient(width * 0.78, 250, 20, width * 0.78, 250, 440);
  orb.addColorStop(0, 'rgba(255,255,255,0.22)');
  orb.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, width, headerH);

  // 右侧：高定 4:5 人物立绘典藏画框
  const pW = 392;
  const pH = 490;
  const pX = width - 64 - pW;
  const pY = 128;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.36)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = theme.accentDark;
  drawRoundRect(ctx, pX, pY, pW, pH, 30);
  ctx.fill();
  ctx.restore();

  if (portraitImg) {
    drawCoverImage(ctx, portraitImg, pX, pY, pW, pH, 30);
    // 底部柔和压暗以提升画框立体层次
    const pFade = ctx.createLinearGradient(0, pY + pH - 130, 0, pY + pH);
    pFade.addColorStop(0, 'rgba(12,10,24,0)');
    pFade.addColorStop(1, 'rgba(12,10,24,0.45)');
    ctx.save();
    drawRoundRect(ctx, pX, pY, pW, pH, 30);
    ctx.clip();
    ctx.fillStyle = pFade;
    ctx.fillRect(pX, pY + pH - 130, pW, 130);
    ctx.restore();
  }

  // 人物画框细腻流光描边
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.32)';
  ctx.lineWidth = 2.5;
  drawRoundRect(ctx, pX, pY, pW, pH, 30);
  ctx.stroke();

  // 左侧：杂志封面级排版信息（宽度 510px，绝不撞人物画框）
  const leftX = 68;
  const leftMaxW = pX - leftX - 42;

  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = `700 22px ${font}`;
  ctx.fillText('PRISM MBTI · 棱镜人格', leftX, 88);

  // 阵营胶囊
  const groupText = `${theme.name}`;
  ctx.font = `600 22px ${font}`;
  const groupW = Math.min(leftMaxW, ctx.measureText(groupText).width + 40);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  drawRoundRect(ctx, leftX, 126, groupW, 44, 22);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(groupText, leftX + 20, 156);

  // 超大号四字母+身份
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 112px ${font}`;
  ctx.fillText(evaluation.fullCode, leftX - 4, 294);

  // 中文称号 + 英文原称
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  ctx.font = `800 44px ${font}`;
  ctx.fillText(profile.name, leftX, 362);

  ctx.fillStyle = 'rgba(255,255,255,0.76)';
  ctx.font = `500 26px ${font}`;
  ctx.fillText(`${profile.englishName} · ${profile.rarity}`, leftX, 404);

  // 左侧一句话核心画像
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = `400 27px ${font}`;
  const nextY = drawWrappedText(ctx, profile.oneLiner, leftX, 466, leftMaxW, 41, 3);

  // 左侧身份细标
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = `500 22px ${font}`;
  drawWrappedText(ctx, `“${profile.motto}”`, leftX, Math.min(596, nextY + 12), leftMaxW, 34, 2);

  // 下半部白色主体浮动卡片
  const cardX = 56;
  const cardY = 668;
  const cardW = width - 112;
  const cardH = 1006;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.1)';
  ctx.shadowBlur = 44;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = '#FFFFFF';
  drawRoundRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.fill();
  ctx.restore();

  // 五维度条形图
  ctx.fillStyle = '#1D1D1F';
  ctx.font = `800 32px ${font}`;
  ctx.fillText('五维人格连续谱', cardX + 52, cardY + 76);

  const modeTag = evaluation.mode === 'full' ? '60 题专业完整版' : '28 题快速精简版';
  ctx.font = `600 23px ${font}`;
  const modeW = ctx.measureText(modeTag).width;
  ctx.fillStyle = '#86868B';
  ctx.fillText(modeTag, cardX + cardW - 52 - modeW, cardY + 76);

  const dimKeys = ['EI', 'SN', 'TF', 'JP', 'AT'] as const;
  let rowY = cardY + 136;

  dimKeys.forEach((key) => {
    const dim = evaluation.dimensions[key];
    const meta = DIMENSION_META[key];
    const isLeft = dim.winnerCode === dim.leftCode;

    ctx.fillStyle = isLeft ? theme.accent : '#6E6E73';
    ctx.font = `${isLeft ? '700' : '500'} 25px ${font}`;
    ctx.fillText(`${meta.left.name} ${dim.leftPct}%`, cardX + 52, rowY);

    const rightText = `${dim.rightPct}% ${meta.right.name}`;
    const rightWidth = ctx.measureText(rightText).width;
    ctx.fillStyle = !isLeft ? theme.accent : '#6E6E73';
    ctx.font = `${!isLeft ? '700' : '500'} 25px ${font}`;
    ctx.fillText(rightText, cardX + cardW - 52 - rightWidth, rowY);

    const barX = cardX + 52;
    const barY = rowY + 18;
    const barW = cardW - 104;
    const barH = 15;
    ctx.fillStyle = '#EFEFF3';
    drawRoundRect(ctx, barX, barY, barW, barH, 8);
    ctx.fill();

    ctx.fillStyle = theme.accent;
    if (isLeft) {
      drawRoundRect(ctx, barX, barY, Math.max(24, (barW * dim.leftPct) / 100), barH, 8);
    } else {
      const fillW = Math.max(24, (barW * dim.rightPct) / 100);
      drawRoundRect(ctx, barX + barW - fillW, barY, fillW, barH, 8);
    }
    ctx.fill();

    rowY += 80;
  });

  // 荣格前四核心功能栈
  const stackY = rowY + 26;
  ctx.fillStyle = '#1D1D1F';
  ctx.font = `800 32px ${font}`;
  ctx.fillText('荣格四维核心认知功能栈', cardX + 52, stackY);

  const topFour = evaluation.cognitiveScores.slice(0, 4);
  const pillW = (cardW - 104 - 36) / 4;
  topFour.forEach((item, i) => {
    const px = cardX + 52 + i * (pillW + 12);
    const py = stackY + 26;
    ctx.fillStyle = i === 0 ? theme.softBg : '#F5F5F7';
    drawRoundRect(ctx, px, py, pillW, 120, 22);
    ctx.fill();

    ctx.fillStyle = i === 0 ? theme.accent : '#1D1D1F';
    ctx.font = `900 34px ${font}`;
    ctx.fillText(item.code, px + 22, py + 52);

    ctx.fillStyle = '#52525B';
    ctx.font = `600 22px ${font}`;
    ctx.fillText(item.name, px + 22, py + 94);
  });

  // 潜意识彩蛋徽章区
  const eggY = stackY + 190;
  ctx.fillStyle = theme.softBg;
  drawRoundRect(ctx, cardX + 52, eggY, cardW - 104, 192, 24);
  ctx.fill();

  ctx.fillStyle = theme.accent;
  ctx.font = `800 24px ${font}`;
  ctx.fillText(
    includeEggTitle
      ? `✦ 潜意识彩蛋称号 · ${easterEgg.hiddenTitle}`
      : '✦ 棱镜温柔观察 · 揭面后的真实回响',
    cardX + 84,
    eggY + 54,
  );

  ctx.fillStyle = '#1D1D1F';
  ctx.font = `500 26px ${font}`;
  const bottomQuote = `「${easterEgg.personalityWhisper}」`;
  drawWrappedText(ctx, bottomQuote, cardX + 84, eggY + 104, cardW - 168, 42, 2);

  // 底部极简开源落款
  ctx.fillStyle = '#86868B';
  ctx.font = `500 23px ${font}`;
  ctx.fillText('XP Studio · MIT Open Source · qazmlp369.github.io/my-products-site/apps/mbti-test/', 70, height - 48);

  return canvas.toDataURL('image/png');
}

export function triggerPngDownload(dataUrl: string, fileName: string): boolean {
  if (!dataUrl) return false;
  const link = document.createElement('a');
  link.download = fileName;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
