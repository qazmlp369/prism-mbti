import { useCallback, useEffect, useRef, useState } from 'react';
import { getPortraitUrl, preloadPortrait } from '../data/portraits';
import { GROUP_THEMES, MBTI_PROFILES } from '../data/types';
import type { MbtiEvaluation } from '../engine/scoring';

interface UnmaskCeremonyProps {
  evaluation: MbtiEvaluation;
  onEnterReport: () => void;
  onQuickPoster: () => void;
}

type CeremonyPhase = 'calibrating' | 'masked' | 'unmasking' | 'revealed';

const CALIBRATE_HINTS = [
  '正在校准五维正反向连续谱…',
  '正在唤醒你的真实人格画像…',
];

const SHARD_PARTICLES = Array.from({ length: 22 }, (_, i) => {
  const angle = (i / 22) * Math.PI * 2 + (i % 3) * 0.14;
  const dist = 120 + (i % 4) * 46;
  return {
    dx: `${Math.round(Math.cos(angle) * dist)}px`,
    dy: `${Math.round(Math.sin(angle) * dist - 28)}px`,
    size: 5 + (i % 4) * 2.5,
    delay: `${(i % 6) * 35}ms`,
    opacity: 0.72 + (i % 3) * 0.1,
  };
});

export function UnmaskCeremony({
  evaluation,
  onEnterReport,
  onQuickPoster,
}: UnmaskCeremonyProps) {
  const [phase, setPhase] = useState<CeremonyPhase>('calibrating');
  const [hintIdx, setHintIdx] = useState(0);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const revealTimerRef = useRef<number | null>(null);

  const profile = MBTI_PROFILES[evaluation.baseType];
  const theme = GROUP_THEMES[profile.group];
  const portraitSrc = getPortraitUrl(evaluation.baseType);

  // 第一阶段：简短析光 + 并行预加载真实人物插画，确保揭面 0 闪烁
  useEffect(() => {
    let cancelled = false;
    const tHint = window.setTimeout(() => setHintIdx(1), 420);
    const minWait = new Promise<void>((res) => window.setTimeout(res, 900));

    Promise.all([minWait, preloadPortrait(evaluation.baseType, 3200)]).then(() => {
      if (!cancelled) {
        setPhase('masked');
      }
    });

    return () => {
      cancelled = true;
      window.clearTimeout(tHint);
      if (revealTimerRef.current !== null) {
        window.clearTimeout(revealTimerRef.current);
      }
    };
  }, [evaluation.baseType]);

  const triggerUnmask = useCallback(() => {
    if (phase !== 'masked') return;
    setIsDragging(false);
    setDragOffset({ x: 0, y: 0 });
    setPhase('unmasking');
    revealTimerRef.current = window.setTimeout(() => {
      setPhase('revealed');
    }, 820);
  }, [phase]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'masked') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !pointerStartRef.current || phase !== 'masked') return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    // 允许向上或向右轻划揭开，限制微移幅度保持手感顺滑
    setDragOffset({
      x: Math.max(-70, Math.min(130, dx)),
      y: Math.max(-130, Math.min(45, dy)),
    });
  };

  const handlePointerUp = () => {
    if (!isDragging || phase !== 'masked') return;
    const distance = Math.hypot(dragOffset.x, dragOffset.y);
    pointerStartRef.current = null;
    setIsDragging(false);

    // 轻点（< 10px）或拖过阈值（> 52px）均优雅触发揭面
    if (distance < 10 || distance > 52) {
      triggerUnmask();
    } else {
      setDragOffset({ x: 0, y: 0 });
    }
  };

  const dragProgress = Math.min(1, Math.hypot(dragOffset.x, dragOffset.y) / 110);

  if (phase === 'calibrating') {
    return (
      <div className="analyzing-page" role="status" aria-live="polite">
        <div className="prism-loader" aria-hidden="true">
          <div className="prism-ring" />
          <svg className="prism-svg" viewBox="0 0 120 120" fill="none">
            <path
              d="M60 18L22 92L60 74L98 92L60 18Z"
              stroke="url(#loaderGrad)"
              strokeWidth="2.4"
              fill="rgba(109,40,217,0.08)"
            />
            <path
              d="M60 18V74"
              stroke="url(#loaderGrad)"
              strokeWidth="1.6"
              strokeDasharray="3 3"
            />
            <defs>
              <linearGradient id="loaderGrad" x1="22" y1="18" x2="98" y2="92" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#6D28D9" />
                <stop offset="50%" stopColor="#0EA5E9" />
                <stop offset="100%" stopColor="#059669" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <h2 className="analyzing-title">棱镜析光中</h2>
        <p className="analyzing-step">{CALIBRATE_HINTS[hintIdx]}</p>
      </div>
    );
  }

  const isRevealed = phase === 'revealed';
  const isUnmasking = phase === 'unmasking';

  return (
    <div
      className={`ceremony-stage phase-${phase}`}
      style={
        {
          '--ceremony-accent': theme.accent,
          '--ceremony-dark': theme.accentDark,
          '--ceremony-soft': theme.softBg,
          '--ceremony-gradient': theme.gradient,
        } as React.CSSProperties
      }
    >
      <div className="ceremony-ambient-glow" aria-hidden="true" />

      <div className="ceremony-topbar">
        <span className="ceremony-kicker">
          {isRevealed ? '✦ UNMASKED · 真实人格已揭晓' : 'UNMASKING CEREMONY · 揭面仪式'}
        </span>
        {!isRevealed && (
          <button type="button" className="ceremony-skip-btn" onClick={onEnterReport}>
            跳过仪式 →
          </button>
        )}
      </div>

      <div className="ceremony-header-copy">
        {!isRevealed ? (
          <>
            <h2 className="ceremony-prompt-title">
              在日常的世界里，我们总戴着一副恰如其分的面具
            </h2>
            <p className="ceremony-prompt-sub">
              轻触或向上划开这枚棱镜假面，看见你性格深处的真实肖像
            </p>
          </>
        ) : (
          <div className="ceremony-revealed-head">
            <span className="ceremony-group-chip">{theme.name}</span>
            <h1 className="ceremony-type-code">{evaluation.fullCode}</h1>
            <div className="ceremony-type-name">
              <strong>{profile.name}</strong>
              <span>{profile.englishName}</span>
            </div>
          </div>
        )}
      </div>

      {/* 中央肖像剧场画框 + 3D 可拖拽棱镜假面 */}
      <div className="ceremony-frame-wrap">
        <div className={`ceremony-portrait-frame ${isRevealed ? 'is-lit' : ''}`}>
          <img
            src={portraitSrc}
            alt={`${profile.code} ${profile.name} 人格人物画像`}
            className="ceremony-portrait-img"
            style={
              phase === 'masked' && isDragging
                ? {
                    filter: `blur(${(18 * (1 - dragProgress * 0.72)).toFixed(1)}px) brightness(${(
                      0.4 +
                      dragProgress * 0.45
                    ).toFixed(2)}) saturate(${(0.35 + dragProgress * 0.65).toFixed(2)})`,
                  }
                : undefined
            }
          />
          <div className="ceremony-portrait-vignette" aria-hidden="true" />

          {/* 揭面瞬间的阵营流光粒子迸发 */}
          {(isUnmasking || isRevealed) && (
            <div className="ceremony-shards" aria-hidden="true">
              {SHARD_PARTICLES.map((p, idx) => (
                <span
                  key={idx}
                  className="ceremony-shard"
                  style={
                    {
                      '--dx': p.dx,
                      '--dy': p.dy,
                      width: `${p.size}px`,
                      height: `${p.size}px`,
                      animationDelay: p.delay,
                      opacity: p.opacity,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
          )}

          {/* 3D 金丝棱镜假面覆盖层（可拖拽/轻触摘下） */}
          {!isRevealed && (
            <div
              className={`ceremony-mask-layer ${isUnmasking ? 'lifting' : ''} ${isDragging ? 'dragging' : ''}`}
              role="button"
              tabIndex={0}
              aria-label="点击或向上滑动摘下面具，揭晓真实人格"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  triggerUnmask();
                }
              }}
              style={
                isDragging
                  ? {
                      transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) rotate(${(
                        dragOffset.x * 0.08 -
                        dragOffset.y * 0.06
                      ).toFixed(1)}deg) scale(${(1 + dragProgress * 0.06).toFixed(3)})`,
                    }
                  : undefined
              }
            >
              <div className="mask-halo-ring" aria-hidden="true" />
              <svg className="prism-mask-svg" viewBox="0 0 280 180" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="maskGold" x1="20" y1="20" x2="260" y2="160" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FFF7DF" />
                    <stop offset="45%" stopColor="#E6C67C" />
                    <stop offset="100%" stopColor="#9A7838" />
                  </linearGradient>
                  <linearGradient id="maskGlass" x1="140" y1="16" x2="140" y2="164" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
                    <stop offset="55%" stopColor="rgba(30,27,54,0.72)" />
                    <stop offset="100%" stopColor="rgba(18,16,34,0.88)" />
                  </linearGradient>
                </defs>
                {/* 外羽翼形雕塑半面具轮廓 */}
                <path
                  d="M140 24 L176 44 C208 42 238 30 258 46 C264 74 248 112 222 132 C196 150 166 144 140 162 C114 144 84 150 58 132 C32 112 16 74 22 46 C42 30 72 42 104 44 Z"
                  fill="url(#maskGlass)"
                  stroke="url(#maskGold)"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />
                {/* 内部几何棱镜折射切线 */}
                <path
                  d="M140 24 L140 162 M104 44 L140 94 L176 44 M58 132 L140 112 L222 132"
                  stroke="url(#maskGold)"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />
                {/* 左侧优雅凤眼镂空 */}
                <path
                  d="M58 84 C74 68 102 68 118 85 C102 98 76 100 58 84 Z"
                  fill="#0B0A16"
                  fillOpacity="0.72"
                  stroke="url(#maskGold)"
                  strokeWidth="2"
                />
                {/* 右侧优雅凤眼镂空 */}
                <path
                  d="M222 84 C206 68 178 68 162 85 C178 98 204 100 222 84 Z"
                  fill="#0B0A16"
                  fillOpacity="0.72"
                  stroke="url(#maskGold)"
                  strokeWidth="2"
                />
                {/* 眉心悬浮棱镜菱晶 */}
                <path
                  d="M140 38 L151 58 L140 76 L129 58 Z"
                  fill="url(#maskGold)"
                  fillOpacity="0.92"
                />
                <circle cx="140" cy="57" r="3.5" fill="#FFFFFF" />
              </svg>
              <span className="mask-touch-pill">
                <i className="mask-touch-dot" />
                点击或向上轻划摘下面具
              </span>
            </div>
          )}

          {isRevealed && (
            <div className="ceremony-portrait-caption">
              <span>{evaluation.identity === 'A' ? 'A · 笃定平稳型' : 'T · 谨慎敏锐型'}</span>
              <span>{profile.rarity}</span>
            </div>
          )}
        </div>
      </div>

      {/* 底部行动区 */}
      <div className="ceremony-footer">
        {!isRevealed ? (
          <button
            type="button"
            className="btn-ceremony-unmask"
            disabled={isUnmasking}
            onClick={triggerUnmask}
          >
            {isUnmasking ? '正在揭开真实面容…' : '✦ 摘下面具，揭晓真实人格'}
          </button>
        ) : (
          <div className="ceremony-revealed-footer">
            <p className="ceremony-oneliner">{profile.oneLiner}</p>
            <div className="ceremony-actions">
              <button type="button" className="btn-ceremony-primary" onClick={onEnterReport}>
                进入我的深度人格报告 →
              </button>
              <button type="button" className="btn-ceremony-ghost" onClick={onQuickPoster}>
                生成高清人物海报
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
