import { ArrowRight, Clock, Crosshair, HelpCircle, ListChecks, NotebookPen, Play, Route as RouteIcon, Target } from 'lucide-react';
import { useState } from 'react';
import { PageHeader, SectionTitle, StatusBadge } from '../components/ui';
import { HBars } from '../components/Charts';
import { QuizRunner } from '../components/QuizRunner';
import { TOPICS, TOPIC_MAP } from '../data/topics';
import { byPriority } from '../lib/analytics';
import { go } from '../lib/router';
import { diagnosticSet } from '../lib/select';
import { useStore } from '../lib/store';
import type { Attempt, Question, TopicId } from '../types';
import { ReviewList } from './Review';

export function Diagnostic() {
  const { state, derived, addAttempts, setDiagnosticDone } = useStore();
  const [phase, setPhase] = useState<'intro' | 'run' | 'result'>('intro');
  const [qs, setQs] = useState<Question[]>([]);
  const [seed, setSeed] = useState(1);
  const [result, setResult] = useState<Attempt[]>([]);
  const [answers, setAnswers] = useState<Record<string, { sel?: number }>>({});

  if (phase === 'run') {
    return (
      <div className="page narrow">
        <QuizRunner
          questions={qs}
          mode="diagnostic"
          feedback={false}
          seed={seed}
          onQuit={() => setPhase('intro')}
          onFinish={(att, ans) => {
            addAttempts(att);
            setDiagnosticDone();
            setResult(att);
            setAnswers(ans);
            setPhase('result');
          }}
        />
      </div>
    );
  }

  if (phase === 'result') {
    const byTopic = new Map<TopicId, { got: number; n: number }>();
    for (const a of result) {
      const t = byTopic.get(a.topic) ?? { got: 0, n: 0 };
      t.got += a.score;
      t.n += 1;
      byTopic.set(a.topic, t);
    }
    const correct = result.filter((a) => a.score >= 1).length;
    const recs = byPriority(derived.stats, 5);
    return (
      <div className="page">
        <PageHeader icon={Crosshair} title="Diagnostika natijasi" />
        <div className="grid-2">
          <section className="card center-card">
            <div className="big-number">
              {correct}/{result.length}
            </div>
            <p className="muted">to'g'ri javob ({Math.round((correct / result.length) * 100)}%)</p>
          </section>
          <section className="card">
            <SectionTitle icon={Target} tone="warn">
              Birinchi navbatda o'rganing
            </SectionTitle>
            <ol className="plain-ol">
              {recs.map((r) => (
                <li key={r.id}>
                  <button className="linkish" onClick={() => go(`learn/${r.id}`)}>
                    {TOPIC_MAP[r.id].name}
                  </button>{' '}
                  <StatusBadge status={r.status} />
                </li>
              ))}
            </ol>
            <button className="btn primary" onClick={() => go('plan')}>
              <RouteIcon size={16} /> Shaxsiy rejani ko'rish <ArrowRight size={16} />
            </button>
          </section>
        </div>
        <section className="card">
          <SectionTitle icon={ListChecks}>Mavzular bo'yicha</SectionTitle>
          <HBars
            rows={TOPICS.map((t) => {
              const s = byTopic.get(t.id);
              return { label: t.name, value: s ? Math.round((s.got / s.n) * 100) : null, note: s ? `${s.got}/${s.n}` : undefined };
            })}
          />
        </section>
        <section className="card">
          <SectionTitle icon={NotebookPen}>Javoblarni ko'rib chiqish</SectionTitle>
          <ReviewList seed={seed} items={qs.map((q) => ({ q, sel: answers[q.id]?.sel }))} />
        </section>
      </div>
    );
  }

  return (
    <div className="page narrow">
      <PageHeader icon={Crosshair} title="Diagnostik test" subtitle="Barcha mavzular bo'yicha boshlang'ich darajangizni aniqlaymiz" />
      <section className="card">
        <p>
          Bu test 2024 va 2025-yilgi WIUT namunaviy imtihonlaridagi barcha <strong>16 mavzu</strong>ni qamrab oladi. Har mavzudan o'rtacha qiyinlikdagi bitta
          savol bor, eng ko'p uchraydigan mavzulardan esa yana bitta qiyinroq savol qo'shilgan.
        </p>
        <ul className="icon-list">
          <li>
            <Clock size={18} />
            <span>
              <strong>{TOPICS.length + TOPICS.filter((t) => t.weight === 3).length}</strong> ta test savoli, taxminan 30–40 daqiqa
            </span>
          </li>
          <li>
            <NotebookPen size={18} />
            <span>Kalkulyatorsiz, qog'oz va ruchka bilan ishlang (xuddi imtihondagidek)</span>
          </li>
          <li>
            <ListChecks size={18} />
            <span>To'g'ri javoblar test oxirida ko'rsatiladi</span>
          </li>
          <li>
            <HelpCircle size={18} />
            <span>Bilmasangiz "Bilmayman" ni bosing. Taxmin qilmang, aks holda natija noto'g'ri chiqadi</span>
          </li>
        </ul>
        {state.diagnosticDoneAt && (
          <p className="muted small">Siz diagnostikani {new Date(state.diagnosticDoneAt).toLocaleDateString()} sanasida topshirgansiz. Qayta topshirish mumkin.</p>
        )}
        <button
          className="btn primary large"
          onClick={() => {
            setQs(diagnosticSet());
            setSeed(Math.floor(Math.random() * 1e9));
            setPhase('run');
          }}
        >
          <Play size={18} /> Boshlash
        </button>
      </section>
    </div>
  );
}
