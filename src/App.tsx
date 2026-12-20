import { useCallback, useEffect, useRef, useState } from 'react';
import { LandingView } from './components/LandingView';
import { PosterPreviewModal } from './components/PosterPreviewModal';
import { QuizView } from './components/QuizView';
import { ResultView } from './components/ResultView';
import { TypeLibraryModal } from './components/TypeLibraryModal';
import type { MbtiBaseType } from './data/cognitive';
import { GITHUB_REPO_URL, preloadPortrait } from './data/portraits';
import type { QuizMode } from './data/questions';
import { generatePosterDataUrl, triggerPngDownload } from './engine/poster';
import { evaluateMbti } from './engine/scoring';
import {
  clearDraft,
  deleteHistoryResult,
  hasDraftProgress,
  loadDraft,
  loadHistory,
  saveDraft,
  saveHistoryResult,
  type QuizDraft,
  type StoredTestResult,
} from './engine/storage';
import { analyzeEasterEgg, type QuestionBehavior } from './engine/telemetry';

type ViewStage = 'landing' | 'quiz' | 'analyzing' | 'result';

export function App() {
  // 初始化时只读取一次草稿：若有未完成进度，重新进入/刷新时直接自动跳回上次那道题
  const initialDraftRef = useRef<QuizDraft | null | undefined>(undefined);
  if (initialDraftRef.current === undefined) {
    initialDraftRef.current = loadDraft();
  }
  const initialDraft = initialDraftRef.current;
  const shouldAutoResume = hasDraftProgress(initialDraft);

  const [stage, setStage] = useState<ViewStage>(() => (shouldAutoResume ? 'quiz' : 'landing'));
  const [draft, setDraft] = useState<QuizDraft | null>(() => initialDraft);
  const [history, setHistory] = useState<StoredTestResult[]>(() => loadHistory());

  const [quizSession, setQuizSession] = useState<{
    sessionKey: number;
    mode: QuizMode;
    initialIndex: number;
    initialAnswers: Record<number, number>;
    initialBehaviors: Record<number, QuestionBehavior>;
  }>(() =>
    shouldAutoResume && initialDraft
      ? {
          sessionKey: 1,
          mode: initialDraft.mode,
          initialIndex: initialDraft.currentIndex,
          initialAnswers: initialDraft.answers,
          initialBehaviors: initialDraft.behaviors,
        }
      : {
          sessionKey: 1,
          mode: 'full',
          initialIndex: 0,
          initialAnswers: {},
          initialBehaviors: {},
        },
  );

  const [activeResult, setActiveResult] = useState<StoredTestResult | null>(null);
  const [eggOpened, setEggOpened] = useState(false);

  const [posterModalOpen, setPosterModalOpen] = useState(false);
  const [posterLoading, setPosterLoading] = useState(false);
  const [posterDataUrl, setPosterDataUrl] = useState<string | null>(null);

  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryFocus, setLibraryFocus] = useState<MbtiBaseType | null>(null);
  const [toastText, setToastText] = useState('');
  const toastTimerRef = useRef<number | null>(null);
  const analyzeRunRef = useRef(0);
  const quizHistoryPushedRef = useRef(false);

  const showToast = useCallback((msg: string) => {
    setToastText(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastText('');
    }, 2600);
  }, []);

  // 自动恢复上次未完成测评时给出友好轻提示
  useEffect(() => {
    if (shouldAutoResume && initialDraft) {
      const answered = Object.keys(initialDraft.answers).length;
      const total = initialDraft.mode === 'quick' ? 28 : 60;
      showToast(`已为你恢复上次进度（已完成 ${answered}/${total} 题）`);
    }
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      analyzeRunRef.current += 1;
    };
  }, [initialDraft, shouldAutoResume, showToast]);

  // 答题页温和接管手机侧滑返回：自动保进度并平稳退回首页，避免一下把网页滑没
  useEffect(() => {
    if (stage !== 'quiz') {
      quizHistoryPushedRef.current = false;
      return;
    }

    if (!quizHistoryPushedRef.current) {
      try {
        window.history.pushState({ prismStage: 'quiz' }, '');
        quizHistoryPushedRef.current = true;
      } catch {
        // ignore
      }
    }

    const handlePopState = () => {
      quizHistoryPushedRef.current = false;
      setStage('landing');
      showToast('已为你自动保存进度，随时可继续作答');
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [stage, showToast]);

  const handleStartQuiz = useCallback(
    (mode: QuizMode, forceRestart = false) => {
      analyzeRunRef.current += 1;

      // 同模式且已有未完成草稿时，默认无缝续答，绝不误清空进度
      if (!forceRestart && hasDraftProgress(draft) && draft.mode === mode) {
        setQuizSession((prev) => ({
          sessionKey: prev.sessionKey + 1,
          mode: draft.mode,
          initialIndex: draft.currentIndex,
          initialAnswers: draft.answers,
          initialBehaviors: draft.behaviors,
        }));
        setStage('quiz');
        showToast('已继续上次未完成进度');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      clearDraft();
      setDraft(null);
      setEggOpened(false);
      setQuizSession((prev) => ({
        sessionKey: prev.sessionKey + 1,
        mode,
        initialIndex: 0,
        initialAnswers: {},
        initialBehaviors: {},
      }));
      setStage('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [draft, showToast],
  );

  const handleResumeDraft = useCallback(() => {
    if (!hasDraftProgress(draft)) return;
    analyzeRunRef.current += 1;
    setQuizSession((prev) => ({
      sessionKey: prev.sessionKey + 1,
      mode: draft.mode,
      initialIndex: draft.currentIndex,
      initialAnswers: draft.answers,
      initialBehaviors: draft.behaviors,
    }));
    setStage('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [draft]);

  const handleDiscardDraft = useCallback(() => {
    clearDraft();
    setDraft(null);
    showToast('已清除未完成草稿');
  }, [showToast]);

  const handleProgressChange = useCallback(
    (
      index: number,
      answers: Record<number, number>,
      behaviors: Record<number, QuestionBehavior>,
    ) => {
      if (Object.keys(answers).length === 0) return;
      const nextDraft: QuizDraft = {
        mode: quizSession.mode,
        currentIndex: index,
        answers,
        behaviors,
        updatedAt: Date.now(),
      };
      saveDraft(nextDraft);
      setDraft(nextDraft);
    },
    [quizSession.mode],
  );

  const handleCompleteQuiz = useCallback(
    (answers: Record<number, number>, behaviors: Record<number, QuestionBehavior>) => {
      const evaluation = evaluateMbti(quizSession.mode, answers);
      const completedAt = new Date();
      const easterEgg = analyzeEasterEgg({
        mode: quizSession.mode,
        answers,
        behaviors,
        evaluation,
        completedAt,
      });

      const record: StoredTestResult = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: completedAt.toISOString(),
        mode: quizSession.mode,
        evaluation,
        easterEgg,
      };

      clearDraft();
      setDraft(null);
      setActiveResult(record);
      setEggOpened(false);
      setHistory(saveHistoryResult(record));
      setStage('analyzing');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      // 0.6s 极简棱镜析光并同步预加载人物立绘，随后自动直达深度报告
      const runId = analyzeRunRef.current + 1;
      analyzeRunRef.current = runId;
      const minWait = new Promise<void>((resolve) => window.setTimeout(resolve, 620));
      Promise.all([minWait, preloadPortrait(evaluation.baseType, 2200)]).then(() => {
        if (analyzeRunRef.current !== runId) return;
        setStage('result');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    },
    [quizSession.mode],
  );

  const handleOpenPoster = useCallback(
    async (includeEggTitle: boolean) => {
      if (!activeResult) return;
      setPosterModalOpen(true);
      setPosterLoading(true);
      setPosterDataUrl(null);
      try {
        const url = await generatePosterDataUrl(
          activeResult.evaluation,
          activeResult.easterEgg,
          includeEggTitle,
        );
        setPosterDataUrl(url || null);
        if (!url) showToast('当前浏览器暂不支持生成海报');
      } finally {
        setPosterLoading(false);
      }
    },
    [activeResult, showToast],
  );

  const handleDownloadPoster = useCallback(() => {
    if (!posterDataUrl || !activeResult) return;
    const fileName = `prism-mbti-${activeResult.evaluation.fullCode.toLowerCase()}.png`;
    const ok = triggerPngDownload(posterDataUrl, fileName);
    showToast(ok ? '已保存高清人物海报 PNG' : '保存失败，请右键或长按图片保存');
  }, [activeResult, posterDataUrl, showToast]);

  const handleOpenHistory = useCallback((record: StoredTestResult) => {
    analyzeRunRef.current += 1;
    setActiveResult(record);
    setEggOpened(false);
    setStage('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleDeleteHistory = useCallback(
    (id: string) => {
      setHistory(deleteHistoryResult(id));
      showToast('已删除该条本机记录');
    },
    [showToast],
  );

  const handleInspectType = useCallback((code: MbtiBaseType) => {
    setLibraryFocus(code);
    setLibraryOpen(true);
  }, []);

  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="top-nav-inner">
          <div className="nav-left">
            <a href="../../" className="hall-back-link">
              ← <span className="hide-xs">产品</span>大厅
            </a>
            <span className="nav-divider" aria-hidden="true" />
            <button
              type="button"
              className="brand-home-btn"
              onClick={() => {
                analyzeRunRef.current += 1;
                setStage('landing');
                if (stage === 'quiz' && hasDraftProgress(draft)) {
                  showToast('答题进度已自动暂存，随时可继续');
                }
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <img src="./icon.svg" alt="" className="brand-mini-icon" />
              <strong>棱镜人格</strong>
              <span className="brand-ver">MBTI</span>
            </button>
          </div>

          <div className="nav-right">
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="nav-github-link"
              title="GitHub MIT 开源仓库"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
              </svg>
              <span>开源</span>
            </a>
            <button
              type="button"
              className="nav-pill-btn"
              onClick={() => {
                setLibraryFocus(activeResult?.evaluation.baseType ?? 'INTJ');
                setLibraryOpen(true);
              }}
            >
              16 型画册
            </button>
          </div>
        </div>
      </header>

      <main className="app-main">
        {stage === 'landing' && (
          <LandingView
            draft={draft}
            history={history}
            onStartQuiz={(mode) => handleStartQuiz(mode, false)}
            onResumeDraft={handleResumeDraft}
            onDiscardDraft={handleDiscardDraft}
            onOpenHistory={handleOpenHistory}
            onDeleteHistory={handleDeleteHistory}
            onOpenLibrary={() => {
              setLibraryFocus('INTJ');
              setLibraryOpen(true);
            }}
          />
        )}

        {stage === 'quiz' && (
          <QuizView
            key={`${quizSession.mode}-${quizSession.sessionKey}`}
            mode={quizSession.mode}
            initialIndex={quizSession.initialIndex}
            initialAnswers={quizSession.initialAnswers}
            initialBehaviors={quizSession.initialBehaviors}
            onProgressChange={handleProgressChange}
            onComplete={handleCompleteQuiz}
            onExit={() => {
              setStage('landing');
              showToast('答题进度已暂存在本机');
            }}
          />
        )}

        {stage === 'analyzing' && (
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
            <p className="analyzing-step">正在校准五维正反向连续谱与荣格八维栈…</p>
          </div>
        )}

        {stage === 'result' && activeResult && (
          <ResultView
            evaluation={activeResult.evaluation}
            easterEgg={activeResult.easterEgg}
            eggOpened={eggOpened}
            onEggOpenedChange={setEggOpened}
            onOpenPoster={handleOpenPoster}
            onRetake={() => handleStartQuiz(activeResult.mode, true)}
            onBackHome={() => {
              setStage('landing');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onInspectType={handleInspectType}
            onToast={showToast}
          />
        )}
      </main>

      {libraryOpen && (
        <TypeLibraryModal
          initialType={libraryFocus}
          onClose={() => setLibraryOpen(false)}
        />
      )}

      {posterModalOpen && activeResult && (
        <PosterPreviewModal
          dataUrl={posterDataUrl}
          loading={posterLoading}
          fileName={`prism-mbti-${activeResult.evaluation.fullCode.toLowerCase()}.png`}
          onDownload={handleDownloadPoster}
          onClose={() => setPosterModalOpen(false)}
        />
      )}

      <div className={`toast-pill ${toastText ? 'show' : ''}`} role="status" aria-live="polite">
        {toastText}
      </div>
    </div>
  );
}

export default App;
