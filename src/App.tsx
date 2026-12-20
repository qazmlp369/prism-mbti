import { useCallback, useRef, useState } from 'react';
import { LandingView } from './components/LandingView';
import { PosterPreviewModal } from './components/PosterPreviewModal';
import { QuizView } from './components/QuizView';
import { ResultView } from './components/ResultView';
import { TypeLibraryModal } from './components/TypeLibraryModal';
import { UnmaskCeremony } from './components/UnmaskCeremony';
import type { MbtiBaseType } from './data/cognitive';
import { GITHUB_REPO_URL } from './data/portraits';
import type { QuizMode } from './data/questions';
import { generatePosterDataUrl, triggerPngDownload } from './engine/poster';
import { evaluateMbti } from './engine/scoring';
import {
  clearDraft,
  deleteHistoryResult,
  loadDraft,
  loadHistory,
  saveDraft,
  saveHistoryResult,
  type QuizDraft,
  type StoredTestResult,
} from './engine/storage';
import { analyzeEasterEgg, type QuestionBehavior } from './engine/telemetry';

type ViewStage = 'landing' | 'quiz' | 'ceremony' | 'result';

export function App() {
  const [stage, setStage] = useState<ViewStage>('landing');
  const [draft, setDraft] = useState<QuizDraft | null>(() => loadDraft());
  const [history, setHistory] = useState<StoredTestResult[]>(() => loadHistory());

  const [quizSession, setQuizSession] = useState<{
    mode: QuizMode;
    initialIndex: number;
    initialAnswers: Record<number, number>;
    initialBehaviors: Record<number, QuestionBehavior>;
  }>({
    mode: 'full',
    initialIndex: 0,
    initialAnswers: {},
    initialBehaviors: {},
  });

  const [activeResult, setActiveResult] = useState<StoredTestResult | null>(null);
  const [eggOpened, setEggOpened] = useState(false);

  const [posterModalOpen, setPosterModalOpen] = useState(false);
  const [posterLoading, setPosterLoading] = useState(false);
  const [posterDataUrl, setPosterDataUrl] = useState<string | null>(null);

  const [libraryOpen, setLibraryOpen] = useState(false);
  const [libraryFocus, setLibraryFocus] = useState<MbtiBaseType | null>(null);
  const [toastText, setToastText] = useState('');
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastText(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastText('');
    }, 2400);
  }, []);

  const handleStartQuiz = useCallback((mode: QuizMode) => {
    clearDraft();
    setDraft(null);
    setEggOpened(false);
    setQuizSession({
      mode,
      initialIndex: 0,
      initialAnswers: {},
      initialBehaviors: {},
    });
    setStage('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleResumeDraft = useCallback(() => {
    if (!draft) return;
    setQuizSession({
      mode: draft.mode,
      initialIndex: draft.currentIndex,
      initialAnswers: draft.answers,
      initialBehaviors: draft.behaviors,
    });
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
      setStage('ceremony');
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
              ← 产品大厅
            </a>
            <span className="nav-divider" aria-hidden="true" />
            <button
              type="button"
              className="brand-home-btn"
              onClick={() => {
                setStage('landing');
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
            onStartQuiz={handleStartQuiz}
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

        {stage === 'ceremony' && activeResult && (
          <UnmaskCeremony
            evaluation={activeResult.evaluation}
            onEnterReport={() => {
              setStage('result');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onQuickPoster={() => handleOpenPoster(eggOpened)}
          />
        )}

        {stage === 'result' && activeResult && (
          <ResultView
            evaluation={activeResult.evaluation}
            easterEgg={activeResult.easterEgg}
            eggOpened={eggOpened}
            onEggOpenedChange={setEggOpened}
            onOpenPoster={handleOpenPoster}
            onReplayCeremony={() => {
              setStage('ceremony');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onRetake={() => handleStartQuiz(activeResult.mode)}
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
