import { Check, CircleAlert, CircleCheck, CircleX, Lightbulb, X } from 'lucide-react';
import { useMemo } from 'react';
import { TOPIC_MAP } from '../data/topics';
import type { McqQuestion, OpenQuestion, Question } from '../types';
import { Figure } from './Figure';
import { Rich } from './Rich';

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Stable per (question, seed) option order, so the same session always shows the same layout. */
export function optionOrder(q: McqQuestion, seed: number): number[] {
  const idx = q.options.map((_, i) => i);
  let h = hash(q.id + ':' + seed);
  for (let i = idx.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = h % (i + 1);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
}

const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const DIFF_LABEL = { 1: 'Oson', 2: "O'rta", 3: 'Qiyin' } as const;

export function QuestionMeta({ q, marks, number }: { q: Question; marks?: number; number?: number }) {
  const t = TOPIC_MAP[q.topic];
  return (
    <div className="q-meta">
      {number !== undefined && <span className="q-num">{number}</span>}
      <span className="chip">{t.name}</span>
      <span className={`chip diff-${q.difficulty}`}>{DIFF_LABEL[q.difficulty]}</span>
      {q.type === 'open' && <span className="chip open">Ochiq savol</span>}
      {marks !== undefined && <span className="chip marks">{marks} ball</span>}
    </div>
  );
}

export function McqView({
  q,
  selected,
  onSelect,
  reveal,
  seed,
}: {
  q: McqQuestion;
  selected: number | undefined;
  onSelect?: (i: number) => void;
  reveal: boolean;
  seed: number;
}) {
  const order = useMemo(() => optionOrder(q, seed), [q, seed]);
  return (
    <div className="question">
      <Rich text={q.q} className="q-text" />
      {q.figure && <Figure fig={q.figure} />}
      <div className="options" role="radiogroup">
        {order.map((oi, pos) => {
          const isSel = selected === oi;
          const isAns = q.answer === oi;
          let cls = 'option';
          if (isSel) cls += ' selected';
          if (reveal && isAns) cls += ' correct';
          if (reveal && isSel && !isAns) cls += ' wrong';
          return (
            <button
              key={oi}
              type="button"
              role="radio"
              aria-checked={isSel}
              className={cls}
              disabled={reveal || !onSelect}
              onClick={() => onSelect?.(oi)}
            >
              <span className="opt-letter">{LETTERS[pos]}</span>
              <Rich text={q.options[oi]} inline />
              {reveal && isAns && <Check size={18} strokeWidth={3} className="opt-mark" aria-label="to'g'ri" />}
              {reveal && isSel && !isAns && <X size={18} strokeWidth={3} className="opt-mark" aria-label="noto'g'ri" />}
            </button>
          );
        })}
      </div>
      {reveal && (
        <div className={`feedback ${selected === q.answer ? 'ok' : 'bad'}`}>
          <div className="feedback-title">
            {selected === q.answer ? (
              <>
                <CircleCheck size={19} /> To'g'ri!
              </>
            ) : selected === undefined || selected < 0 ? (
              <>
                <CircleAlert size={19} /> Javob berilmagan
              </>
            ) : (
              <>
                <CircleX size={19} /> Noto'g'ri
              </>
            )}
          </div>
          <Rich text={q.solution} />
        </div>
      )}
    </div>
  );
}

export function OpenView({
  q,
  work,
  onWork,
  reveal,
  checked,
  onCheck,
}: {
  q: OpenQuestion;
  work: string;
  onWork?: (s: string) => void;
  reveal: boolean;
  checked: boolean[];
  onCheck?: (i: number, v: boolean) => void;
}) {
  const got = q.rubric.reduce((a, s, i) => a + (checked[i] ? s.marks : 0), 0);
  return (
    <div className="question">
      <Rich text={q.q} className="q-text" />
      {q.figure && <Figure fig={q.figure} />}
      <label className="work-label">
        Yechimingiz (qog'ozda yechib, asosiy qadamlarni shu yerga yozing):
        <textarea
          value={work}
          onChange={(e) => onWork?.(e.target.value)}
          readOnly={!onWork}
          rows={5}
          placeholder="Masalan: 3x = √x → 9x² = x → ..."
        />
      </label>
      {reveal && (
        <div className="feedback neutral">
          <div className="feedback-title">
            Javob: <Rich text={q.finalAnswer} inline />
          </div>
          <p className="muted small">
            Baholash mezoni. O'zingiz to'g'ri bajargan qadamlarni belgilang (imtihonda ham ball qadamlar uchun beriladi):
          </p>
          <ul className="rubric">
            {q.rubric.map((s, i) => (
              <li key={i}>
                <label>
                  <input type="checkbox" checked={!!checked[i]} disabled={!onCheck} onChange={(e) => onCheck?.(i, e.target.checked)} />
                  <span className="rubric-text">
                    <Rich text={s.text} inline />
                  </span>
                  <span className="rubric-marks">{s.marks} b</span>
                </label>
              </li>
            ))}
          </ul>
          <div className="rubric-total">
            Ball: <strong>{got}</strong> / {q.marks}
          </div>
        </div>
      )}
    </div>
  );
}

export function HintBox({ hint, open, onOpen }: { hint?: string; open: boolean; onOpen: () => void }) {
  if (!hint) return null;
  return open ? (
    <div className="hint">
      <Lightbulb size={17} className="hint-icon" aria-hidden />
      <Rich text={hint} inline />
    </div>
  ) : (
    <button className="btn ghost small" onClick={onOpen}>
      <Lightbulb size={16} /> Yordam <kbd>H</kbd>
    </button>
  );
}

export function KeyHints({ items }: { items: [string, string][] }) {
  return (
    <div className="key-hints" aria-hidden>
      {items.map(([k, label]) => (
        <span key={k}>
          <kbd>{k}</kbd> {label}
        </span>
      ))}
    </div>
  );
}
