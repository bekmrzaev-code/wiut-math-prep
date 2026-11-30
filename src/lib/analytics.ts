import { TOPICS } from '../data/topics';
import type { AppState, Attempt, TopicId } from '../types';

const DIFF_W = { 1: 1, 2: 1.5, 3: 2 } as const;
const DAY = 86400000;

export interface TopicStat {
  id: TopicId;
  mastery: number | null; // 0..100
  attempts: number;
  correct: number;
  priority: number;
  status: 'untested' | 'weak' | 'medium' | 'strong';
}

function masteryOf(list: Attempt[]): number | null {
  const recent = list.slice(-12);
  if (recent.length === 0) return null;
  let num = 0;
  let den = 0;
  recent.forEach((a, i) => {
    const w = DIFF_W[a.difficulty] * Math.pow(0.88, recent.length - 1 - i);
    num += w * a.score;
    den += w;
  });
  return Math.round((num / den) * 100);
}

/** Recency- and difficulty-weighted mastery over the last 12 attempts of a topic. */
export function topicMastery(attempts: Attempt[], topic: TopicId): number | null {
  return masteryOf(attempts.filter((a) => a.topic === topic));
}

export function statusOf(m: number | null): TopicStat['status'] {
  if (m === null) return 'untested';
  if (m < 50) return 'weak';
  if (m < 75) return 'medium';
  return 'strong';
}

export const STATUS_LABEL: Record<TopicStat['status'], string> = {
  untested: 'Sinalmagan',
  weak: 'Zaif',
  medium: "O'rtacha",
  strong: 'Kuchli',
};

/** One pass over all attempts, grouped by topic. */
export function topicStats(state: AppState): TopicStat[] {
  const byTopic = new Map<TopicId, Attempt[]>();
  for (const a of state.attempts) {
    let l = byTopic.get(a.topic);
    if (!l) byTopic.set(a.topic, (l = []));
    l.push(a);
  }
  return TOPICS.map((t) => {
    const list = byTopic.get(t.id) ?? [];
    const mastery = masteryOf(list);
    const m = mastery ?? 35;
    // importance in the exam × how much there is still to gain
    const priority = (t.weight + t.sampleCount / 3) * (1 - m / 100) + (mastery === null ? 0.4 : 0);
    let correct = 0;
    for (const a of list) if (a.score >= 1) correct++;
    return { id: t.id, mastery, attempts: list.length, correct, priority, status: statusOf(mastery) };
  });
}

export function byPriority(stats: TopicStat[], n = 16): TopicStat[] {
  return [...stats].sort((a, b) => b.priority - a.priority).slice(0, n);
}

export function recommended(state: AppState, n = 16): TopicStat[] {
  return byPriority(topicStats(state), n);
}

/** Expected score out of 100 using the frequency of each topic in the sample papers. */
export function predictedScore(state: AppState, stats = topicStats(state)): number | null {
  if (state.attempts.length < 8 && state.mocks.length === 0) return null;
  const tested = stats.filter((s) => s.mastery !== null);
  const fallback = tested.length ? tested.reduce((a, s) => a + (s.mastery ?? 0), 0) / tested.length : 40;
  const totalW = TOPICS.reduce((a, t) => a + t.sampleCount, 0);
  let est = 0;
  TOPICS.forEach((t, i) => {
    const m = stats[i].mastery;
    est += (t.sampleCount / totalW) * (m ?? fallback * 0.8);
  });
  const recentMocks = state.mocks.slice(-3);
  if (recentMocks.length) {
    const mockAvg = recentMocks.reduce((a, m) => a + (m.score / m.max) * 100, 0) / recentMocks.length;
    est = est * 0.4 + mockAvg * 0.6;
  }
  return Math.round(est);
}

export const dayKey = (t: number) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function streak(state: AppState): number {
  const days = new Set(state.attempts.map((a) => dayKey(a.at)));
  let n = 0;
  let t = Date.now();
  if (!days.has(dayKey(t))) t -= DAY; // today not done yet: count from yesterday
  while (days.has(dayKey(t))) {
    n++;
    t -= DAY;
  }
  return n;
}

export function activityLastDays(state: AppState, days = 28): { key: string; count: number; label: string }[] {
  const counts = new Map<string, number>();
  for (const a of state.attempts) {
    const k = dayKey(a.at);
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const t = Date.now() - i * DAY;
    const d = new Date(t);
    out.push({ key: dayKey(t), count: counts.get(dayKey(t)) ?? 0, label: `${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')}` });
  }
  return out;
}

export function daysUntil(date?: string): number | null {
  if (!date) return null;
  const target = new Date(date + 'T09:00:00').getTime();
  return Math.ceil((target - Date.now()) / DAY);
}

export function lastAttemptByQuestion(attempts: Attempt[]): Map<string, Attempt> {
  const m = new Map<string, Attempt>();
  for (const a of attempts) m.set(a.qid, a);
  return m;
}

export function mistakesToReview(state: AppState): string[] {
  const last = lastAttemptByQuestion(state.attempts);
  return [...last.values()].filter((a) => a.score < 1 && a.mode !== 'mock').map((a) => a.qid);
}

export type WeekKind = 'learn' | 'consolidate' | 'mock';
export interface RoadmapWeek {
  n: number;
  kind: WeekKind;
  topics: TopicStat[];
}

/**
 * Splits the time until the exam into weeks:
 * learning weeks (2–4 topics each, weakest/most frequent first), then
 * consolidation weeks (strong topics + spaced review) and a final mock week.
 * Long horizons get a second pass over the weakest topics instead of empty weeks.
 */
export function buildRoadmap(stats: TopicStat[], days: number | null): { weeks: RoadmapWeek[]; skipped: TopicStat[] } {
  const ordered = byPriority(stats);
  const toLearn = ordered.filter((s) => s.status !== 'strong');
  const strong = ordered.filter((s) => s.status === 'strong');
  const weeks = days && days > 0 ? Math.max(1, Math.ceil(days / 7)) : 6;

  if (weeks === 1) return { weeks: [{ n: 1, kind: 'mock', topics: toLearn.slice(0, 4) }], skipped: toLearn.slice(4) };

  const learnWeeks = Math.max(1, Math.min(weeks - 1, Math.ceil(toLearn.length / 2)));
  const perWeek = Math.min(5, Math.max(2, Math.ceil(toLearn.length / learnWeeks)));
  const out: RoadmapWeek[] = [];
  for (let w = 0; w < learnWeeks && w * perWeek < toLearn.length; w++) {
    out.push({ n: out.length + 1, kind: 'learn', topics: toLearn.slice(w * perWeek, (w + 1) * perWeek) });
  }
  const skipped = toLearn.slice(learnWeeks * perWeek);

  // remaining weeks before the final mock week: strong topics first, then a second pass over the weakest
  const review = [...strong, ...toLearn];
  let r = 0;
  while (out.length < weeks - 1 && review.length) {
    const chunk = review.slice(r, r + 3);
    if (chunk.length === 0) {
      r = 0;
      continue;
    }
    out.push({ n: out.length + 1, kind: 'consolidate', topics: chunk });
    r += 3;
  }
  out.push({ n: out.length + 1, kind: 'mock', topics: toLearn.slice(0, 3) });
  return { weeks: out, skipped };
}
