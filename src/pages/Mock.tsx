import { AlarmClock, ArrowLeft, ArrowRight, Ban, ChartColumn, Clock, FileText, Flag, FlagOff, ListChecks, NotebookPen, PhoneOff, Play, RotateCcw, Send, Timer } from 'lucide-react';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Ring } from '../components/Charts';
import { useUI } from '../components/Feedback';
import { useAnswerKeys } from '../components/keys';
import { KeyHints, McqView, OpenView, optionOrder, QuestionMeta } from '../components/QuestionView';
import { PageHeader, SectionTitle } from '../components/ui';
import { QUESTION_MAP } from '../data/questions';
import { TOPIC_MAP } from '../data/topics';
import { go } from '../lib/router';
import { mockSet, type MockItem } from '../lib/select';
import { useStore } from '../lib/store';
import type { Attempt, MockResult, TopicId } from '../types';
import { ReviewList } from './Review';

const DURATION = 90 * 60;
const SAVE_KEY = 'wiut-mock-in-progress';

interface Ans {
  sel?: number;
  work: string;
  checked: boolean[];
  flag?: boolean;
}

interface Saved {
  items: { id: string; marks: number }[];
  answers: Record<string, Ans>;
  startedAt: number;
  seed: number;
  phase: 'run' | 'grade';
}

function loadSaved(): Saved | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
function writeSaved(s: Saved | null) {
  try {
    if (s) localStorage.setItem(SAVE_KEY, JSON.stringify(s));
    else localStorage.removeItem(SAVE_KEY);
  } catch {
    /* ignore */
  }
}

const fmt = (sec: number) => {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

const SECTIONS = [
  { key: 'A', name: 'Oson testlar', count: 10, marks: 2, minutes: 15 },
  { key: 'B', name: "O'rta va qiyin testlar", count: 15, marks: 4, minutes: 42 },
  { key: 'C', name: 'Ochiq savollar', count: 3, marks: '6 / 8', total: 20, minutes: 25 },
];

/** Only this component re-renders every second; the question view stays untouched. */
const Countdown = memo(function Countdown({ startedAt, onExpire }: { startedAt: number; onExpire: () => void }) {
  const [now, setNow] = useState(Date.now());
  const remaining = DURATION - (now - startedAt) / 1000;
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  useEffect(() => {
    if (remaining <= 0) onExpire();
  }, [remaining <= 0, onExpire]); // eslint-disable-line react-hooks/exhaustive-deps
  const pct = Math.max(0, Math.min(100, (remaining / DURATION) * 100));
  return (
    <div className={`timer ${remaining < 600 ? 'low' : ''}`} role="timer" aria-label={`Qolgan vaqt ${fmt(remaining)}`}>
      <Clock size={19} aria-hidden />
      <span>{fmt(remaining)}</span>
      <span className="timer-bar" aria-hidden>
        <span style={{ width: `${pct}%` }} />
      </span>
    </div>
  );
});

export function Mock() {
  const { state, addAttempts, addMock } = useStore();
  const { confirm, toast } = useUI();
  const [saved, setSaved] = useState<Saved | null>(loadSaved);
  const [idx, setIdx] = useState(0);
  const [result, setResult] = useState<{ res: MockResult; items: MockItem[]; answers: Record<string, Ans>; seed: number } | null>(null);

  const items: MockItem[] = useMemo(() => (saved ? saved.items.map((it) => ({ q: QUESTION_MAP[it.id], marks: it.marks })).filter((x) => x.q) : []), [saved?.items]); // eslint-disable-line react-hooks/exhaustive-deps

  // Debounced persistence (typing in the workings box must not write on every keystroke).
  const latest = useRef(saved);
  latest.current = saved;
  useEffect(() => {
    const t = window.setTimeout(() => writeSaved(saved), saved && saved.phase === 'run' ? 600 : 0);
    return () => window.clearTimeout(t);
  }, [saved]);
  useEffect(() => {
    const flush = () => writeSaved(latest.current);
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, []);

  const toGrade = useCallback(() => setSaved((s) => (s && s.phase === 'run' ? { ...s, phase: 'grade' } : s)), []);
  const onExpire = useCallback(() => {
    toGrade();
    toast('Vaqt tugadi. Ochiq savollarni baholang.', 'warn');
  }, [toGrade, toast]);

  const startNew = () => {
    const set = mockSet(state);
    setIdx(0);
    setResult(null);
    setSaved({ items: set.map((m) => ({ id: m.q.id, marks: m.marks })), answers: {}, startedAt: Date.now(), seed: Math.floor(Math.random() * 1e9), phase: 'run' });
    window.scrollTo(0, 0);
  };

  const setAns = (id: string, patch: Partial<Ans>) =>
    setSaved((s) => {
      if (!s) return s;
      const cur = s.answers[id] ?? { work: '', checked: [] };
      return { ...s, answers: { ...s.answers, [id]: { ...cur, ...patch } } };
    });

  const finish = () => {
    if (!saved) return;
    const at = Date.now();
    let score = 0;
    let max = 0;
    const byTopic: MockResult['byTopic'] = {};
    const attempts: Attempt[] = [];
    for (const { q, marks } of items) {
      const a = saved.answers[q.id];
      const frac = q.type === 'mcq' ? (a?.sel === q.answer ? 1 : 0) : q.rubric.reduce((s, r, i) => s + (a?.checked[i] ? r.marks : 0), 0) / q.marks;
      const got = Math.round(frac * marks * 10) / 10;
      score += got;
      max += marks;
      const t = (byTopic[q.topic as TopicId] ??= { got: 0, max: 0 });
      t.got += got;
      t.max += marks;
      attempts.push({ qid: q.id, topic: q.topic, difficulty: q.difficulty, score: frac, timeSec: 0, at, mode: 'mock' });
    }
    const durationSec = Math.min(DURATION, Math.round((at - saved.startedAt) / 1000));
    const res: MockResult = { at, score: Math.round(score), max, durationSec, byTopic };
    addAttempts(attempts);
    addMock(res);
    setResult({ res, items, answers: saved.answers, seed: saved.seed });
    setSaved(null);
    window.scrollTo(0, 0);
  };

  const running = !!saved && saved.phase === 'run' && items.length > 0 && !result;
  const cur = running ? items[Math.min(idx, items.length - 1)] : undefined;
  const curAns = cur && saved ? saved.answers[cur.q.id] : undefined;
  const order = useMemo(() => (cur && cur.q.type === 'mcq' && saved ? optionOrder(cur.q, saved.seed) : []), [cur, saved?.seed]); // eslint-disable-line react-hooks/exhaustive-deps

  useAnswerKeys(
    {
      onOption: (pos) => cur && order[pos] !== undefined && setAns(cur.q.id, { sel: order[pos] }),
      onNext: () => setIdx((i) => Math.min(items.length - 1, i + 1)),
      onPrev: () => setIdx((i) => Math.max(0, i - 1)),
      onFlag: () => cur && setAns(cur.q.id, { flag: !curAns?.flag }),
    },
    running,
  );

  // ── RESULT ──
  if (result) {
    const { res } = result;
    const pct = Math.round((res.score / res.max) * 100);
    const sections = [
      { name: 'A · 2 ballik testlar', f: (m: MockItem) => m.marks === 2 },
      { name: 'B · 4 ballik testlar', f: (m: MockItem) => m.marks === 4 },
      { name: 'C · Ochiq savollar', f: (m: MockItem) => m.marks >= 6 },
    ].map((s) => {
      const list = result.items.filter(s.f);
      const got = list.reduce((a, m) => {
        const an = result.answers[m.q.id];
        if (m.q.type === 'mcq') return a + (an?.sel === m.q.answer ? m.marks : 0);
        return a + m.q.rubric.reduce((x, r, i) => x + (an?.checked[i] ? r.marks : 0), 0);
      }, 0);
      return { ...s, got, max: list.reduce((a, m) => a + m.marks, 0) };
    });
    const topics = Object.entries(res.byTopic).sort((a, b) => a[1]!.got / a[1]!.max - b[1]!.got / b[1]!.max);
    return (
      <div className="page">
        <PageHeader icon={Timer} title="Sinov imtihoni natijasi" subtitle={new Date(res.at).toLocaleString()} />
        <div className="grid-2">
          <section className="card result-hero">
            <Ring value={pct} size={150} label="/ 100" />
            <div>
              <div className="big-number">
                {res.score}
                <span className="muted">/{res.max}</span>
              </div>
              <p className="muted">
                Sarflangan vaqt: <strong>{fmt(res.durationSec)}</strong> / 90:00
              </p>
              <div className="row-actions">
                <button className="btn primary" onClick={startNew}>
                  <RotateCcw size={16} /> Yangi sinov
                </button>
                <button className="btn" onClick={() => go('stats')}>
                  <ChartColumn size={16} /> Statistika
                </button>
              </div>
            </div>
          </section>
          <section className="card">
            <SectionTitle icon={ListChecks}>Qismlar bo'yicha</SectionTitle>
            <div className="part-bars">
              {sections.map((s) => (
                <div className="part-bar" key={s.name}>
                  <div className="row-between">
                    <span>{s.name}</span>
                    <strong className="num">
                      {s.got}/{s.max}
                    </strong>
                  </div>
                  <span className="mini-bar">
                    <span style={{ width: `${s.max ? (s.got / s.max) * 100 : 0}%` }} />
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
        <section className="card">
          <SectionTitle icon={ChartColumn}>Mavzular bo'yicha (zaifdan kuchliga)</SectionTitle>
          <div className="topic-score-grid">
            {topics.map(([t, v]) => (
              <button key={t} className="topic-score" onClick={() => go(`learn/${t}`)}>
                <span>{TOPIC_MAP[t as TopicId].name}</span>
                <strong className="num">
                  {v!.got}/{v!.max}
                </strong>
              </button>
            ))}
          </div>
        </section>
        <section className="card">
          <SectionTitle icon={NotebookPen}>Javoblarni tahlil qilish</SectionTitle>
          <ReviewList
            seed={result.seed}
            items={result.items.map((m) => ({ q: m.q, sel: result.answers[m.q.id]?.sel, work: result.answers[m.q.id]?.work, checked: result.answers[m.q.id]?.checked, marks: m.marks }))}
          />
        </section>
      </div>
    );
  }

  // ── GRADE OPEN QUESTIONS ──
  if (saved && saved.phase === 'grade') {
    const opens = items.filter((m) => m.q.type === 'open');
    const got = opens.reduce((a, m) => a + (m.q.type === 'open' ? m.q.rubric.reduce((x, r, i) => x + (saved.answers[m.q.id]?.checked[i] ? r.marks : 0), 0) : 0), 0);
    return (
      <div className="page narrow">
        <PageHeader
          icon={NotebookPen}
          title="Ochiq savollarni baholash"
          subtitle="Testlar avtomatik tekshirildi. Ochiq savollarda namunaviy yechim bilan solishtirib, to'g'ri bajargan qadamlaringizni belgilang. Halol baholang!"
        />
        {opens.map((m) => {
          const a = saved.answers[m.q.id] ?? { work: '', checked: [] };
          return m.q.type === 'open' ? (
            <section className="card" key={m.q.id}>
              <QuestionMeta q={m.q} marks={m.marks} number={items.indexOf(m) + 1} />
              <OpenView
                q={m.q}
                work={a.work}
                reveal
                checked={a.checked}
                onCheck={(i, v) => {
                  const c = [...a.checked];
                  c[i] = v;
                  setAns(m.q.id, { checked: c });
                }}
              />
            </section>
          ) : null;
        })}
        <div className="sticky-actions">
          <span>
            Ochiq savollar: <strong>{got}</strong> / 20
          </span>
          <button className="btn primary" onClick={finish}>
            Natijani ko'rish <ArrowRight size={17} />
          </button>
        </div>
      </div>
    );
  }

  // ── RUNNING ──
  if (running && cur && saved) {
    const answered = (m: MockItem) => {
      const x = saved.answers[m.q.id];
      return m.q.type === 'mcq' ? x?.sel !== undefined : !!x?.work?.trim();
    };
    const nAnswered = items.filter(answered).length;
    const flagged = items.filter((m) => saved.answers[m.q.id]?.flag).length;
    const a = curAns ?? { work: '', checked: [] };
    const submit = async () => {
      const left = items.length - nAnswered;
      const ok = await confirm({
        title: 'Imtihonni topshirasizmi?',
        body: left ? `${left} ta savolga javob berilmagan. Topshirgandan keyin javoblarni o'zgartirib bo'lmaydi.` : "Barcha savollarga javob berdingiz. Topshirgandan keyin javoblarni o'zgartirib bo'lmaydi.",
        confirmLabel: 'Topshirish',
        cancelLabel: 'Davom etish',
      });
      if (ok) toGrade();
    };
    return (
      <div className="page mock-run">
        <div className="mock-bar">
          <Countdown startedAt={saved.startedAt} onExpire={onExpire} />
          <span className="muted small mock-progress">
            <strong className="text">{nAnswered}</strong>/{items.length} javob
            {flagged > 0 && (
              <>
                {' '}
                · <Flag size={12} /> {flagged}
              </>
            )}
          </span>
          <button className="btn primary small" onClick={submit}>
            <Send size={15} /> Topshirish
          </button>
        </div>
        <div className="mock-layout">
          <nav className="qgrid-wrap" aria-label="Savollar">
            {[
              ['A', 0, 10],
              ['B', 10, 25],
              ['C', 25, items.length],
            ].map(([label, from, to]) => (
              <div key={label as string}>
                <div className="qgrid-label">{label} qism</div>
                <div className="qgrid">
                  {items.slice(from as number, to as number).map((m, j) => {
                    const i = (from as number) + j;
                    return (
                      <button
                        key={m.q.id}
                        className={`qcell ${i === idx ? 'cur' : ''} ${answered(m) ? 'ans' : ''} ${saved.answers[m.q.id]?.flag ? 'flag' : ''}`}
                        onClick={() => setIdx(i)}
                        aria-label={`${i + 1}-savol, ${m.marks} ball${answered(m) ? ', javob berilgan' : ''}`}
                        aria-current={i === idx ? 'step' : undefined}
                      >
                        {i + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
          <section className="card question-card">
            <QuestionMeta q={cur.q} marks={cur.marks} number={idx + 1} />
            {cur.q.type === 'mcq' ? (
              <McqView key={cur.q.id} q={cur.q} seed={saved.seed} selected={a.sel} reveal={false} onSelect={(i) => setAns(cur.q.id, { sel: i })} />
            ) : (
              <OpenView key={cur.q.id} q={cur.q} work={a.work} onWork={(w) => setAns(cur.q.id, { work: w })} reveal={false} checked={[]} />
            )}
            <div className="runner-actions">
              <button className={`btn ghost small ${a.flag ? 'flagged' : ''}`} onClick={() => setAns(cur.q.id, { flag: !a.flag })}>
                {a.flag ? <FlagOff size={16} /> : <Flag size={16} />}
                {a.flag ? 'Belgini olish' : 'Keyinroq qaytish'}
              </button>
              <span className="spacer" />
              <button className="btn" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>
                <ArrowLeft size={16} /> Oldingi
              </button>
              <button className="btn primary" disabled={idx >= items.length - 1} onClick={() => setIdx(idx + 1)}>
                Keyingi <ArrowRight size={16} />
              </button>
            </div>
          </section>
        </div>
        <KeyHints
          items={[
            ['A–D', 'javob'],
            ['← →', 'savollar'],
            ['F', 'belgilash'],
          ]}
        />
      </div>
    );
  }

  // ── INTRO ──
  const lastMocks = state.mocks.slice(-5);
  return (
    <div className="page narrow">
      <PageHeader icon={Timer} title="Sinov imtihoni" subtitle="WIUT 2025 namunaviy imtihoni formatida: 90 daqiqa, 28 savol, 100 ball" />
      <div className="format-cards">
        {SECTIONS.map((s) => (
          <div className="format-card" key={s.key}>
            <span className="format-key">{s.key}</span>
            <strong>{s.name}</strong>
            <span className="muted small">
              {s.count} × {s.marks} ball
            </span>
            <span className="format-total">{s.total ?? s.count * (s.marks as number)} ball</span>
          </div>
        ))}
      </div>

      <section className="card">
        <SectionTitle icon={AlarmClock} tone="warn">
          Vaqtni taqsimlash
        </SectionTitle>
        <div className="time-plan" role="img" aria-label="A 15, B 42, C 25, tekshirish 8 daqiqa">
          {[...SECTIONS.map((s) => ({ k: s.key, m: s.minutes })), { k: '✓', m: 8 }].map((p) => (
            <span key={p.k} className={`tp-seg tp-${p.k === '✓' ? 'check' : p.k}`} style={{ flex: p.m }}>
              <strong>{p.k === '✓' ? 'Tekshirish' : `${p.k} qism`}</strong>
              <span>{p.m} daq</span>
            </span>
          ))}
        </div>
        <ul className="icon-list">
          <li>
            <Ban size={18} />
            <span>Kalkulyatorsiz, qog'oz va ruchka bilan ishlang</span>
          </li>
          <li>
            <FileText size={18} />
            <span>Ochiq savollarni qog'ozda to'liq yeching, asosiy qadamlarni ilovaga yozing. Oxirida mezon bo'yicha o'zingiz baholaysiz</span>
          </li>
          <li>
            <PhoneOff size={18} />
            <span>Taymer to'xtamaydi. Sahifani yopsangiz ham imtihon saqlanib qoladi</span>
          </li>
        </ul>
        <button className="btn primary large" onClick={startNew}>
          <Play size={18} /> Boshlash
        </button>
      </section>

      {lastMocks.length > 0 && (
        <section className="card">
          <SectionTitle icon={ChartColumn}>Oldingi natijalar</SectionTitle>
          <div className="history">
            {lastMocks.map((m) => (
              <div className="history-item" key={m.at}>
                <strong>{m.score}</strong>
                <span className="muted small">{new Date(m.at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
