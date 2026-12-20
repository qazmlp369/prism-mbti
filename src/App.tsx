import { useCallback, useRef, useState } from 'react';
import { AnalyzingView } from './components/AnalyzingView';
import { LandingView } from './components/LandingView';
import { QuizView } from './components/QuizView';
import { ResultView } from './components/ResultView';
import { TypeLibraryModal } from './components/TypeLibraryModal';
import type { MbtiBaseType } from './data/cognitive';
import type { QuizMode } from './data/questions';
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

type ViewStage = 'landing' | 'quiz' | 'analyzing' | 'result';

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
      setHistory(saveHistoryResult(record));
      setStage('analyzing');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [quizSession.mode],
  );

  const handleOpenHistory = useCallback((record: StoredTestResult) => {
    setActiveResult(record);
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
            <button
              type="button"
              className="nav-pill-btn"
              onClick={() => {
                setLibraryFocus(activeResult?.evaluation.baseType ?? 'INTJ');
                setLibraryOpen(true);
              }}
            >
              16 型图鉴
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

        {stage === 'analyzing' && (
          <AnalyzingView
            onDone={() => {
              setStage('result');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {stage === 'result' && activeResult && (
          <ResultView
            evaluation={activeResult.evaluation}
            easterEgg={activeResult.easterEgg}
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

      <div className={`toast-pill ${toastText ? 'show' : ''}`} role="status" aria-live="polite">
        {toastText}
      </div>
    </div>
  );
}

export default App;
