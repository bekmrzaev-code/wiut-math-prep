import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AppState, Attempt, MockResult, TopicId } from '../types';
import { mistakesToReview, predictedScore, streak, topicStats, type TopicStat } from './analytics';

const KEY = 'wiut-math-prep-v1';
const SAVE_DELAY = 400;

const EMPTY: AppState = { attempts: [], mocks: [], studied: {} };

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw);
    return { ...EMPTY, ...parsed, attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [], mocks: Array.isArray(parsed.mocks) ? parsed.mocks : [] };
  } catch {
    return EMPTY;
  }
}

function persist(s: AppState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage unavailable: progress lives only in memory this session */
  }
}

/** Values derived from the raw state, computed once per change and shared by every page. */
export interface Derived {
  stats: TopicStat[];
  statMap: Record<TopicId, TopicStat>;
  predicted: number | null;
  mistakes: string[];
  streak: number;
}

interface Store {
  state: AppState;
  derived: Derived;
  addAttempts: (a: Attempt[]) => void;
  addMock: (m: MockResult) => void;
  setDiagnosticDone: () => void;
  setExamDate: (d: string | undefined) => void;
  markStudied: (t: TopicId) => void;
  replace: (s: AppState) => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(load);
  const latest = useRef(state);
  const timer = useRef<number | undefined>(undefined);
  const first = useRef(true);

  // Debounced persistence: many quick updates (answers, ticks) → one write.
  useEffect(() => {
    latest.current = state;
    if (first.current) {
      first.current = false;
      return;
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => persist(state), SAVE_DELAY);
  }, [state]);

  // Never lose the last change when the tab is hidden or closed.
  useEffect(() => {
    const flush = () => {
      if (timer.current !== undefined) {
        window.clearTimeout(timer.current);
        timer.current = undefined;
        persist(latest.current);
      }
    };
    const onVis = () => document.visibilityState === 'hidden' && flush();
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const derived = useMemo<Derived>(() => {
    const stats = topicStats(state);
    return {
      stats,
      statMap: Object.fromEntries(stats.map((s) => [s.id, s])) as Record<TopicId, TopicStat>,
      predicted: predictedScore(state, stats),
      mistakes: mistakesToReview(state),
      streak: streak(state),
    };
    // studied / examDate do not affect these numbers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.attempts, state.mocks]);

  const addAttempts = useCallback((a: Attempt[]) => setState((s) => ({ ...s, attempts: [...s.attempts, ...a] })), []);
  const addMock = useCallback((m: MockResult) => setState((s) => ({ ...s, mocks: [...s.mocks, m] })), []);
  const setDiagnosticDone = useCallback(() => setState((s) => ({ ...s, diagnosticDoneAt: Date.now() })), []);
  const setExamDate = useCallback((d: string | undefined) => setState((s) => ({ ...s, examDate: d })), []);
  const markStudied = useCallback((t: TopicId) => setState((s) => ({ ...s, studied: { ...s.studied, [t]: Date.now() } })), []);
  const replace = useCallback((n: AppState) => setState({ ...EMPTY, ...n }), []);
  const reset = useCallback(() => setState(EMPTY), []);

  const value = useMemo(
    () => ({ state, derived, addAttempts, addMock, setDiagnosticDone, setExamDate, markStudied, replace, reset }),
    [state, derived, addAttempts, addMock, setDiagnosticDone, setExamDate, markStudied, replace, reset],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider missing');
  return s;
}
