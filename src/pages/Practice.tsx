import { ArrowRight, Award, Brain, ChartColumn, Clock, Dumbbell, Layers, ListOrdered, NotebookPen, PencilLine, RotateCcw, Settings2, SlidersHorizontal, ThumbsUp, Zap } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Ring } from '../components/Charts';
import { Select, type SelectOption } from '../components/Fields';
import { QuizRunner, type Answer } from '../components/QuizRunner';
import { PageHeader, SectionTitle, StatusBadge, TOPIC_ICONS } from '../components/ui';
import { QUESTIONS } from '../data/questions';
import { TOPICS, TOPIC_MAP } from '../data/topics';
import { go, type Route } from '../lib/router';
import { practiceSet, reviewSet, type PracticeOptions } from '../lib/select';
import { useStore } from '../lib/store';
import type { Attempt, Difficulty, Question, TopicId } from '../types';
import { ReviewList } from './Review';

const OPTS_KEY = 'wiut-practice-opts';
const DEFAULT_OPTS: PracticeOptions = { topic: 'smart', difficulty: 'mix', count: 10, includeOpen: true };

function loadOpts(): PracticeOptions {
  try {
    return { ...DEFAULT_OPTS, ...JSON.parse(localStorage.getItem(OPTS_KEY) ?? '{}') };
  } catch {
    return DEFAULT_OPTS;
  }
}

const DIFFS: { id: Difficulty | 'mix'; label: string }[] = [
  { id: 'mix', label: 'Aralash' },
  { id: 1, label: 'Oson' },
  { id: 2, label: "O'rta" },
  { id: 3, label: 'Qiyin' },
];

interface Session {
  qs: Question[];
  mode: 'practice' | 'review';
  seed: number;
}

export function Practice({ route }: { route: Route }) {
  const { state, derived, addAttempts } = useStore();
  const pTopic = route.params.get('topic') as TopicId | null;
  const auto = route.params.get('auto');
  const [opts, setOpts] = useState<PracticeOptions>(() => ({ ...loadOpts(), ...(pTopic && TOPIC_MAP[pTopic] ? { topic: pTopic } : {}) }));
  const [session, setSession] = useState<Session | null>(null);
  const [done, setDone] = useState<{ attempts: Attempt[]; answers: Record<string, Answer> } | null>(null);
  const mistakes = derived.mistakes.length;

  useEffect(() => {
    try {
      localStorage.setItem(OPTS_KEY, JSON.stringify(opts));
    } catch {
      /* ignore */
    }
  }, [opts]);

  const start = (o: PracticeOptions, review = false) => {
    const qs = review ? reviewSet(state) : practiceSet(state, o);
    if (qs.length === 0) return;
    setDone(null);
    setSession({ qs, mode: review ? 'review' : 'practice', seed: Math.floor(Math.random() * 1e9) });
    window.scrollTo(0, 0);
  };

  // deep links from Home / Plan / Learn start immediately
  useEffect(() => {
    if (!auto) return;
    if (auto === 'review') return start(opts, true);
    const topic: PracticeOptions['topic'] = auto === 'smart' ? 'smart' : pTopic && TOPIC_MAP[pTopic] ? pTopic : opts.topic;
    const o = { ...opts, topic, ...(auto === 'quick' ? { count: 5, includeOpen: false } : {}) };
    setOpts((x) => ({ ...x, topic }));
    start(o);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, pTopic]);

  const topicOptions: SelectOption<TopicId | 'smart'>[] = useMemo(
    () => [
      { value: 'smart', label: 'Aqlli tanlov', icon: Brain, hint: <span className="muted small">tavsiya</span> },
      ...TOPICS.map((t) => {
        const st = derived.statMap[t.id];
        return { value: t.id, label: t.name, icon: TOPIC_ICONS[t.id], group: 'Mavzular', hint: <StatusBadge status={st.status} mastery={st.mastery} /> };
      }),
    ],
    [derived.statMap],
  );

  const available = useMemo(
    () =>
      QUESTIONS.filter(
        (q) => (opts.topic === 'smart' || q.topic === opts.topic) && (opts.difficulty === 'mix' || q.difficulty === opts.difficulty) && (opts.includeOpen || q.type === 'mcq'),
      ).length,
    [opts],
  );

  const backToSetup = () => {
    setSession(null);
    setDone(null);
    go('practice');
  };

  // ── RUNNING ──
  if (session && !done) {
    return (
      <div className="page narrow">
        <QuizRunner
          key={session.seed}
          questions={session.qs}
          mode={session.mode}
          seed={session.seed}
          feedback
          onQuit={backToSetup}
          onFinish={(attempts, answers) => {
            addAttempts(attempts);
            setDone({ attempts, answers });
            window.scrollTo(0, 0);
          }}
        />
      </div>
    );
  }

  // ── RESULT ──
  if (session && done) {
    const att = done.attempts;
    const correct = att.filter((a) => a.score >= 1).length;
    const pct = Math.round((att.reduce((a, x) => a + x.score, 0) / att.length) * 100);
    const avgTime = Math.round(att.reduce((a, x) => a + x.timeSec, 0) / att.length);
    const tone = pct >= 80 ? 'ok' : pct >= 50 ? 'accent' : 'warn';
    return (
      <div className="page narrow">
        <section className="card result-hero">
          <Ring value={pct} size={140} label="%" />
          <div>
            <span className={`result-badge ${tone}`}>
              {pct >= 80 ? <Award size={16} /> : pct >= 50 ? <ThumbsUp size={16} /> : <Dumbbell size={16} />}
              {pct >= 80 ? 'Ajoyib!' : pct >= 50 ? 'Yaxshi!' : 'Davom eting'}
            </span>
            <h1 className="result-title">
              {correct} / {att.length} to'g'ri
            </h1>
            <p className="muted with-icon">
              <Clock size={15} /> o'rtacha {avgTime} soniya / savol
            </p>
            <div className="row-actions">
              <button className="btn primary" onClick={() => start(opts, session.mode === 'review')}>
                <RotateCcw size={16} /> Yana {session.mode === 'review' ? 'takrorlash' : 'mashq'}
              </button>
              <button className="btn" onClick={backToSetup}>
                <Settings2 size={16} /> Sozlamalar
              </button>
              <button className="btn ghost" onClick={() => go('stats')}>
                <ChartColumn size={16} /> Statistika
              </button>
            </div>
          </div>
        </section>
        <section className="card">
          <SectionTitle icon={NotebookPen}>Savollarni ko'rib chiqish</SectionTitle>
          <ReviewList
            seed={session.seed}
            items={session.qs.map((q) => ({ q, sel: done.answers[q.id]?.sel, work: done.answers[q.id]?.work, checked: done.answers[q.id]?.checked }))}
          />
        </section>
      </div>
    );
  }

  // ── SETUP ──
  const estMin = Math.max(1, Math.round((Math.min(opts.count, available) * (opts.difficulty === 3 ? 3 : 2)) / 1));
  return (
    <div className="page narrow">
      <PageHeader icon={PencilLine} title="Mashq" subtitle="Javob darhol tekshiriladi, har bir savolga batafsil yechim beriladi." />

      <div className="quick-cards">
        <button className="quick-card accent" onClick={() => start({ ...opts, topic: 'smart', count: 10 })}>
          <span className="quick-icon">
            <Brain size={20} />
          </span>
          <strong>Aqlli mashq</strong>
          <span className="muted small">10 savol, zaif mavzulardan</span>
        </button>
        <button className="quick-card warn" disabled={mistakes === 0} onClick={() => start(opts, true)}>
          <span className="quick-icon">
            <RotateCcw size={20} />
          </span>
          <strong>Xatolarni takrorlash</strong>
          <span className="muted small">{mistakes ? `${mistakes} ta savol kutmoqda` : "Hozircha xato yo'q"}</span>
        </button>
        <button className="quick-card ok" onClick={() => start({ ...opts, topic: 'smart', count: 5, includeOpen: false, difficulty: 'mix' })}>
          <span className="quick-icon">
            <Zap size={20} />
          </span>
          <strong>Tezkor 5 ta</strong>
          <span className="muted small">~10 daqiqa, faqat testlar</span>
        </button>
      </div>

      <section className="card">
        <SectionTitle icon={SlidersHorizontal}>O'zingiz sozlang</SectionTitle>

        <div className="form-grid">
          <div className="form-row">
            <span className="field-label">
              <Layers size={15} /> Mavzu
            </span>
            <Select label="Mavzuni tanlang" searchable value={opts.topic} onChange={(v) => setOpts({ ...opts, topic: v })} options={topicOptions} />
            {opts.topic === 'smart' && <p className="field-help">Zaif va imtihonda ko'p uchraydigan mavzulardan, hali ko'rilmagan va xato qilingan savollarga ustunlik bilan.</p>}
          </div>

          <div className="form-row">
            <span className="field-label">
              <ChartColumn size={15} /> Qiyinlik
            </span>
            <div className="seg full" role="radiogroup" aria-label="Qiyinlik">
              {DIFFS.map((d) => (
                <button key={d.id} role="radio" aria-checked={opts.difficulty === d.id} className={opts.difficulty === d.id ? 'on' : ''} onClick={() => setOpts({ ...opts, difficulty: d.id })}>
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-row">
            <span className="field-label">
              <ListOrdered size={15} /> Savollar soni
            </span>
            <div className="seg full" role="radiogroup" aria-label="Savollar soni">
              {[5, 10, 15, 20].map((n) => (
                <button key={n} role="radio" aria-checked={opts.count === n} className={opts.count === n ? 'on' : ''} onClick={() => setOpts({ ...opts, count: n })}>
                  {n}
                </button>
              ))}
            </div>
          </div>

          <label className="check">
            <input type="checkbox" checked={opts.includeOpen} onChange={(e) => setOpts({ ...opts, includeOpen: e.target.checked })} />
            <span>
              Ochiq savollarni ham qo'shish
              <span className="muted small block">6–8 ballik, yechimni o'zingiz baholaysiz</span>
            </span>
          </label>
        </div>

        <div className="setup-foot">
          <span className="muted small">
            <strong className="text">{Math.min(opts.count, available)}</strong> ta savol · ~{estMin} daqiqa · bazada {available} ta mos savol
          </span>
          <button className="btn primary large" disabled={available === 0} onClick={() => start(opts)}>
            Boshlash <ArrowRight size={18} />
          </button>
        </div>
      </section>
    </div>
  );
}
