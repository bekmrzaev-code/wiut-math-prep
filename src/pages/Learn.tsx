import { BookOpen, CircleCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PageHeader, StatusBadge, TopicIcon } from '../components/ui';
import { QUESTIONS } from '../data/questions';
import { TOPICS } from '../data/topics';
import { go } from '../lib/router';
import { useStore } from '../lib/store';
import type { TopicId } from '../types';

const COUNTS = QUESTIONS.reduce<Partial<Record<TopicId, number>>>((m, q) => ((m[q.topic] = (m[q.topic] ?? 0) + 1), m), {});

type Filter = 'all' | 'weak' | 'untested' | 'strong';
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Hammasi' },
  { id: 'weak', label: 'Zaif' },
  { id: 'untested', label: 'Sinalmagan' },
  { id: 'strong', label: 'Kuchli' },
];

export function LearnList() {
  const { state, derived } = useStore();
  const [filter, setFilter] = useState<Filter>('all');
  const list = useMemo(
    () =>
      TOPICS.filter((t) => {
        const s = derived.statMap[t.id].status;
        return filter === 'all' || (filter === 'weak' ? s === 'weak' || s === 'medium' : s === filter);
      }),
    [filter, derived.statMap],
  );
  const studied = Object.keys(state.studied).length;

  return (
    <div className="page">
      <PageHeader
        icon={BookOpen}
        title="Mavzular"
        subtitle={`${TOPICS.length} ta mavzu · ${studied} tasi o'qilgan. Har birida nazariya, formulalar, namunaviy yechim va imtihon maslahati.`}
      />
      <div className="seg" role="tablist" aria-label="Saralash">
        {FILTERS.map((f) => (
          <button key={f.id} role="tab" aria-selected={filter === f.id} className={filter === f.id ? 'on' : ''} onClick={() => setFilter(f.id)}>
            {f.label}
          </button>
        ))}
      </div>
      {list.length === 0 && <p className="muted">Bu bo'limda hozircha mavzu yo'q.</p>}
      <div className="topic-grid">
        {list.map((t) => {
          const s = derived.statMap[t.id];
          return (
            <button key={t.id} className="topic-card" onClick={() => go(`learn/${t.id}`)}>
              <span className="topic-card-head">
                <TopicIcon id={t.id} />
                {state.studied[t.id] && (
                  <span className="studied" title="O'qilgan">
                    <CircleCheck size={17} />
                  </span>
                )}
              </span>
              <strong>{t.name}</strong>
              <span className="muted small">{t.en}</span>
              <span className="topic-card-foot">
                <StatusBadge status={s.status} mastery={s.mastery} />
                <span className="muted small">{COUNTS[t.id] ?? 0} savol</span>
              </span>
              <span className="mini-bar" aria-hidden>
                <span style={{ width: `${s.mastery ?? 0}%` }} />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
