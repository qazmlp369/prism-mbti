import { useState } from 'react';
import type { GroupTheme } from '../data/types';
import { DIMENSION_META } from '../engine/scoring';
import type { EasterEggReport } from '../engine/telemetry';

interface EasterEggEnvelopeProps {
  easterEgg: EasterEggReport;
  theme: GroupTheme;
  isOpened: boolean;
  onOpen: () => void;
  onCopyWhisper: () => void;
}

const SPARKS = [
  { x: '-110px', y: '-68px', delay: '0ms', size: 8, color: '#A78BFA' },
  { x: '-65px', y: '-105px', delay: '40ms', size: 6, color: '#34D399' },
  { x: '0px', y: '-120px', delay: '70ms', size: 9, color: '#FBBF24' },
  { x: '72px', y: '-98px', delay: '30ms', size: 7, color: '#38BDF8' },
  { x: '118px', y: '-55px', delay: '60ms', size: 8, color: '#F472B6' },
  { x: '-96px', y: '20px', delay: '90ms', size: 6, color: '#60A5FA' },
  { x: '105px', y: '28px', delay: '80ms', size: 6, color: '#C084FC' },
  { x: '38px', y: '-74px', delay: '110ms', size: 5, color: '#FDE68A' },
];

export function EasterEggEnvelope({
  easterEgg,
  theme,
  isOpened,
  onOpen,
  onCopyWhisper,
}: EasterEggEnvelopeProps) {
  const [bursting, setBursting] = useState(false);

  const handleBreakSeal = () => {
    setBursting(true);
    window.setTimeout(() => {
      onOpen();
    }, 260);
  };

  if (!isOpened) {
    return (
      <section className="egg-section" id="easter-egg-section" aria-label="测试末尾隐藏彩蛋">
        <div className={`egg-envelope-card ${bursting ? 'is-bursting' : ''}`}>
          <div className="egg-envelope-flap" aria-hidden="true" />
          <div className="egg-envelope-content">
            <span className="egg-kicker">HIDDEN ARCHIVE · 文末小彩蛋</span>
            <h3 className="egg-closed-title">你有一封未拆封的「潜意识观察档案」</h3>
            <p className="egg-closed-desc">
              在刚才的 <strong>{easterEgg.durationFormatted}</strong> 里，棱镜在本地悄悄记录下了几个连你自己都未必留意的小细节——包括你停顿最久的那一道题，以及你面对自我剖析时的真实心境。
            </p>

            <div className="wax-seal-wrap">
              <button
                type="button"
                className="wax-seal-btn"
                onClick={handleBreakSeal}
                aria-label="点击火漆印章拆封潜意识观察档案"
              >
                <span className="wax-seal-ring" />
                <span className="wax-seal-core">
                  <strong>拆封</strong>
                  <small>点击开启彩蛋</small>
                </span>
              </button>
              {bursting && (
                <div className="egg-sparks" aria-hidden="true">
                  {SPARKS.map((s, i) => (
                    <span
                      key={i}
                      className="egg-spark-dot"
                      style={
                        {
                          '--sx': s.x,
                          '--sy': s.y,
                          width: `${s.size}px`,
                          height: `${s.size}px`,
                          background: s.color,
                          animationDelay: s.delay,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </div>
              )}
            </div>
            <span className="egg-privacy-note">纯本地即时分析 · 不上传任何作答数据</span>
          </div>
        </div>
      </section>
    );
  }

  const hesitated = easterEgg.mostHesitated;
  const fastest = easterEgg.fastestInstinct;

  return (
    <section className="egg-section" id="easter-egg-section" aria-label="潜意识观察档案彩蛋内容">
      <div className="egg-opened-card">
        <div className="egg-opened-header">
          <div>
            <span className="egg-kicker" style={{ color: theme.accent }}>
              ✦ UNSEALED · 潜意识观察档案（彩蛋）
            </span>
            <div className="egg-title-row">
              <span
                className="egg-hidden-badge"
                style={{ background: theme.softBg, color: theme.accent }}
              >
                {easterEgg.hiddenBadge}
              </span>
              <h3 className="egg-persona-title">{easterEgg.hiddenTitle}</h3>
            </div>
            <p className="egg-persona-desc">{easterEgg.hiddenDesc}</p>
          </div>
        </div>

        <div className="egg-metrics-row">
          <div className="egg-metric-pill">
            <span>总作答耗时</span>
            <strong>{easterEgg.durationFormatted}</strong>
          </div>
          <div className="egg-metric-pill">
            <span>均题决策速度</span>
            <strong>{easterEgg.avgSecPerQuestion} 秒/题</strong>
          </div>
          <div className="egg-metric-pill">
            <span>回头修改次数</span>
            <strong>{easterEgg.totalChanges === 0 ? '零反悔' : `${easterEgg.totalChanges} 次`}</strong>
          </div>
          <div className="egg-metric-pill">
            <span>强表态 / 中立比</span>
            <strong>
              {easterEgg.extremePct}% / {easterEgg.neutralPct}%
            </strong>
          </div>
        </div>

        <div className="egg-cards-grid">
          {hesitated && (
            <div className="egg-insight-box">
              <div className="egg-box-head">
                <span className="egg-box-tag">最让你纠结的一道题</span>
                <span className="egg-box-meta">
                  第 {hesitated.questionNumber} 题 · 停留 {hesitated.seconds} 秒
                  {hesitated.changeCount > 0 ? ` · 改选 ${hesitated.changeCount} 次` : ''}
                </span>
              </div>
              <blockquote className="egg-quote">“{hesitated.question.text}”</blockquote>
              <div className="egg-choice-trace">
                <span className="egg-dim-tag">
                  {DIMENSION_META[hesitated.question.dimension].title} · {hesitated.question.facet}
                </span>
                {hesitated.changedMind && hesitated.firstLabel ? (
                  <span className="egg-trace-pill">
                    第一直觉「{hesitated.firstLabel}」 → 最终改为「{hesitated.finalLabel}」
                  </span>
                ) : (
                  <span className="egg-trace-pill">最终选择了「{hesitated.finalLabel}」</span>
                )}
              </div>
              <p className="egg-insight-text">{hesitated.insight}</p>
            </div>
          )}

          {fastest && (
            <div className="egg-insight-box">
              <div className="egg-box-head">
                <span className="egg-box-tag egg-tag-fast">最毫不犹豫的本能之题</span>
                <span className="egg-box-meta">
                  第 {fastest.questionNumber} 题 · 仅用 {fastest.seconds} 秒
                </span>
              </div>
              <blockquote className="egg-quote">“{fastest.question.text}”</blockquote>
              <div className="egg-choice-trace">
                <span className="egg-dim-tag">
                  {DIMENSION_META[fastest.question.dimension].title} · {fastest.question.facet}
                </span>
                <span className="egg-trace-pill">果断选了「{fastest.finalLabel}」</span>
              </div>
              <p className="egg-insight-text">{fastest.insight}</p>
            </div>
          )}
        </div>

        <div className="egg-whisper-letter" style={{ background: theme.softBg, borderColor: theme.border }}>
          <div className="egg-letter-top">
            <span style={{ color: theme.accent }}>✉ 写给此刻的你 · {easterEgg.timeSlotLabel}</span>
            <button type="button" className="btn-ghost btn-xs" onClick={onCopyWhisper}>
              复制签文
            </button>
          </div>
          <p className="egg-letter-greeting">{easterEgg.timeSlotGreeting}</p>
          <p className="egg-letter-whisper" style={{ color: theme.accentDark }}>
            「{easterEgg.personalityWhisper}」
          </p>
        </div>
      </div>
    </section>
  );
}
