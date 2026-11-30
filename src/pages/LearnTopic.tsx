import { ArrowLeft, ArrowRight, Check, Lightbulb, PencilLine, Pin, SquarePen, Target, TriangleAlert } from 'lucide-react';
import { Rich, Tex } from '../components/Rich';
import { PageHeader, SectionTitle, StatusBadge, TopicIcon } from '../components/ui';
import { LESSONS } from '../data/lessons';
import { TOPICS, TOPIC_MAP } from '../data/topics';
import { go } from '../lib/router';
import { useStore } from '../lib/store';
import type { TopicId } from '../types';

export function LearnTopic({ id }: { id: TopicId }) {
  const { state, derived, markStudied } = useStore();
  const t = TOPIC_MAP[id];
  const L = LESSONS[id];
  if (!t || !L) {
    return (
      <div className="page narrow">
        <PageHeader title="Mavzu topilmadi" />
        <button className="btn" onClick={() => go('learn')}>
          <ArrowLeft size={16} /> Mavzular
        </button>
      </div>
    );
  }
  const s = derived.statMap[id];
  const idx = TOPICS.findIndex((x) => x.id === id);
  const prevT = TOPICS[idx - 1];
  const nextT = TOPICS[idx + 1];

  return (
    <div className="page narrow lesson">
      <button className="btn ghost small back" onClick={() => go('learn')}>
        <ArrowLeft size={16} /> Mavzular
      </button>
      <header className="page-header">
        <TopicIcon id={id} size="lg" />
        <div className="page-header-text">
          <h1>{t.name}</h1>
          <p className="muted">{t.en}</p>
        </div>
      </header>

      <div className="meta-row">
        <span className="meta-pill">
          Imtihondagi og'irligi
          <span className="weight-dots" aria-label={`${t.weight} / 3`}>
            {[1, 2, 3].map((i) => (
              <span key={i} className={i <= t.weight ? 'on' : ''} />
            ))}
          </span>
        </span>
        <span className="meta-pill">Namunalarda {t.sampleCount} ta savol</span>
        <StatusBadge status={s.status} mastery={s.mastery} />
        {state.studied[id] && (
          <span className="meta-pill ok">
            <Check size={14} /> O'qilgan
          </span>
        )}
      </div>

      <Rich text={L.intro} className="lead" />

      {L.sections.map((sec, i) => (
        <section className="card" key={sec.title}>
          <SectionTitle icon={SquarePen}>
            <span className="section-step">{i + 1}</span>
            <Rich text={sec.title} inline />
          </SectionTitle>
          <Rich text={sec.body} />
        </section>
      ))}

      <section className="card formulas">
        <SectionTitle icon={Pin} tone="info">
          Formulalar
        </SectionTitle>
        <div className="formula-grid">
          {L.formulas.map((f) => (
            <div className="formula" key={f}>
              <Tex src={f} display />
            </div>
          ))}
        </div>
      </section>

      <section className="card example">
        <SectionTitle icon={PencilLine}>Namunaviy yechim</SectionTitle>
        <Rich text={L.example.q} className="q-text" />
        <details>
          <summary>
            <Lightbulb size={16} /> Yechimni ko'rsatish
          </summary>
          <Rich text={L.example.steps} />
        </details>
      </section>

      <section className="card warn">
        <SectionTitle icon={TriangleAlert} tone="warn">
          Ko'p uchraydigan xatolar
        </SectionTitle>
        <ul>
          {L.mistakes.map((m) => (
            <li key={m}>
              <Rich text={m} inline />
            </li>
          ))}
        </ul>
      </section>

      <section className="card tip">
        <SectionTitle icon={Target} tone="ok">
          Imtihon maslahati
        </SectionTitle>
        <Rich text={L.examTip} />
      </section>

      <section className="card cta-card">
        <div>
          <strong>Mavzuni mustahkamlang</strong>
          <p className="muted small">Shu mavzu bo'yicha 10 ta savol, javob darhol tekshiriladi</p>
        </div>
        <div className="row-actions">
          {!state.studied[id] && (
            <button className="btn" onClick={() => markStudied(id)}>
              <Check size={16} /> O'qidim
            </button>
          )}
          <button
            className="btn primary"
            onClick={() => {
              markStudied(id);
              go(`practice?topic=${id}&auto=1`);
            }}
          >
            Mashq qilish <ArrowRight size={17} />
          </button>
        </div>
      </section>

      <nav className="pager" aria-label="Mavzular bo'ylab">
        {prevT ? (
          <button className="pager-btn" onClick={() => go(`learn/${prevT.id}`)}>
            <span className="muted small">
              <ArrowLeft size={14} /> Oldingi
            </span>
            <strong>{prevT.name}</strong>
          </button>
        ) : (
          <span />
        )}
        {nextT && (
          <button className="pager-btn next" onClick={() => go(`learn/${nextT.id}`)}>
            <span className="muted small">
              Keyingi <ArrowRight size={14} />
            </span>
            <strong>{nextT.name}</strong>
          </button>
        )}
      </nav>
    </div>
  );
}
