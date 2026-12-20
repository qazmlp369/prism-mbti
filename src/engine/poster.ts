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

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4,
): number {
  const chars = Array.from(text);
  let line = '';
  let currentY = y;
  let linesDrawn = 0;

  for (let i = 0; i < chars.length; i += 1) {
    const testLine = line + chars[i];
    if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
      linesDrawn += 1;
      if (linesDrawn >= maxLines) {
        ctx.fillText(`${line.slice(0, -1)}…`, x, currentY);
        return currentY + lineHeight;
      }
      ctx.fillText(line, x, currentY);
      line = chars[i];
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

export function generatePosterDataUrl(
  evaluation: MbtiEvaluation,
  easterEgg: EasterEggReport,
  includeEggTitle: boolean,
): string {
  const width = 1080;
  const height = 1620;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const profile = MBTI_PROFILES[evaluation.baseType];
  const theme = GROUP_THEMES[profile.group];
  const font = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';

  // 背景基底
  ctx.fillStyle = '#F8F9FB';
  ctx.fillRect(0, 0, width, height);

  // 顶部渐变光晕卡片
  const headerH = 540;
  const grad = ctx.createLinearGradient(0, 0, width, headerH);
  grad.addColorStop(0, theme.accentDark);
  grad.addColorStop(1, theme.accent);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, headerH);

  // 柔和装饰光球
  const orb = ctx.createRadialGradient(width * 0.85, 110, 10, width * 0.85, 110, 340);
  orb.addColorStop(0, 'rgba(255,255,255,0.22)');
  orb.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, width, headerH);

  // 顶部品牌标
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.font = `600 26px ${font}`;
  ctx.fillText('PRISM MBTI · 棱镜人格深度测评', 76, 86);

  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  drawRoundRect(ctx, 76, 122, 290, 48, 24);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `600 24px ${font}`;
  ctx.fillText(`${theme.name} · ${profile.rarity}`, 98, 155);

  // 四字母大标题
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 132px ${font}`;
  ctx.fillText(evaluation.fullCode, 72, 315);

  // 中文称号 + 英文
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.font = `700 46px ${font}`;
  ctx.fillText(`${profile.name}  ·  ${profile.englishName}`, 76, 384);

  // 一句话肖像
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = `400 30px ${font}`;
  drawWrappedText(ctx, profile.oneLiner, 76, 444, width - 152, 44, 2);

  // 白色主体浮动卡片
  const cardX = 56;
  const cardY = 500;
  const cardW = width - 112;
  const cardH = 980;
  ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = '#FFFFFF';
  drawRoundRect(ctx, cardX, cardY, cardW, cardH, 36);
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // 五维度条形图
  ctx.fillStyle = '#1D1D1F';
  ctx.font = `700 32px ${font}`;
  ctx.fillText('五维人格光谱', cardX + 54, cardY + 78);

  ctx.fillStyle = '#86868B';
  ctx.font = `500 24px ${font}`;
  ctx.fillText(evaluation.mode === 'full' ? '60 题专业完整版' : '28 题快速精简版', cardX + cardW - 245, cardY + 78);

  const dimKeys = ['EI', 'SN', 'TF', 'JP', 'AT'] as const;
  let rowY = cardY + 136;

  dimKeys.forEach((key) => {
    const dim = evaluation.dimensions[key];
    const meta = DIMENSION_META[key];
    const isLeft = dim.winnerCode === dim.leftCode;

    ctx.fillStyle = isLeft ? theme.accent : '#6E6E73';
    ctx.font = `${isLeft ? '700' : '500'} 25px ${font}`;
    ctx.fillText(`${meta.left.name} ${dim.leftPct}%`, cardX + 54, rowY);

    const rightText = `${dim.rightPct}% ${meta.right.name}`;
    const rightWidth = ctx.measureText(rightText).width;
    ctx.fillStyle = !isLeft ? theme.accent : '#6E6E73';
    ctx.font = `${!isLeft ? '700' : '500'} 25px ${font}`;
    ctx.fillText(rightText, cardX + cardW - 54 - rightWidth, rowY);

    // 轨道
    const barX = cardX + 54;
    const barY = rowY + 18;
    const barW = cardW - 108;
    const barH = 16;
    ctx.fillStyle = '#EFEFF3';
    drawRoundRect(ctx, barX, barY, barW, barH, 8);
    ctx.fill();

    // 填充段
    ctx.fillStyle = theme.accent;
    if (isLeft) {
      drawRoundRect(ctx, barX, barY, Math.max(24, (barW * dim.leftPct) / 100), barH, 8);
    } else {
      const fillW = Math.max(24, (barW * dim.rightPct) / 100);
      drawRoundRect(ctx, barX + barW - fillW, barY, fillW, barH, 8);
    }
    ctx.fill();

    rowY += 82;
  });

  // 荣格前四核心功能栈
  const stackY = rowY + 28;
  ctx.fillStyle = '#1D1D1F';
  ctx.font = `700 32px ${font}`;
  ctx.fillText('荣格四维核心认知功能栈', cardX + 54, stackY);

  const topFour = evaluation.cognitiveScores.slice(0, 4);
  const pillW = (cardW - 108 - 36) / 4;
  topFour.forEach((item, i) => {
    const px = cardX + 54 + i * (pillW + 12);
    const py = stackY + 26;
    ctx.fillStyle = i === 0 ? theme.softBg : '#F5F5F7';
    drawRoundRect(ctx, px, py, pillW, 118, 22);
    ctx.fill();

    ctx.fillStyle = i === 0 ? theme.accent : '#1D1D1F';
    ctx.font = `800 34px ${font}`;
    ctx.fillText(item.code, px + 22, py + 52);

    ctx.fillStyle = '#6E6E73';
    ctx.font = `600 22px ${font}`;
    ctx.fillText(item.name, px + 22, py + 92);
  });

  // 潜意识彩蛋徽章区
  const eggY = stackY + 186;
  ctx.fillStyle = theme.softBg;
  drawRoundRect(ctx, cardX + 54, eggY, cardW - 108, 178, 24);
  ctx.fill();

  ctx.fillStyle = theme.accent;
  ctx.font = `700 24px ${font}`;
  ctx.fillText(
    includeEggTitle ? `✦ 潜意识观察彩蛋 · ${easterEgg.hiddenTitle}` : '✦ 专属人格箴言',
    cardX + 86,
    eggY + 52,
  );

  ctx.fillStyle = '#1D1D1F';
  ctx.font = `500 26px ${font}`;
  const bottomQuote = includeEggTitle ? easterEgg.personalityWhisper : `“${profile.motto}”`;
  drawWrappedText(ctx, bottomQuote, cardX + 86, eggY + 100, cardW - 172, 40, 2);

  // 底部落款
  ctx.fillStyle = '#86868B';
  ctx.font = `500 24px ${font}`;
  ctx.fillText('XP Studio · qazmlp369.github.io/my-products-site/apps/mbti-test/', 76, height - 62);

  return canvas.toDataURL('image/png');
}

export function downloadPosterPng(
  evaluation: MbtiEvaluation,
  easterEgg: EasterEggReport,
  includeEggTitle: boolean,
): boolean {
  const dataUrl = generatePosterDataUrl(evaluation, easterEgg, includeEggTitle);
  if (!dataUrl) return false;
  const link = document.createElement('a');
  link.download = `prism-mbti-${evaluation.fullCode.toLowerCase()}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
