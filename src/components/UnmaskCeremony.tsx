import { useCallback, useEffect, useRef, useState } from 'react';
import { getPortraitUrl, preloadPortrait } from '../data/portraits';
import { GROUP_THEMES, MBTI_PROFILES } from '../data/types';
import type { MbtiEvaluation } from '../engine/scoring';
import { OPERA_MASKS, OperaFanSvg, SichuanOperaMask } from './SichuanOperaMasks';

interface UnmaskCeremonyProps {
  evaluation: MbtiEvaluation;
  onEnterReport: () => void;
  onQuickPoster: () => void;
}

type CeremonyPhase = 'calibrating' | 'masked' | 'changing' | 'revealed';
type SweepMode = 'idle' | 'right' | 'left' | 'final';

const CALIBRATE_HINTS = [
  '正在校准五维正反向连续谱…',
  '锦官戏台幕启，正在凝练你的人格真容…',
];

const SHARD_PARTICLES = Array.from({ length: 24 }, (_, i) => {
  const angle = (i / 24) * Math.PI * 2 + (i % 3) * 0.14;
  const dist = 116 + (i % 4) * 44;
  return {
    dx: `${Math.round(Math.cos(angle) * dist)}px`,
    dy: `${Math.round(Math.sin(angle) * dist - 22)}px`,
    size: 5 + (i % 4) * 2.5,
    delay: `${(i % 6) * 32}ms`,
    opacity: 0.76 + (i % 3) * 0.08,
    isCrimson: i % 3 === 0,
  };
});

export function UnmaskCeremony({
  evaluation,
  onEnterReport,
  onQuickPoster,
}: UnmaskCeremonyProps) {
  const [phase, setPhase] = useState<CeremonyPhase>('calibrating');
  const [hintIdx, setHintIdx] = useState(0);
  const [maskIndex, setMaskIndex] = useState(0);
  const [sweepMode, setSweepMode] = useState<SweepMode>('idle');
  const [sweepSeq, setSweepSeq] = useState(0);
  const [maskBursting, setMaskBursting] = useState(false);

  const timersRef = useRef<number[]>([]);
  const profile = MBTI_PROFILES[evaluation.baseType];
  const theme = GROUP_THEMES[profile.group];
  const portraitSrc = getPortraitUrl(evaluation.baseType);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  // 第一阶段：简短析光 + 并行预加载真实人物插画，确保变脸揭晓 0 闪烁
  useEffect(() => {
    let cancelled = false;
    const tHint = window.setTimeout(() => setHintIdx(1), 420);
    const minWait = new Promise<void>((res) => window.setTimeout(res, 860));

    Promise.all([minWait, preloadPortrait(evaluation.baseType, 3200)]).then(() => {
      if (!cancelled) {
        setPhase('masked');
      }
    });

    return () => {
      cancelled = true;
      window.clearTimeout(tHint);
      clearScheduledTimers();
    };
  }, [evaluation.baseType, clearScheduledTimers]);

  // 一点即触发：水袖拂面 → 瞬息三连川剧变脸 → 破雾显真容（约 1.55 秒一气呵成）
  const triggerFaceChange = useCallback(() => {
    if (phase !== 'masked') return;
    clearScheduledTimers();

    setPhase('changing');
    setMaskBursting(false);

    const schedule = (ms: number, fn: () => void) => {
      const id = window.setTimeout(fn, ms);
      timersRef.current.push(id);
    };

    // 第一拍：蜀红水袖自左向右拂过，瞬间一变「靛青智谋脸」
    setSweepMode('right');
    setSweepSeq((n) => n + 1);
    schedule(165, () => setMaskIndex(1));

    // 第二拍：水袖反手自右向左拂过，瞬间二变「蜀竹灵韵脸」
    schedule(490, () => {
      setSweepMode('left');
      setSweepSeq((n) => n + 1);
    });
    schedule(655, () => setMaskIndex(2));

    // 第三拍：鎏金回袖凌厉扫开，闪现压轴「玄金华彩脸」后化作朱金星火显露真容
    schedule(980, () => {
      setSweepMode('final');
      setSweepSeq((n) => n + 1);
    });
    schedule(1135, () => setMaskIndex(3));
    schedule(1270, () => setMaskBursting(true));
    schedule(1560, () => {
      setSweepMode('idle');
      setPhase('revealed');
    });
  }, [phase, clearScheduledTimers]);

  // 揭晓后也支持随时再看一遍川剧变脸
  const replayInStage = useCallback(() => {
    clearScheduledTimers();
    setMaskIndex(0);
    setSweepMode('idle');
    setMaskBursting(false);
    setPhase('masked');
  }, [clearScheduledTimers]);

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
              fill="rgba(185,28,28,0.08)"
            />
            <path
              d="M60 18V74"
              stroke="url(#loaderGrad)"
              strokeWidth="1.6"
              strokeDasharray="3 3"
            />
            <defs>
              <linearGradient id="loaderGrad" x1="22" y1="18" x2="98" y2="92" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#DC2626" />
                <stop offset="50%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#6D28D9" />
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
  const isChanging = phase === 'changing';
  const activeMask = OPERA_MASKS[maskIndex];

  return (
    <div
      className={`ceremony-stage phase-${phase}`}
      style={
        {
          '--ceremony-accent': theme.accent,
          '--ceremony-dark': theme.accentDark,
          '--ceremony-soft': theme.softBg,
          '--ceremony-gradient': theme.gradient,
          '--mask-spark': activeMask.sparkColor,
        } as React.CSSProperties
      }
    >
      <div className="ceremony-ambient-glow" aria-hidden="true" />
      <div className="ceremony-bamboo-deco left" aria-hidden="true" />
      <div className="ceremony-bamboo-deco right" aria-hidden="true" />

      <div className="ceremony-topbar">
        <span className="ceremony-kicker">
          {isRevealed
            ? '✦ 真容已现 · 本我人格揭晓'
            : 'SICHUAN FACE-CHANGING · 锦官变脸仪式'}
        </span>
        {!isRevealed ? (
          <button type="button" className="ceremony-skip-btn" onClick={onEnterReport}>
            跳过仪式 →
          </button>
        ) : (
          <button type="button" className="ceremony-skip-btn" onClick={replayInStage}>
            ↺ 再赏变脸
          </button>
        )}
      </div>

      <div className="ceremony-header-copy">
        {!isRevealed ? (
          <>
            <h2 className="ceremony-prompt-title">
              人间千面如川戏，拂袖一变见真容
            </h2>
            <p className="ceremony-prompt-sub">
              {isChanging
                ? `水袖翻飞 · ${activeMask.sub}（${activeMask.label}）`
                : '轻点一下川剧脸谱，看三叠巴蜀脸谱瞬息流转，褪尽假面见本我'}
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

      {/* 中央锦官戏台画框 + 国潮川剧变脸舞台 */}
      <div className="ceremony-frame-wrap">
        <div
          className={`ceremony-portrait-frame ${isRevealed ? 'is-lit' : ''} ${
            maskBursting ? 'is-bursting' : ''
          }`}
        >
          {/* 戏台鎏金回纹四角饰 */}
          <span className="stage-corner tl" aria-hidden="true" />
          <span className="stage-corner tr" aria-hidden="true" />
          <span className="stage-corner bl" aria-hidden="true" />
          <span className="stage-corner br" aria-hidden="true" />

          <img
            src={portraitSrc}
            alt={`${profile.code} ${profile.name} 人格人物画像`}
            className="ceremony-portrait-img"
          />
          <div className="ceremony-portrait-vignette" aria-hidden="true" />

          {/* 终极破面瞬间的朱砂鎏金星火迸发 */}
          {(maskBursting || isRevealed) && (
            <div className="ceremony-shards" aria-hidden="true">
              {SHARD_PARTICLES.map((p, idx) => (
                <span
                  key={idx}
                  className={`ceremony-shard ${p.isCrimson ? 'is-crimson' : ''}`}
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

          {/* 川剧变脸全脸面具层（点击一次触发三连变脸 → 揭晓） */}
          {!isRevealed && (
            <div
              className={`ceremony-mask-layer ${isChanging ? 'is-changing' : ''} ${
                maskBursting ? 'burst-out' : ''
              }`}
              role="button"
              tabIndex={0}
              aria-label="点击川剧脸谱，触发拂袖变脸并揭晓真实人格"
              onClick={triggerFaceChange}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  triggerFaceChange();
                }
              }}
            >
              <div className="mask-halo-ring" aria-hidden="true" />

              {/* 变脸瞬间的竖排朱砂印章标签 */}
              <div key={`seal-${activeMask.id}`} className={`opera-seal-badge ${isChanging ? 'flash' : ''}`}>
                <span>{activeMask.seal}</span>
              </div>

              {/* 核心川剧全脸脸谱（切换 key 触发干脆瞬变弹动） */}
              <div key={activeMask.id} className={`opera-mask-holder ${isChanging ? 'snap-in' : ''}`}>
                <SichuanOperaMask maskId={activeMask.id} />
              </div>

              {/* 点睛川剧红金折扇（待机微摆，变脸时随势收拂） */}
              <div className={`opera-fan-wrap ${isChanging ? 'fan-flick' : ''}`} aria-hidden="true">
                <OperaFanSvg />
              </div>

              {!isChanging && (
                <span className="mask-touch-pill">
                  <i className="mask-touch-dot" />
                  轻点脸谱 · 拂袖变脸
                </span>
              )}
            </div>
          )}

          {/* 水袖拂面流光幕（随每次变脸凌厉横扫过画框） */}
          {sweepMode !== 'idle' && (
            <div
              key={sweepSeq}
              className={`opera-sleeve-veil sweep-${sweepMode}`}
              style={{ '--sleeve-bg': activeMask.sleeveGradient } as React.CSSProperties}
              aria-hidden="true"
            />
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
            disabled={isChanging}
            onClick={triggerFaceChange}
          >
            {isChanging ? `川韵变脸中 · ${activeMask.label}…` : '✦ 拂袖变脸，揭晓真实人格'}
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
