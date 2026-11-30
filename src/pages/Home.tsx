import { ArrowRight, BookOpen, CalendarDays, Check, Crosshair, Flame, GraduationCap, ListChecks, PencilLine, RotateCcw, Target, Timer, type LucideIcon } from 'lucide-react';
import { Ring } from '../components/Charts';
import { DateField } from '../components/Fields';
import { SectionTitle, StatTile, StatusBadge, TopicIcon } from '../components/ui';
import { TOPIC_MAP } from '../data/topics';
import { byPriority, daysUntil } from '../lib/analytics';
import { go } from '../lib/router';
import { useStore } from '../lib/store';

export function Home() {
  const { state, derived, setExamDate } = useStore();
  const days = daysUntil(state.examDate);
  const pred = derived.predicted;
  const recs = byPriority(derived.stats, 3);
  const mistakes = derived.mistakes.length;
  const today = new Date().toDateString();
  const todayCount = state.attempts.filter((a) => new Date(a.at).toDateString() === today).length;
  const lastMock = state.mocks[state.mocks.length - 1];
  const daysSinceMock = lastMock ? (Date.now() - lastMock.at) / 86400000 : Infinity;
  const top = recs[0];

  const tasks: { done: boolean; title: string; sub: string; to: string; icon: LucideIcon }[] = [];
  if (!state.diagnosticDoneAt) {
    tasks.push({ done: false, icon: Crosshair, title: 'Diagnostik testni topshiring', sub: '22 savol, ~35 daqiqa. Zaif mavzularni aniqlaymiz', to: 'diagnostic' });
  } else {
    tasks.push({
      done: !!state.studied[top.id] && Date.now() - (state.studied[top.id] ?? 0) < 86400000,
      icon: BookOpen,
      title: `Darsni o'qing: ${TOPIC_MAP[top.id].name}`,
      sub: 'Eng yuqori ustuvorlikdagi mavzu',
      to: `learn/${top.id}`,
    });
    tasks.push({ done: todayCount >= 10, icon: PencilLine, title: '10 ta aqlli mashq', sub: `Bugun yechildi: ${todayCount}`, to: 'practice?auto=smart' });
    if (mistakes > 0) tasks.push({ done: false, icon: RotateCcw, title: `Xatolar ustida ishlash (${mistakes})`, sub: 'Avval xato qilgan savollaringiz', to: 'practice?auto=review' });
    tasks.push({
      done: daysSinceMock < 7,
      icon: Timer,
      title: 'Haftalik sinov imtihoni',
      sub: lastMock ? `Oxirgi natija: ${lastMock.score}/${lastMock.max}` : '90 daqiqa, 28 savol, 2025-yil formati',
      to: 'mock',
    });
  }
  const doneCount = tasks.filter((t) => t.done).length;
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Xayrli tong' : hour < 18 ? 'Xayrli kun' : 'Xayrli kech';

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-text">
          <span className="hero-kicker">
            <GraduationCap size={16} /> WIUT · Software Engineering
          </span>
          <h1>{greet}!</h1>
          <p>Matematika kirish imtihoniga tayyorgarlik. Har kuni oz-ozdan, lekin muntazam.</p>
          <div className="hero-cta">
            {!state.diagnosticDoneAt ? (
              <button className="btn on-hero" onClick={() => go('diagnostic')}>
                <Crosshair size={17} /> Diagnostikani boshlash
              </button>
            ) : (
              <button className="btn on-hero" onClick={() => go('practice?auto=smart')}>
                <PencilLine size={17} /> Mashqni davom ettirish
              </button>
            )}
          </div>
        </div>
        <div className="hero-ring">
          {pred !== null ? (
            <>
              <Ring value={pred} size={132} label="/ 100" />
              <span className="hero-ring-label">Taxminiy ball</span>
            </>
          ) : (
            <div className="hero-ring-empty">
              <Target size={34} strokeWidth={1.6} />
              <span>Natija diagnostikadan keyin chiqadi</span>
            </div>
          )}
        </div>
      </section>

      <div className="kpis">
        <StatTile icon={CalendarDays} label="Imtihongacha" tone="info">
          {days !== null && <span className="stat-value">{days > 0 ? `${days} kun` : days === 0 ? 'Bugun!' : "O'tdi"}</span>}
          <DateField compact value={state.examDate} onChange={setExamDate} placeholder="Sana kiriting" label="Imtihon sanasi" />
        </StatTile>
        <StatTile icon={Flame} label="Ketma-ket kunlar" value={derived.streak} tone="warn" />
        <StatTile icon={ListChecks} label="Bugun yechildi" value={todayCount} tone="ok" />
        <StatTile icon={RotateCcw} label="Takrorlash kerak" value={mistakes} tone="bad" />
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="row-between">
            <SectionTitle icon={ListChecks}>Bugungi reja</SectionTitle>
            <span className="muted small">
              {doneCount}/{tasks.length} bajarildi
            </span>
          </div>
          <ul className="tasks">
            {tasks.map((t) => (
              <li key={t.title} className={t.done ? 'done' : ''}>
                <button className="task" onClick={() => go(t.to)}>
                  <span className="task-icon">{t.done ? <Check size={18} strokeWidth={3} /> : <t.icon size={18} />}</span>
                  <span className="task-body">
                    <strong>{t.title}</strong>
                    <span className="muted small block">{t.sub}</span>
                  </span>
                  <ArrowRight size={18} className="task-arrow" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <div className="row-between">
            <SectionTitle icon={Target} tone="warn">
              Diqqat markazida
            </SectionTitle>
            <button className="btn ghost small" onClick={() => go('plan')}>
              Reja <ArrowRight size={15} />
            </button>
          </div>
          {state.diagnosticDoneAt ? (
            <div className="rec-list">
              {recs.map((r) => (
                <button className="rec" key={r.id} onClick={() => go(`learn/${r.id}`)}>
                  <TopicIcon id={r.id} />
                  <span className="rec-body">
                    <strong>{TOPIC_MAP[r.id].name}</strong>
                    <StatusBadge status={r.status} mastery={r.mastery} />
                  </span>
                  <ArrowRight size={17} className="muted" />
                </button>
              ))}
            </div>
          ) : (
            <p className="muted">Diagnostikadan keyin bu yerda birinchi navbatda o'rganish kerak bo'lgan mavzular chiqadi.</p>
          )}
        </section>
      </div>
    </div>
  );
}
