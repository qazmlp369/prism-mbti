import { useState } from 'react';
import { COGNITIVE_FUNCTIONS, STACK_ROLE_LABELS, TYPE_FUNCTION_STACKS, type MbtiBaseType } from '../data/cognitive';
import { getPortraitUrl } from '../data/portraits';
import { GROUP_THEMES, MBTI_PROFILES } from '../data/types';
import { DIMENSION_META, type MbtiEvaluation } from '../engine/scoring';
import type { EasterEggReport } from '../engine/telemetry';
import { EasterEggEnvelope } from './EasterEggEnvelope';

interface ResultViewProps {
  evaluation: MbtiEvaluation;
  easterEgg: EasterEggReport;
  eggOpened: boolean;
  onEggOpenedChange: (opened: boolean) => void;
  onOpenPoster: (includeEggTitle: boolean) => void;
  onReplayCeremony: () => void;
  onRetake: () => void;
  onBackHome: () => void;
  onInspectType: (code: MbtiBaseType) => void;
  onToast: (message: string) => void;
}

const DIM_ORDER = ['EI', 'SN', 'TF', 'JP', 'AT'] as const;

export function ResultView({
  evaluation,
  easterEgg,
  eggOpened,
  onEggOpenedChange,
  onOpenPoster,
  onReplayCeremony,
  onRetake,
  onBackHome,
  onInspectType,
  onToast,
}: ResultViewProps) {
  const [portraitLoaded, setPortraitLoaded] = useState(false);

  const profile = MBTI_PROFILES[evaluation.baseType];
  const theme = GROUP_THEMES[profile.group];
  const stack = TYPE_FUNCTION_STACKS[evaluation.baseType];
  const portraitSrc = getPortraitUrl(evaluation.baseType);

  const handleCopySummary = () => {
    const dimsText = DIM_ORDER.map((key) => {
      const d = evaluation.dimensions[key];
      const meta = DIMENSION_META[key];
      const winName = d.winnerCode === d.leftCode ? meta.left.name : meta.right.name;
      return `${meta.title}:${winName}(${d.dominantPct}%)`;
    }).join(' | ');
    const eggLine = eggOpened ? `\n潜意识彩蛋称号：${easterEgg.hiddenTitle}` : '';
    const text = `我在「棱镜人格 · MBTI 深度测评」测出的结果是 ${evaluation.fullCode}（${profile.name}）\n${profile.oneLiner}\n${dimsText}${eggLine}\n在线测评：https://qazmlp369.github.io/my-products-site/apps/mbti-test/`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(
        () => onToast('已复制人格结果摘要'),
        () => onToast('复制失败，请手动截图分享'),
      );
    } else {
      onToast('当前环境不支持剪贴板，请点击保存海报');
    }
  };

  const handleCopyWhisper = () => {
    const text = `【棱镜人格 · 潜意识彩蛋】\n我的隐藏称号：${easterEgg.hiddenTitle}\n给此刻的自己：「${easterEgg.personalityWhisper}」`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(
        () => onToast('已复制彩蛋签文'),
        () => onToast('复制失败'),
      );
    }
  };

  const scrollToEgg = () => {
    document.getElementById('easter-egg-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div
      className="result-page"
      style={
        {
          '--result-accent': theme.accent,
          '--result-accent-dark': theme.accentDark,
          '--result-soft': theme.softBg,
          '--result-border': theme.border,
        } as React.CSSProperties
      }
    >
      {/* 顶部高定人物杂志双栏 Hero 舞台 */}
      <section className="result-hero" style={{ background: theme.gradient }}>
        <div className="result-hero-glow" aria-hidden="true" />
        <div className="result-hero-top">
          <span className="result-group-pill">
            {theme.name} · 人群参考 {profile.rarity}
          </span>
          <div className="result-top-right">
            <span className="result-mode-pill">
              {evaluation.mode === 'full' ? '60 题专业完整版' : '28 题快速精简版'}
            </span>
            <button
              type="button"
              className="result-replay-pill"
              onClick={onReplayCeremony}
              title="重新体验摘下面具的揭晓动效"
            >
              ✦ 重温摘面具仪式
            </button>
          </div>
        </div>

        <div className="result-hero-split">
          <div className="result-hero-main">
            <div className="result-code-wrap">
              <h1 className="result-code">{evaluation.fullCode}</h1>
              <div className="result-name-group">
                <strong className="result-cn-name">{profile.name}</strong>
                <span className="result-en-name">{profile.englishName}</span>
                <span className="result-identity-tag">
                  {evaluation.identity === 'A' ? 'A · 笃定平稳型' : 'T · 谨慎敏锐型'}
                </span>
              </div>
            </div>

            <p className="result-oneliner">{profile.oneLiner}</p>
            <p className="result-motto">“{profile.motto}”</p>

            <div className="result-hero-actions">
              <button
                type="button"
                className="btn-hero-solid"
                onClick={() => onOpenPoster(eggOpened)}
              >
                预览并保存人物海报
              </button>
              <button type="button" className="btn-hero-glass" onClick={handleCopySummary}>
                复制结果摘要
              </button>
              <button type="button" className="btn-hero-glass" onClick={scrollToEgg}>
                {eggOpened ? '查看潜意识彩蛋 ↓' : '拆封文末小彩蛋 ✉'}
              </button>
            </div>
          </div>

          <div className="result-portrait-showcase">
            <div className={`result-portrait-card ${portraitLoaded ? 'loaded' : ''}`}>
              <img
                src={portraitSrc}
                alt={`${profile.code} ${profile.name} 动漫人物立绘`}
                onLoad={() => setPortraitLoaded(true)}
              />
              <div className="result-portrait-tag">
                <span>{profile.code}</span>
                <em>{profile.name}</em>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 边缘双栖诚实提醒（仅存在双栖维度时呈现） */}
      {evaluation.alternateTypes.length > 0 && (
        <section className="borderline-banner">
          <div className="borderline-icon" aria-hidden="true">⚖</div>
          <div className="borderline-body">
            <h3>检测到「双栖边缘」维度（50%~56% 连续谱区间）</h3>
            <p>
              真实心理学中人格是连续谱而非绝对二分盒。你在{' '}
              <strong>
                {evaluation.borderlineDimensions
                  .map((k) => DIMENSION_META[k].title)
                  .join('、')}
              </strong>{' '}
              维度上非常接近均衡点，说明你能根据场景灵活切换。建议同时对比查看相邻人格档案：
            </p>
            <div className="borderline-chips">
              {evaluation.alternateTypes.map((alt) => (
                <button
                  key={alt}
                  type="button"
                  className="alt-type-btn"
                  onClick={() => onInspectType(alt)}
                >
                  对比 {alt} · {MBTI_PROFILES[alt].name} ›
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 五维人格连续谱 */}
      <section className="report-card">
        <div className="card-head">
          <div>
            <h2>五维人格连续谱</h2>
            <p>展示每个维度双极的精确权重分布与倾向清晰度</p>
          </div>
        </div>

        <div className="dimensions-list">
          {DIM_ORDER.map((key) => {
            const d = evaluation.dimensions[key];
            const meta = DIMENSION_META[key];
            const isLeft = d.winnerCode === d.leftCode;
            return (
              <div key={key} className="dim-row">
                <div className="dim-row-head">
                  <div className="dim-title-group">
                    <strong>{meta.title}</strong>
                    <span className={`clarity-pill ${d.isBorderline ? 'is-borderline' : ''}`}>
                      {d.clarityLabel}
                    </span>
                  </div>
                  <span className="dim-desc-hint">
                    {isLeft ? meta.left.desc : meta.right.desc}
                  </span>
                </div>

                <div className="dim-bar-labels">
                  <span className={isLeft ? 'pole-winner' : 'pole-other'}>
                    {meta.left.name} <b>{d.leftPct}%</b>
                  </span>
                  <span className={!isLeft ? 'pole-winner' : 'pole-other'}>
                    <b>{d.rightPct}%</b> {meta.right.name}
                  </span>
                </div>

                <div className="dim-bar-track">
                  <span className="dim-center-tick" aria-hidden="true" />
                  <div
                    className={`dim-bar-fill ${isLeft ? 'from-left' : 'from-right'}`}
                    style={{
                      width: `${isLeft ? d.leftPct : d.rightPct}%`,
                      background: theme.accent,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 核心人格肖像与日常真实写照 */}
      <section className="report-grid-two">
        <article className="report-card">
          <div className="card-head">
            <h2>核心人格画像</h2>
          </div>
          <p className="portrait-text">{profile.portrait}</p>
          <div className="figures-row">
            <span className="figures-label">文化原型参考：</span>
            {profile.figures.map((fig) => (
              <span key={fig} className="figure-chip">
                {fig}
              </span>
            ))}
          </div>
        </article>

        <article className="report-card">
          <div className="card-head">
            <h2>你可能正悄悄点头</h2>
            <p>3 个属于 {profile.code} 的真实日常切片</p>
          </div>
          <ul className="truths-list">
            {profile.dailyTruths.map((item, idx) => (
              <li key={idx}>
                <span className="truth-num">0{idx + 1}</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </article>
      </section>

      {/* 荣格八维认知功能栈 */}
      <section className="report-card">
        <div className="card-head">
          <div>
            <h2>荣格八维认知功能栈（{stack.dominant} · {stack.auxiliary} · {stack.tertiary} · {stack.inferior}）</h2>
            <p>基于 Grant-Brownsword 经典模型与你的五维倾向强度动态估算</p>
          </div>
        </div>

        <div className="stack-primary-grid">
          {STACK_ROLE_LABELS.map((roleInfo, idx) => {
            const fnCode = stack[roleInfo.key];
            const fn = COGNITIVE_FUNCTIONS[fnCode];
            const scoreObj = evaluation.cognitiveScores.find((c) => c.code === fnCode);
            return (
              <div key={roleInfo.key} className={`stack-fn-card ${idx === 0 ? 'is-dominant' : ''}`}>
                <div className="stack-fn-top">
                  <span className="stack-fn-code">{fn.code}</span>
                  <span className="stack-fn-role">{roleInfo.label}</span>
                  <span className="stack-fn-score">{scoreObj?.score ?? 50}</span>
                </div>
                <h3>
                  {fn.name} <small>{fn.shortTag}</small>
                </h3>
                <p className="stack-fn-summary">{fn.summary}</p>
                <p className="stack-fn-sign">日常表现：{fn.everydaySign}</p>
              </div>
            );
          })}
        </div>

        <div className="eight-bars-block">
          <div className="eight-bars-title">八维全谱活跃倾向（含阴影 4 维参考）</div>
          <div className="eight-bars-grid">
            {evaluation.cognitiveScores.map((item) => (
              <div key={item.code} className={`eight-bar-item ${item.role === 'shadow' ? 'is-shadow' : ''}`}>
                <div className="eight-bar-label">
                  <strong>{item.code}</strong>
                  <span>{item.name}</span>
                </div>
                <div className="eight-bar-track">
                  <div
                    className="eight-bar-fill"
                    style={{
                      width: `${item.score}%`,
                      background: item.role === 'shadow' ? '#A1A1AA' : theme.accent,
                    }}
                  />
                </div>
                <span className="eight-bar-val">{item.score}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 核心天赋 vs 常见盲区 */}
      <section className="report-grid-two">
        <article className="report-card">
          <div className="card-head">
            <h2>核心天赋优势</h2>
          </div>
          <ul className="bullet-list bullet-positive">
            {profile.strengths.map((s, idx) => (
              <li key={idx}>{s}</li>
            ))}
          </ul>
        </article>

        <article className="report-card">
          <div className="card-head">
            <h2>真实成长盲区</h2>
          </div>
          <ul className="bullet-list bullet-caution">
            {profile.blindSpots.map((b, idx) => (
              <li key={idx}>{b}</li>
            ))}
          </ul>
        </article>
      </section>

      {/* 高压失衡态与自救指南 */}
      <section className="report-card stress-card">
        <div className="card-head">
          <div>
            <h2>高压失衡态（劣势功能 {stack.inferior} 反噬）与自救路径</h2>
            <p>每个人在极度疲惫时都会呈现反常一面，看见机制就能温柔稳住自己</p>
          </div>
        </div>
        <div className="stress-grid">
          <div className="stress-cell">
            <span className="stress-label">典型触发诱因</span>
            <p>{profile.stressGrip.trigger}</p>
          </div>
          <div className="stress-cell">
            <span className="stress-label">常见反噬表现</span>
            <p>{profile.stressGrip.symptom}</p>
          </div>
          <div className="stress-cell stress-cell-recovery">
            <span className="stress-label">切实自救建议</span>
            <p>{profile.stressGrip.recovery}</p>
          </div>
        </div>
      </section>

      {/* 亲密关系与适配职业 */}
      <section className="report-grid-two">
        <article className="report-card">
          <div className="card-head">
            <h2>亲密关系与人际契合</h2>
          </div>
          <p className="detail-para">{profile.relationships.style}</p>
          <div className="matches-row">
            <span className="matches-label">高共鸣搭档参考：</span>
            {profile.relationships.idealMatches.map((m) => (
              <button
                key={m}
                type="button"
                className="match-pill-btn"
                onClick={() => onInspectType(m)}
              >
                {m} · {MBTI_PROFILES[m].name} ›
              </button>
            ))}
          </div>
          <div className="growth-tip-box">
            <strong>关系小建议：</strong>
            {profile.relationships.growthTip}
          </div>
        </article>

        <article className="report-card">
          <div className="card-head">
            <h2>适配领域与工作节奏</h2>
          </div>
          <p className="detail-para">{profile.workStyle}</p>
          <div className="career-chips">
            {profile.careers.map((career) => (
              <span key={career} className="career-chip">
                {career}
              </span>
            ))}
          </div>
        </article>
      </section>

      {/* 结尾重磅彩蛋：潜意识观察档案火漆信封 */}
      <EasterEggEnvelope
        easterEgg={easterEgg}
        theme={theme}
        isOpened={eggOpened}
        onOpen={() => onEggOpenedChange(true)}
        onCopyWhisper={handleCopyWhisper}
      />

      {/* 底部操作条 */}
      <div className="result-footer-actions">
        <button
          type="button"
          className="btn-primary"
          onClick={() => onOpenPoster(eggOpened)}
        >
          {eggOpened ? '生成含彩蛋与人物的高清海报' : '预览并保存人物高清海报'}
        </button>
        <button type="button" className="btn-secondary" onClick={onReplayCeremony}>
          重温摘面具仪式
        </button>
        <button type="button" className="btn-secondary" onClick={onRetake}>
          重新测评
        </button>
        <button type="button" className="btn-ghost" onClick={onBackHome}>
          返回首页
        </button>
      </div>
    </div>
  );
}
