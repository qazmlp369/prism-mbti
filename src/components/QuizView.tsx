import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getQuestionsByMode, type QuizMode } from '../data/questions';
import { LIKERT_OPTIONS, type AnswerValue } from '../engine/scoring';
import type { QuestionBehavior } from '../engine/telemetry';

interface QuizViewProps {
  mode: QuizMode;
  initialIndex: number;
  initialAnswers: Record<number, number>;
  initialBehaviors: Record<number, QuestionBehavior>;
  onProgressChange: (
    index: number,
    answers: Record<number, number>,
    behaviors: Record<number, QuestionBehavior>,
  ) => void;
  onComplete: (
    answers: Record<number, number>,
    behaviors: Record<number, QuestionBehavior>,
  ) => void;
  onExit: () => void;
}

export function QuizView({
  mode,
  initialIndex,
  initialAnswers,
  initialBehaviors,
  onProgressChange,
  onComplete,
  onExit,
}: QuizViewProps) {
  const questions = useMemo(() => getQuestionsByMode(mode), [mode]);
  const [currentIndex, setCurrentIndex] = useState(() =>
    Math.min(Math.max(0, initialIndex), questions.length - 1),
  );
  const [answers, setAnswers] = useState<Record<number, number>>(initialAnswers);
  const [behaviors, setBehaviors] = useState<Record<number, QuestionBehavior>>(initialBehaviors);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [transitionKey, setTransitionKey] = useState(0);

  const questionStartRef = useRef<number>(Date.now());
  const autoTimerRef = useRef<number | null>(null);
  const pendingAdvanceIndexRef = useRef<number | null>(null);
  const currentIndexRef = useRef(currentIndex);
  const answersRef = useRef(answers);
  const behaviorsRef = useRef(behaviors);
  currentIndexRef.current = currentIndex;
  answersRef.current = answers;
  behaviorsRef.current = behaviors;

  const currentQuestion = questions[currentIndex];
  const answeredCount = useMemo(
    () => questions.filter((q) => answers[q.id] !== undefined).length,
    [questions, answers],
  );
  const progressPct = Math.round((answeredCount / questions.length) * 100);
  const allAnswered = answeredCount === questions.length;
  const currentValue = answers[currentQuestion.id];

  // 记录当前题停留时间（切标签页隐藏时暂停计时，避免失真）
  const commitCurrentDwell = useCallback(
    (qId: number, baseBehaviors: Record<number, QuestionBehavior>) => {
      const now = Date.now();
      const delta = Math.max(0, now - questionStartRef.current);
      questionStartRef.current = now;
      const prev = baseBehaviors[qId] ?? {
        questionId: qId,
        timeSpentMs: 0,
        changeCount: 0,
      };
      return {
        ...baseBehaviors,
        [qId]: {
          ...prev,
          timeSpentMs: prev.timeSpentMs + Math.min(delta, 120_000),
        },
      };
    },
    [],
  );

  const persistSnapshot = useCallback(
    (indexOverride?: number) => {
      if (Object.keys(answersRef.current).length === 0) return;
      const updated = commitCurrentDwell(currentQuestion.id, behaviorsRef.current);
      behaviorsRef.current = updated;
      onProgressChange(
        indexOverride ?? pendingAdvanceIndexRef.current ?? currentIndexRef.current,
        answersRef.current,
        updated,
      );
    },
    [commitCurrentDwell, currentQuestion.id, onProgressChange],
  );

  useEffect(() => {
    questionStartRef.current = Date.now();
    const handleVisibility = () => {
      if (document.hidden) {
        const updated = commitCurrentDwell(currentQuestion.id, behaviorsRef.current);
        behaviorsRef.current = updated;
        setBehaviors(updated);
        if (Object.keys(answersRef.current).length > 0) {
          onProgressChange(currentIndexRef.current, answersRef.current, updated);
        }
      } else {
        questionStartRef.current = Date.now();
      }
    };
    const handlePageHide = () => {
      persistSnapshot();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('beforeunload', handlePageHide);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('beforeunload', handlePageHide);
      if (autoTimerRef.current !== null) {
        window.clearTimeout(autoTimerRef.current);
      }
    };
  }, [currentQuestion.id, commitCurrentDwell, onProgressChange, persistSnapshot]);

  const navigateTo = useCallback(
    (targetIndex: number) => {
      if (autoTimerRef.current !== null) {
        window.clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
      pendingAdvanceIndexRef.current = null;
      const clamped = Math.min(Math.max(0, targetIndex), questions.length - 1);
      if (clamped === currentIndex) return;

      const updatedBehaviors = commitCurrentDwell(currentQuestion.id, behaviorsRef.current);
      behaviorsRef.current = updatedBehaviors;
      setBehaviors(updatedBehaviors);
      setCurrentIndex(clamped);
      setTransitionKey((k) => k + 1);
      onProgressChange(clamped, answersRef.current, updatedBehaviors);
    },
    [currentIndex, currentQuestion.id, questions.length, commitCurrentDwell, onProgressChange],
  );

  const handleSelectOption = useCallback(
    (val: AnswerValue) => {
      if (autoTimerRef.current !== null) {
        window.clearTimeout(autoTimerRef.current);
        autoTimerRef.current = null;
      }
      pendingAdvanceIndexRef.current = null;

      const qId = currentQuestion.id;
      const withDwell = commitCurrentDwell(qId, behaviorsRef.current);
      const prevBehavior = withDwell[qId];
      const prevAnswer = answersRef.current[qId];
      const isChange = prevAnswer !== undefined && prevAnswer !== val;

      const nextBehaviors: Record<number, QuestionBehavior> = {
        ...withDwell,
        [qId]: {
          ...prevBehavior,
          changeCount: prevBehavior.changeCount + (isChange ? 1 : 0),
          firstValue: prevBehavior.firstValue === undefined ? val : prevBehavior.firstValue,
          finalValue: val,
        },
      };

      const nextAnswers: Record<number, number> = {
        ...answersRef.current,
        [qId]: val,
      };

      answersRef.current = nextAnswers;
      behaviorsRef.current = nextBehaviors;
      setAnswers(nextAnswers);
      setBehaviors(nextBehaviors);

      const nextIndex = currentIndex < questions.length - 1 ? currentIndex + 1 : currentIndex;
      const savedIndex = autoAdvance ? nextIndex : currentIndex;
      onProgressChange(savedIndex, nextAnswers, nextBehaviors);

      if (autoAdvance && currentIndex < questions.length - 1) {
        pendingAdvanceIndexRef.current = nextIndex;
        autoTimerRef.current = window.setTimeout(() => {
          pendingAdvanceIndexRef.current = null;
          setCurrentIndex(nextIndex);
          setTransitionKey((k) => k + 1);
          questionStartRef.current = Date.now();
        }, 230);
      }
    },
    [autoAdvance, commitCurrentDwell, currentIndex, currentQuestion.id, onProgressChange, questions.length],
  );

  const handleSubmit = useCallback(() => {
    const firstMissing = questions.findIndex((q) => answersRef.current[q.id] === undefined);
    if (firstMissing !== -1) {
      navigateTo(firstMissing);
      return;
    }
    const finalBehaviors = commitCurrentDwell(currentQuestion.id, behaviorsRef.current);
    onComplete(answersRef.current, finalBehaviors);
  }, [commitCurrentDwell, currentQuestion.id, navigateTo, onComplete, questions]);

  // 键盘快捷键：1~7 选项、左右方向键切题、Enter 提交
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key >= '1' && e.key <= '7') {
        const idx = Number(e.key) - 1;
        handleSelectOption(LIKERT_OPTIONS[idx].value);
      } else if (e.key === 'ArrowLeft') {
        navigateTo(currentIndex - 1);
      } else if (e.key === 'ArrowRight') {
        navigateTo(currentIndex + 1);
      } else if (e.key === 'Enter' && allAnswered) {
        handleSubmit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [allAnswered, currentIndex, handleSelectOption, handleSubmit, navigateTo]);

  return (
    <div className="quiz-page">
      <div className="quiz-topbar">
        <button
          type="button"
          className="btn-ghost btn-sm quiz-exit-btn"
          onClick={() => {
            persistSnapshot();
            onExit();
          }}
        >
          ← <span className="hide-xs">暂存并</span>返回首页
        </button>

        <div className="quiz-progress-meta">
          <span className="quiz-mode-chip">
            {mode === 'full' ? '60 题专业版' : '28 题快速版'}
          </span>
          <span className="quiz-counter">
            第 <strong>{currentIndex + 1}</strong> / {questions.length} 题
          </span>
        </div>

        <label className="auto-advance-toggle" title="选完自动进入下一题">
          <input
            type="checkbox"
            checked={autoAdvance}
            onChange={(e) => setAutoAdvance(e.target.checked)}
          />
          <span>自动下一题</span>
        </label>
      </div>

      <div className="quiz-progress-track" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100}>
        <div className="quiz-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="quiz-stage" key={transitionKey}>
        <div className="quiz-card">
          <div className="quiz-card-eyebrow">
            <span>Q{String(currentIndex + 1).padStart(2, '0')}</span>
            <span className="quiz-tip-text">请按真实第一反应作答，没有对错之分</span>
          </div>

          <h2 className="quiz-question-text">{currentQuestion.text}</h2>

          <div className="likert-section" role="radiogroup" aria-label={currentQuestion.text}>
            <div className="likert-poles">
              <span className="pole-disagree">非常不同意</span>
              <span className="pole-neutral">中立</span>
              <span className="pole-agree">非常同意</span>
            </div>

            <div className="likert-buttons">
              {LIKERT_OPTIONS.map((opt, idx) => {
                const selected = currentValue === opt.value;
                const toneClass =
                  opt.value < 0
                    ? 'tone-disagree'
                    : opt.value > 0
                      ? 'tone-agree'
                      : 'tone-neutral';
                const sizeLevel = Math.abs(opt.value); // 0, 1, 2, 3
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={`${opt.label}（快捷键 ${idx + 1}）`}
                    className={`likert-dot-btn ${toneClass} size-${sizeLevel} ${selected ? 'selected' : ''}`}
                    onClick={() => handleSelectOption(opt.value)}
                  >
                    <span className="likert-circle" />
                    <span className="likert-key-hint">{idx + 1}</span>
                  </button>
                );
              })}
            </div>

            <div className="likert-selected-readout" aria-live="polite">
              {currentValue !== undefined ? (
                <>
                  当前选择：
                  <strong>
                    {LIKERT_OPTIONS.find((o) => o.value === currentValue)?.label}
                  </strong>
                </>
              ) : (
                <span className="readout-muted">
                  点击上方圆点<span className="hide-xs">或按数字键 1 ~ 7 </span>作答
                </span>
              )}
            </div>
          </div>

          <div className="quiz-card-footer">
            <button
              type="button"
              className="btn-secondary"
              disabled={currentIndex === 0}
              onClick={() => navigateTo(currentIndex - 1)}
            >
              ← 上一题
            </button>

            <div className="quiz-footer-right">
              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  className={currentValue !== undefined ? 'btn-primary' : 'btn-ghost'}
                  onClick={() => navigateTo(currentIndex + 1)}
                >
                  下一题 →
                </button>
              ) : null}

              {(allAnswered || currentIndex === questions.length - 1) && (
                <button
                  type="button"
                  className="btn-primary btn-submit-quiz"
                  onClick={handleSubmit}
                >
                  {allAnswered
                    ? '生成深度人格报告 ✦'
                    : `还有 ${questions.length - answeredCount} 题未答，点击定位`}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 底部轻量题号跳转点阵 */}
      <div className="quiz-mini-nav" aria-label="题目完成概览">
        {questions.map((q, idx) => {
          const done = answers[q.id] !== undefined;
          const active = idx === currentIndex;
          return (
            <button
              key={q.id}
              type="button"
              className={`mini-dot ${done ? 'done' : ''} ${active ? 'active' : ''}`}
              title={`第 ${idx + 1} 题${done ? '（已答）' : '（未答）'}`}
              aria-label={`跳至第 ${idx + 1} 题`}
              onClick={() => navigateTo(idx)}
            />
          );
        })}
      </div>
    </div>
  );
}
