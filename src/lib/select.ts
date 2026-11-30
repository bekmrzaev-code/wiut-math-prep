import { QUESTIONS, QUESTION_MAP } from '../data/questions';
import { TOPICS } from '../data/topics';
import type { AppState, Difficulty, McqQuestion, OpenQuestion, Question, TopicId } from '../types';
import { lastAttemptByQuestion, mistakesToReview, topicStats } from './analytics';

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const mcqs = () => QUESTIONS.filter((q): q is McqQuestion => q.type === 'mcq');
const opens = () => QUESTIONS.filter((q): q is OpenQuestion => q.type === 'open');

/** One medium question per topic + a harder one for the most frequent topics. */
export function diagnosticSet(): Question[] {
  const out: Question[] = [];
  for (const t of TOPICS) {
    const pool = mcqs().filter((q) => q.topic === t.id);
    const mid = shuffle(pool.filter((q) => q.difficulty === 2));
    out.push(mid[0] ?? shuffle(pool)[0]);
    if (t.weight === 3) {
      const hard = shuffle(pool.filter((q) => q.difficulty === 3));
      if (hard[0]) out.push(hard[0]);
    }
  }
  return out;
}

function targetDifficulty(m: number | null): Difficulty {
  if (m === null || m < 45) return 1;
  if (m < 75) return 2;
  return 3;
}

/** Score candidates so that unseen and previously-missed questions come first. */
function rank(pool: Question[], state: AppState): Question[] {
  const last = lastAttemptByQuestion(state.attempts);
  const mastery = new Map(topicStats(state).map((s) => [s.id, s.mastery]));
  const scored = pool.map((q) => {
    const a = last.get(q.id);
    const m = mastery.get(q.topic) ?? null;
    let s = Math.random() * 1.5;
    if (!a) s += 3;
    else if (a.score < 1) s += 4;
    else s -= 2 + Math.max(0, 3 - (Date.now() - a.at) / 86400000);
    s -= Math.abs(q.difficulty - targetDifficulty(m)) * 0.8;
    return { q, s };
  });
  return scored.sort((a, b) => b.s - a.s).map((x) => x.q);
}

export interface PracticeOptions {
  topic: TopicId | 'smart';
  difficulty: Difficulty | 'mix';
  count: number;
  includeOpen: boolean;
}

export function practiceSet(state: AppState, o: PracticeOptions): Question[] {
  let pool: Question[] = QUESTIONS.filter((q) => (o.includeOpen ? true : q.type === 'mcq'));
  if (o.difficulty !== 'mix') pool = pool.filter((q) => q.difficulty === o.difficulty);

  if (o.topic !== 'smart') {
    return rank(pool.filter((q) => q.topic === o.topic), state).slice(0, o.count);
  }

  // smart: draw from the highest-priority topics, weighted
  const stats = topicStats(state).sort((a, b) => b.priority - a.priority).slice(0, 5);
  const total = stats.reduce((a, s) => a + s.priority, 0) || 1;
  const out: Question[] = [];
  const used = new Set<string>();
  for (const s of stats) {
    const k = Math.max(1, Math.round((s.priority / total) * o.count));
    for (const q of rank(pool.filter((q) => q.topic === s.id), state)) {
      if (out.length >= o.count || used.size >= o.count) break;
      if (k <= out.filter((x) => x.topic === s.id).length) break;
      out.push(q);
      used.add(q.id);
    }
  }
  if (out.length < o.count) {
    for (const q of rank(pool, state)) {
      if (out.length >= o.count) break;
      if (!used.has(q.id)) {
        out.push(q);
        used.add(q.id);
      }
    }
  }
  return shuffle(out);
}

export function reviewSet(state: AppState, count = 15): Question[] {
  return mistakesToReview(state)
    .map((id) => QUESTION_MAP[id])
    .filter(Boolean)
    .slice(-count);
}

export interface MockItem {
  q: Question;
  marks: number;
}

/** Mirrors the 2025 paper: 10×2 + 15×4 MCQ, 2×6 + 1×8 open = 100 marks. */
export function mockSet(state: AppState): MockItem[] {
  const last = lastAttemptByQuestion(state.attempts);
  const fresh = (q: Question) => (last.has(q.id) ? 1 : 0) + Math.random();
  const byFresh = (list: Question[]) => [...list].sort((a, b) => fresh(a) - fresh(b));

  const spread = (list: Question[], n: number) => {
    // pick n while spreading across topics
    const out: Question[] = [];
    const perTopic = new Map<TopicId, number>();
    for (const cap of [1, 2, 3, 9]) {
      for (const q of byFresh(list)) {
        if (out.length >= n) break;
        if (out.includes(q)) continue;
        if ((perTopic.get(q.topic) ?? 0) >= cap) continue;
        out.push(q);
        perTopic.set(q.topic, (perTopic.get(q.topic) ?? 0) + 1);
      }
    }
    return out;
  };

  const easy = spread(mcqs().filter((q) => q.difficulty === 1), 10);
  const hard = spread(mcqs().filter((q) => q.difficulty >= 2), 15).sort((a, b) => a.difficulty - b.difficulty);
  const six = byFresh(opens().filter((q) => q.marks === 6)).slice(0, 2);
  const eight = byFresh(opens().filter((q) => q.marks === 8)).slice(0, 1);

  return [
    ...easy.map((q) => ({ q, marks: 2 })),
    ...hard.map((q) => ({ q, marks: 4 })),
    ...six.map((q) => ({ q, marks: 6 })),
    ...eight.map((q) => ({ q, marks: 8 })),
  ];
}
