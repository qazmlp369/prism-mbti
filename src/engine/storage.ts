import { QUESTIONS, type QuizMode } from '../data/questions';
import type { MbtiEvaluation } from './scoring';
import type { EasterEggReport, QuestionBehavior } from './telemetry';

const DRAFT_KEY = 'prism_mbti_draft_v1';
const COOKIE_DRAFT_KEY = 'prism_mbti_draft_c1';
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 天
const HISTORY_KEY = 'prism_mbti_history_v1';
const MAX_HISTORY = 12;
const MAX_QUESTION_ID = QUESTIONS.length;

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

export function hasDraftProgress(draft: QuizDraft | null | undefined): draft is QuizDraft {
  if (!draft || (draft.mode !== 'quick' && draft.mode !== 'full')) return false;
  if (!draft.answers || typeof draft.answers !== 'object') return false;
  return Object.keys(draft.answers).length > 0;
}

/**
 * 将草稿压缩为不足 90 字节的纯 ASCII 字符串，供 Cookie 兜底（兼容禁用/清理 localStorage 的手机 H5 WebView）
 * 格式：v1|<q|f>|<currentIndex>|<updatedAt36>|<60字符答案串(0~6代表-3~+3，.代表未答)>
 */
export function encodeCompactDraft(draft: QuizDraft): string {
  const modeChar = draft.mode === 'quick' ? 'q' : 'f';
  const indexNum = Math.max(0, Math.floor(draft.currentIndex || 0));
  const ts36 = Math.max(0, Math.floor(draft.updatedAt || Date.now())).toString(36);
  const slots: string[] = new Array(MAX_QUESTION_ID).fill('.');

  for (let id = 1; id <= MAX_QUESTION_ID; id += 1) {
    const val = draft.answers[id];
    if (typeof val === 'number' && Number.isInteger(val) && val >= -3 && val <= 3) {
      slots[id - 1] = String(val + 3);
    }
  }

  const trimmedSlots = slots.join('').replace(/\.+$/, '');
  return `v1|${modeChar}|${indexNum}|${ts36}|${trimmedSlots}`;
}

export function decodeCompactDraft(raw: string): QuizDraft | null {
  if (!raw || typeof raw !== 'string') return null;
  const parts = raw.split('|');
  if (parts.length !== 5 || parts[0] !== 'v1') return null;

  const mode: QuizMode | null = parts[1] === 'q' ? 'quick' : parts[1] === 'f' ? 'full' : null;
  if (!mode) return null;

  const currentIndex = Number.parseInt(parts[2], 10);
  const updatedAt = Number.parseInt(parts[3], 36);
  if (!Number.isFinite(currentIndex) || currentIndex < 0) return null;

  const answers: Record<number, number> = {};
  const slotStr = parts[4];
  for (let i = 0; i < Math.min(slotStr.length, MAX_QUESTION_ID); i += 1) {
    const ch = slotStr[i];
    if (ch >= '0' && ch <= '6') {
      answers[i + 1] = Number(ch) - 3;
    }
  }

  if (Object.keys(answers).length === 0) return null;

  return {
    mode,
    currentIndex,
    answers,
    behaviors: {},
    updatedAt: Number.isFinite(updatedAt) && updatedAt > 0 ? updatedAt : Date.now(),
  };
}

function readCookieValue(name: string): string | null {
  if (typeof document === 'undefined' || !document.cookie) return null;
  const prefix = `${name}=`;
  const items = document.cookie.split(';');
  for (const rawItem of items) {
    const item = rawItem.trim();
    if (item.startsWith(prefix)) {
      try {
        return decodeURIComponent(item.slice(prefix.length));
      } catch {
        return null;
      }
    }
  }
  return null;
}

function writeCookieDraft(draft: QuizDraft): void {
  if (typeof document === 'undefined') return;
  try {
    const encoded = encodeURIComponent(encodeCompactDraft(draft));
    document.cookie = `${COOKIE_DRAFT_KEY}=${encoded}; path=/; max-age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;
  } catch {
    // ignore
  }
}

function clearCookieDraft(): void {
  if (typeof document === 'undefined') return;
  try {
    document.cookie = `${COOKIE_DRAFT_KEY}=; path=/; max-age=0; SameSite=Lax`;
  } catch {
    // ignore
  }
}

function parseJsonDraft(raw: string | null): QuizDraft | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as QuizDraft;
    if (!hasDraftProgress(parsed)) return null;
    return {
      mode: parsed.mode,
      currentIndex: Math.max(0, Math.floor(parsed.currentIndex || 0)),
      answers: parsed.answers,
      behaviors: parsed.behaviors && typeof parsed.behaviors === 'object' ? parsed.behaviors : {},
      updatedAt: Number.isFinite(parsed.updatedAt) ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveDraft(draft: QuizDraft): void {
  if (!hasDraftProgress(draft)) return;
  const serialized = JSON.stringify(draft);

  try {
    localStorage.setItem(DRAFT_KEY, serialized);
  } catch {
    // 无痕模式或存储受限时降级到其余存储层
  }
  try {
    sessionStorage.setItem(DRAFT_KEY, serialized);
  } catch {
    // ignore
  }
  writeCookieDraft(draft);
}

export function loadDraft(): QuizDraft | null {
  const candidates: Array<{ draft: QuizDraft; hasBehaviors: boolean }> = [];

  try {
    const d = parseJsonDraft(localStorage.getItem(DRAFT_KEY));
    if (d) candidates.push({ draft: d, hasBehaviors: Object.keys(d.behaviors).length > 0 });
  } catch {
    // ignore
  }

  try {
    const d = parseJsonDraft(sessionStorage.getItem(DRAFT_KEY));
    if (d) candidates.push({ draft: d, hasBehaviors: Object.keys(d.behaviors).length > 0 });
  } catch {
    // ignore
  }

  try {
    const cookieRaw = readCookieValue(COOKIE_DRAFT_KEY);
    if (cookieRaw) {
      const d = decodeCompactDraft(cookieRaw);
      if (d) candidates.push({ draft: d, hasBehaviors: false });
    }
  } catch {
    // ignore
  }

  if (candidates.length === 0) return null;

  // 优先选更新时间戳最新者；时间戳相同时优先保留含行为轨迹的完整草稿
  candidates.sort((a, b) => {
    if (b.draft.updatedAt !== a.draft.updatedAt) {
      return b.draft.updatedAt - a.draft.updatedAt;
    }
    if (a.hasBehaviors !== b.hasBehaviors) {
      return a.hasBehaviors ? -1 : 1;
    }
    return Object.keys(b.draft.answers).length - Object.keys(a.draft.answers).length;
  });

  const best = candidates[0].draft;
  // 若是从兜底存储恢复的，顺手回填其余可用层
  saveDraft(best);
  return best;
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
  try {
    sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
  clearCookieDraft();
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
