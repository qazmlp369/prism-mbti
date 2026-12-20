import { getPortraitUrl, GITHUB_REPO_URL } from '../data/portraits';
import type { QuizMode } from '../data/questions';
import { GROUP_THEMES, MBTI_PROFILES } from '../data/types';
import type { QuizDraft, StoredTestResult } from '../engine/storage';

interface LandingViewProps {
  draft: QuizDraft | null;
  history: StoredTestResult[];
  onStartQuiz: (mode: QuizMode) => void;
  onResumeDraft: () => void;
  onDiscardDraft: () => void;
  onOpenHistory: (record: StoredTestResult) => void;
  onDeleteHistory: (id: string) => void;
  onOpenLibrary: () => void;
}

function formatDateLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${m}/${day} ${h}:${min}`;
}

export function LandingView({
  draft,
  history,
  onStartQuiz,
  onResumeDraft,
  onDiscardDraft,
  onOpenHistory,
  onDeleteHistory,
  onOpenLibrary,
}: LandingViewProps) {
  const draftAnsweredCount = draft ? Object.keys(draft.answers).length : 0;
  const draftTotalCount = draft ? (draft.mode === 'quick' ? 28 : 60) : 0;

  return (
    <div className="landing-page">
      <section className="hero-block">
        <div className="hero-eyebrow">PRISM MBTI · 荣格八维深度人格测评</div>
        <h1 className="hero-title">
          看见你思维深处的
          <span className="hero-gradient-text">折射光</span>
        </h1>
        <p className="hero-subtitle">
          拒绝模板化娱乐抽签。基于五维度正反向平衡连续谱量表与荣格八维认知功能栈，还原真实的性格底色与边缘双栖倾向；全程纯本地计算，零广告零上传。
        </p>

        {draft && draftAnsweredCount > 0 && (
          <div className="draft-banner" role="region" aria-label="继续未完成的测评">
            <div className="draft-banner-text">
              <span className="draft-dot" aria-hidden="true" />
              <span>
                检测到未完成的{draft.mode === 'full' ? ' 60 题专业版' : ' 28 题快速版'}进度（已完成{' '}
                <strong>
                  {draftAnsweredCount}/{draftTotalCount}
                </strong>{' '}
                题）
              </span>
            </div>
            <div className="draft-banner-actions">
              <button type="button" className="btn-primary btn-sm" onClick={onResumeDraft}>
                继续作答
              </button>
              <button type="button" className="btn-ghost btn-sm" onClick={onDiscardDraft}>
                丢弃
              </button>
            </div>
          </div>
        )}

        <div className="mode-grid">
          <article className="mode-card mode-card-featured">
            <div className="mode-card-top">
              <span className="mode-badge mode-badge-recommended">推荐 · 更高测量信度</span>
              <span className="mode-duration">约 6~8 分钟</span>
            </div>
            <h2 className="mode-title">专业完整版 · 60 题</h2>
            <p className="mode-desc">
              E/I、S/N、T/F、J/P 与 A/T 五维度各 12 道真实中文情境题（严格 6 正 6 反防偏差），精准捕捉边缘双栖维度与八维活跃分化。
            </p>
            <ul className="mode-meta-list">
              <li>五维连续谱精确百分比 + 边缘双栖检测</li>
              <li>荣格八维认知功能栈 + 高压失衡态自救指南</li>
              <li>文末解锁专属火漆封存「潜意识观察彩蛋」</li>
            </ul>
            <button
              type="button"
              className="btn-primary btn-lg mode-cta"
              onClick={() => onStartQuiz('full')}
            >
              {draft && draft.mode === 'full' && draftAnsweredCount > 0
                ? `继续上次进度（已完成 ${draftAnsweredCount}/60 题）`
                : '开始 60 题专业测评'}
              <span aria-hidden="true">→</span>
            </button>
          </article>

          <article className="mode-card">
            <div className="mode-card-top">
              <span className="mode-badge">碎片时间速测</span>
              <span className="mode-duration">约 2~3 分钟</span>
            </div>
            <h2 className="mode-title">快速精简版 · 28 题</h2>
            <p className="mode-desc">
              精选高区分度核心题组（四主维各 6 题、A/T 4 题，同样严格正反平衡），快速定位核心人格原型并支持随时复测对比。
            </p>
            <ul className="mode-meta-list">
              <li>3 分钟直出完整 16 型深度报告与高清分享海报</li>
              <li>同样完整呈现荣格功能栈、关系与职业适配</li>
              <li>同样记录作答轨迹，解锁文末隐藏彩蛋信封</li>
            </ul>
            <button
              type="button"
              className="btn-secondary btn-lg mode-cta"
              onClick={() => onStartQuiz('quick')}
            >
              {draft && draft.mode === 'quick' && draftAnsweredCount > 0
                ? `继续上次进度（已完成 ${draftAnsweredCount}/28 题）`
                : '开始 28 题快速测评'}
              <span aria-hidden="true">→</span>
            </button>
          </article>
        </div>
      </section>

      <section className="pillars-section" aria-label="测评方法论特色">
        <div className="pillar-card">
          <div className="pillar-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12 3L3 19h18L12 3z" />
              <path d="M12 3v16" />
              <path d="M7.5 11h9" />
            </svg>
          </div>
          <h3>真实心理测量学框架</h3>
          <p>采用 7 级李克特连续谱与严格 1:1 正反向题平衡计分，避免社会期许偏差，如实标出 50%~56% 边缘双栖区间。</p>
        </div>

        <div className="pillar-card">
          <div className="pillar-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 3" />
            </svg>
          </div>
          <h3>不止四个字母</h3>
          <p>拆解 Grant-Brownsword 荣格八维认知栈，深入剖析你在高压疲惫时的「劣势功能反噬」表现与切实自救路径。</p>
        </div>

        <div className="pillar-card pillar-card-egg">
          <div className="pillar-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="5" width="18" height="14" rx="2.5" />
              <path d="m3 7 9 6 9-6" />
            </svg>
          </div>
          <h3>文末附一枚小彩蛋</h3>
          <p>测试全程在本地静默观察你的细微作答节奏——交卷后拆封火漆信封，看看连你自己都没察觉的「潜意识观察档案」。</p>
        </div>
      </section>

      {history.length > 0 && (
        <section className="history-section" aria-label="历史测评记录">
          <div className="section-head-row">
            <div>
              <h2 className="section-heading">本机测评档案</h2>
              <p className="section-sub">仅保存在你的当前浏览器本地，点击可随时重温完整报告与彩蛋</p>
            </div>
          </div>
          <div className="history-grid">
            {history.map((item) => {
              const profile = MBTI_PROFILES[item.evaluation.baseType];
              const theme = GROUP_THEMES[profile.group];
              return (
                <div key={item.id} className="history-card">
                  <button
                    type="button"
                    className="history-card-main"
                    onClick={() => onOpenHistory(item)}
                  >
                    <img
                      src={getPortraitUrl(item.evaluation.baseType)}
                      alt=""
                      className="history-avatar"
                    />
                    <div className="history-info">
                      <div className="history-info-top">
                        <span
                          className="history-code-inline"
                          style={{ background: theme.softBg, color: theme.accent }}
                        >
                          {item.evaluation.fullCode}
                        </span>
                        <strong>{profile.name}</strong>
                      </div>
                      <span>
                        {item.mode === 'full' ? '60题专业版' : '28题快速版'} ·{' '}
                        {formatDateLabel(item.createdAt)}
                      </span>
                      <em className="history-egg-tag">✦ {item.easterEgg.hiddenTitle}</em>
                    </div>
                  </button>
                  <button
                    type="button"
                    className="history-del-btn"
                    title="删除此条记录"
                    aria-label={`删除 ${item.evaluation.fullCode} 测评记录`}
                    onClick={() => onDeleteHistory(item.id)}
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="library-teaser">
        <div>
          <h3>想先了解 16 种人格与荣格八维？</h3>
          <p>浏览完整 16 型人格全景图鉴，按分析家、外交家、守护者、探险家四大阵营自由探索。</p>
        </div>
        <button type="button" className="btn-secondary" onClick={onOpenLibrary}>
          打开 16 型人格图鉴
        </button>
      </section>

      <footer className="page-footnote">
        说明：本测评基于荣格心理类型理论与当代五维度连续谱自研题库，用于自我探索与团队沟通参考，不替代专业临床心理诊断。所有作答记录仅存储于您的设备本地。 ·{' '}
        <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
          MIT 开源源码
        </a>
      </footer>
    </div>
  );
}
