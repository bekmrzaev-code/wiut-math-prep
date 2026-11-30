import { ArrowRight, Eye, Flag, HelpCircle, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import type { Attempt, Mode, Question } from '../types';
import { useAnswerKeys } from './keys';
import { HintBox, KeyHints, McqView, OpenView, optionOrder, QuestionMeta } from './QuestionView';

interface Answer {
  sel?: number;
  work: string;
  checked: boolean[];
  revealed: boolean;
  time: number;
}

export function scoreOf(q: Question, a: Answer | undefined): number {
  if (!a) return 0;
  if (q.type === 'mcq') return a.sel === q.answer ? 1 : 0;
  const got = q.rubric.reduce((s, r, i) => s + (a.checked[i] ? r.marks : 0), 0);
  return got / q.marks;
}

/**
 * One-question-at-a-time runner.
 * feedback=true: practice (answer is checked immediately, solution shown).
 * feedback=false: diagnostic (no feedback until the end).
 */
export function QuizRunner({
  questions,
  mode,
  feedback,
  seed: seedProp,
  onFinish,
  onQuit,
}: {
  questions: Question[];
  mode: Mode;
  feedback: boolean;
  /** option shuffle seed; pass the same one to the review list so layouts match */
  seed?: number;
  onFinish: (attempts: Attempt[], answers: Record<string, Answer>) => void;
  onQuit?: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [ownSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const seed = seedProp ?? ownSeed;
  const [hintOpen, setHintOpen] = useState(false);
  const shownAt = useRef(Date.now());

  const q = questions[idx];
  const a: Answer = answers[q.id] ?? { work: '', checked: [], revealed: false, time: 0 };
  const set = (patch: Partial<Answer>) => setAnswers((s) => ({ ...s, [q.id]: { ...a, ...patch } }));
  const order = useMemo(() => (q.type === 'mcq' ? optionOrder(q, seed) : []), [q, seed]);

  const elapsed = () => Math.round((Date.now() - shownAt.current) / 1000);

  const select = (i: number) => {
    if (q.type !== 'mcq' || (feedback && a.revealed)) return;
    if (feedback) set({ sel: i, revealed: true, time: elapsed() });
    else set({ sel: i });
  };

  const canNext = feedback ? a.revealed : q.type === 'open' || a.sel !== undefined;

  const next = () => {
    if (!canNext) return;
    const updated = { ...answers, [q.id]: { ...a, time: a.time || elapsed() } };
    setAnswers(updated);
    setHintOpen(false);
    if (idx + 1 < questions.length) {
      setIdx(idx + 1);
      shownAt.current = Date.now();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const now = Date.now();
      const attempts: Attempt[] = questions.map((qq) => ({
        qid: qq.id,
        topic: qq.topic,
        difficulty: qq.difficulty,
        score: scoreOf(qq, updated[qq.id]),
        timeSec: updated[qq.id]?.time ?? 0,
        at: now,
        mode,
      }));
      onFinish(attempts, updated);
    }
  };

  useAnswerKeys({
    onOption: (pos) => order[pos] !== undefined && select(order[pos]),
    onNext: next,
    onHint: () => feedback && !a.revealed && setHintOpen(true),
  });

  const progress = ((idx + (canNext ? 1 : 0)) / questions.length) * 100;
  const correctSoFar = feedback ? Object.entries(answers).filter(([id, x]) => x.revealed && questions.find((qq) => qq.id === id)?.type === 'mcq' && scoreOf(questions.find((qq) => qq.id === id)!, x) === 1).length : 0;

  return (
    <div className="runner">
      <div className="runner-top">
        <span className="runner-count">
          {idx + 1}
          <span className="muted">/{questions.length}</span>
        </span>
        <div className="progress" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        {feedback && (
          <span className="runner-score" title="To'g'ri javoblar">
            {correctSoFar} ✓
          </span>
        )}
        {onQuit && (
          <button className="btn ghost small" onClick={onQuit}>
            <X size={16} /> Chiqish
          </button>
        )}
      </div>

      <div className="card question-card">
        <QuestionMeta q={q} />
        {q.type === 'mcq' ? (
          <McqView key={q.id} q={q} seed={seed} selected={a.sel} reveal={feedback && a.revealed} onSelect={select} />
        ) : (
          <OpenView
            key={q.id}
            q={q}
            work={a.work}
            onWork={a.revealed ? undefined : (w) => set({ work: w })}
            reveal={a.revealed}
            checked={a.checked}
            onCheck={(i, v) => {
              const c = [...a.checked];
              c[i] = v;
              set({ checked: c });
            }}
          />
        )}

        <div className="runner-actions">
          {feedback && !a.revealed && <HintBox hint={q.hint} open={hintOpen} onOpen={() => setHintOpen(true)} />}
          <span className="spacer" />
          {!feedback && q.type === 'mcq' && a.sel === undefined && (
            <button className="btn ghost" onClick={() => set({ sel: -1 })}>
              <HelpCircle size={16} /> Bilmayman
            </button>
          )}
          {q.type === 'open' && !a.revealed && (
            <button className="btn" onClick={() => set({ revealed: true, time: elapsed() })}>
              <Eye size={16} /> Yechimni ko'rish
            </button>
          )}
          {canNext && (
            <button className="btn primary" onClick={next} autoFocus>
              {idx + 1 < questions.length ? (
                <>
                  Keyingi <ArrowRight size={16} />
                </>
              ) : (
                <>
                  Yakunlash <Flag size={16} />
                </>
              )}
            </button>
          )}
        </div>
      </div>
      <KeyHints
        items={[
          ['A–D', 'javob'],
          ['Enter', 'keyingi'],
          ...(feedback ? ([['H', 'yordam']] as [string, string][]) : []),
        ]}
      />
    </div>
  );
}

export type { Answer };
