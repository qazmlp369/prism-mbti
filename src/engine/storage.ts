import type { QuizMode } from '../data/questions';
import type { MbtiEvaluation } from './scoring';
import type { EasterEggReport, QuestionBehavior } from './telemetry';

const DRAFT_KEY = 'prism_mbti_draft_v1';
const HISTORY_KEY = 'prism_mbti_history_v1';
const MAX_HISTORY = 12;

export interface QuizDraft {
  mode: QuizMode;
  currentIndex: number;
  answers: Record<number, number>;
  behaviors: Record<number, QuestionBehavior>;
  updatedAt: number;
}

export interface StoredTestResult {
  id: string;
  createdAt: string;
  mode: QuizMode;
  evaluation: MbtiEvaluation;
  easterEgg: EasterEggReport;
}

export function saveDraft(draft: QuizDraft): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // 无痕模式或存储受限时静默降级
  }
}

export function loadDraft(): QuizDraft | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as QuizDraft;
    if (!parsed || (parsed.mode !== 'quick' && parsed.mode !== 'full')) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}

export function loadHistory(): StoredTestResult[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredTestResult[]) : [];
  } catch {
    return [];
  }
}

export function saveHistoryResult(entry: StoredTestResult): StoredTestResult[] {
  const existing = loadHistory().filter((item) => item.id !== entry.id);
  const next = [entry, ...existing].slice(0, MAX_HISTORY);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function deleteHistoryResult(id: string): StoredTestResult[] {
  const next = loadHistory().filter((item) => item.id !== id);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}
