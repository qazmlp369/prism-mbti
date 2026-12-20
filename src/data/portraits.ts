import type { MbtiBaseType } from './cognitive';

export const GITHUB_REPO_URL = 'https://github.com/qazmlp369/prism-mbti';

/**
 * 返回 16 型人格对应高定人物插画的相对路径（适配 GitHub Pages 子路径部署）
 */
export function getPortraitUrl(code: MbtiBaseType): string {
  return `./portraits/${code.toLowerCase()}.webp`;
}

/**
 * 预加载单张人物立绘，返回 Image 实例（带超时保护，避免弱网阻塞仪式）
 */
export function preloadPortrait(code: MbtiBaseType, timeoutMs = 4500): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') {
      resolve(null);
      return;
    }
    const img = new Image();
    let settled = false;
    const finish = (result: HTMLImageElement | null) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve(result);
    };
    const timer = window.setTimeout(() => finish(null), timeoutMs);
    img.onload = () => finish(img);
    img.onerror = () => finish(null);
    img.decoding = 'async';
    img.src = getPortraitUrl(code);
  });
}
