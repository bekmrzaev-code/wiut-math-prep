import { ChevronDown, PartyPopper } from 'lucide-react';
import { useState } from 'react';
import { McqView, OpenView, QuestionMeta } from '../components/QuestionView';
import type { Question } from '../types';

export interface ReviewItem {
  q: Question;
  sel?: number;
  work?: string;
  checked?: boolean[];
  marks?: number;
}

const isWrong = (it: ReviewItem) => (it.q.type === 'mcq' ? it.sel !== it.q.answer : true);

/** Collapsible list of answered questions. Bodies (KaTeX-heavy) render only when opened. */
export function ReviewList({ items, seed = 1 }: { items: ReviewItem[]; seed?: number }) {
  const wrongCount = items.filter((it) => it.q.type === 'mcq' && isWrong(it)).length;
  const [filter, setFilter] = useState<'all' | 'wrong'>(wrongCount ? 'wrong' : 'all');
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const list = items.map((it, i) => ({ it, i })).filter(({ it }) => filter === 'all' || isWrong(it));

  const toggle = (id: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <div>
      <div className="row-between wrap">
        <div className="seg">
          <button className={filter === 'wrong' ? 'on' : ''} onClick={() => setFilter('wrong')}>
            Xatolar <span className="seg-count">{wrongCount}</span>
          </button>
          <button className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>
            Hammasi <span className="seg-count">{items.length}</span>
          </button>
        </div>
        {list.length > 1 && (
          <button className="btn ghost small" onClick={() => setOpen((s) => (s.size ? new Set() : new Set(list.map(({ it }) => it.q.id))))}>
            {open.size ? 'Hammasini yopish' : 'Hammasini ochish'}
          </button>
        )}
      </div>
      {list.length === 0 && (
        <p className="muted with-icon">
          <PartyPopper size={18} /> Xato yo'q, barakalla!
        </p>
      )}
      <div className="review-list">
        {list.map(({ it, i }) => {
          const isOpen = open.has(it.q.id);
          const tone = it.q.type === 'open' ? 'neutral' : isWrong(it) ? 'bad' : 'ok';
          return (
            <div key={it.q.id} className={`review-item ${isOpen ? 'open' : ''}`}>
              <button className="review-head" aria-expanded={isOpen} onClick={() => toggle(it.q.id)}>
                <span className={`dot ${tone}`} aria-label={tone === 'ok' ? "to'g'ri" : tone === 'bad' ? "noto'g'ri" : 'ochiq savol'} />
                <span className="review-num">{i + 1}</span>
                <QuestionMeta q={it.q} marks={it.marks} />
                <ChevronDown size={18} className="review-chevron" aria-hidden />
              </button>
              {isOpen && (
                <div className="review-body">
                  {it.q.type === 'mcq' ? (
                    <McqView q={it.q} selected={it.sel} reveal seed={seed} />
                  ) : (
                    <OpenView q={it.q} work={it.work ?? ''} reveal checked={it.checked ?? []} />
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
