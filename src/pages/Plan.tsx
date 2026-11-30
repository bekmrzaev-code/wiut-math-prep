import { BookOpen, CalendarDays, Flag, GraduationCap, Info, ListOrdered, Map as MapIcon, PencilLine, Repeat, TriangleAlert } from 'lucide-react';
import { useMemo } from 'react';
import { DateField } from '../components/Fields';
import { PageHeader, SectionTitle, StatusBadge, TopicIcon } from '../components/ui';
import { TOPIC_MAP } from '../data/topics';
import { buildRoadmap, byPriority, daysUntil, type RoadmapWeek } from '../lib/analytics';
import { go } from '../lib/router';
import { useStore } from '../lib/store';

const KIND = {
  learn: { label: "O'rganish", icon: GraduationCap, note: "Har mavzu: dars → 10–15 ta mashq → xatolarni takrorlash" },
  consolidate: { label: 'Mustahkamlash', icon: Repeat, note: 'Takrorlash, aralash mashqlar va haftasiga bitta sinov imtihoni' },
  mock: { label: 'Yakuniy hafta', icon: Flag, note: "2–3 ta to'liq sinov imtihoni, xatolar va formulalarni takrorlash" },
} as const;

function WeekTopics({ w }: { w: RoadmapWeek }) {
  return (
    <ul>
      {w.topics.map((r) => (
        <li key={r.id}>
          <button className="linkish" onClick={() => go(`learn/${r.id}`)}>
            <TopicIcon id={r.id} size="sm" /> {TOPIC_MAP[r.id].name}
          </button>
        </li>
      ))}
    </ul>
  );
}

export function Plan() {
  const { state, derived, setExamDate } = useStore();
  const days = daysUntil(state.examDate);
  const ordered = useMemo(() => byPriority(derived.stats), [derived.stats]);
  const { weeks, skipped } = useMemo(() => buildRoadmap(derived.stats, days), [derived.stats, days]);

  // Collapse long runs of consolidation weeks into a single phase card.
  const learn = weeks.filter((w) => w.kind === 'learn');
  const consolidate = weeks.filter((w) => w.kind === 'consolidate');
  const final = weeks.find((w) => w.kind === 'mock');
  const consolidateTopics = [...new Map(consolidate.flatMap((w) => w.topics).map((t) => [t.id, t])).values()];

  return (
    <div className="page">
      <PageHeader icon={MapIcon} title="Shaxsiy o'quv reja" subtitle="Zaif va imtihonda ko'p uchraydigan mavzular birinchi o'rinda" />
      {!state.diagnosticDoneAt && (
        <div className="notice">
          <Info size={18} />
          <span>
            Reja aniq bo'lishi uchun avval{' '}
            <button className="linkish" onClick={() => go('diagnostic')}>
              diagnostik testni
            </button>{' '}
            topshiring. Hozircha mavzular faqat imtihondagi og'irligi bo'yicha tartiblangan.
          </span>
        </div>
      )}

      <section className="card">
        <div className="row-between wrap">
          <div>
            <SectionTitle icon={CalendarDays} tone="info">
              Imtihon sanasi
            </SectionTitle>
            {days !== null && days > 0 ? (
              <p className="muted small">
                <strong className="text">{days}</strong> kun qoldi ({weeks.length} hafta). Har kuni 45–60 daqiqa shug'ullanish tavsiya etiladi.
              </p>
            ) : (
              <p className="muted small">Sana kiritsangiz, reja haftalarga bo'linadi. Hozir 6 haftalik namunaviy reja ko'rsatilgan.</p>
            )}
          </div>
          <DateField value={state.examDate} onChange={setExamDate} label="Imtihon sanasi" />
        </div>
      </section>

      <section className="card">
        <SectionTitle icon={MapIcon}>Haftalik yo'l xaritasi</SectionTitle>
        <div className="timeline">
          {learn.map((w) => (
            <div className="tl-item learn" key={w.n}>
              <span className="tl-dot" aria-hidden>
                <GraduationCap size={15} />
              </span>
              <div className="tl-body">
                <div className="tl-head">
                  <strong>{w.n}-hafta</strong>
                  <span className="tl-kind">{KIND.learn.label}</span>
                </div>
                <WeekTopics w={w} />
              </div>
            </div>
          ))}
          {consolidate.length > 0 && (
            <div className="tl-item consolidate">
              <span className="tl-dot" aria-hidden>
                <Repeat size={15} />
              </span>
              <div className="tl-body">
                <div className="tl-head">
                  <strong>
                    {consolidate.length === 1 ? `${consolidate[0].n}-hafta` : `${consolidate[0].n}–${consolidate[consolidate.length - 1].n}-haftalar`}
                  </strong>
                  <span className="tl-kind">{KIND.consolidate.label}</span>
                </div>
                <p className="muted small">{KIND.consolidate.note}. Navbat bilan har hafta 3 ta mavzu:</p>
                <div className="chip-row">
                  {consolidateTopics.map((t) => (
                    <button key={t.id} className="topic-chip" onClick={() => go(`learn/${t.id}`)}>
                      <TopicIcon id={t.id} size="sm" /> {TOPIC_MAP[t.id].name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
          {final && (
            <div className="tl-item mock">
              <span className="tl-dot" aria-hidden>
                <Flag size={15} />
              </span>
              <div className="tl-body">
                <div className="tl-head">
                  <strong>{final.n}-hafta</strong>
                  <span className="tl-kind">{KIND.mock.label}</span>
                </div>
                <p className="muted small">{KIND.mock.note}</p>
                <button className="btn small primary" onClick={() => go('mock')}>
                  Sinov imtihoni
                </button>
              </div>
            </div>
          )}
        </div>
        {skipped.length > 0 && (
          <div className="notice compact">
            <TriangleAlert size={17} />
            <span>
              Vaqt kam: {skipped.length} ta mavzu ({skipped.map((s) => TOPIC_MAP[s.id].name).join(', ')}) rejaga sig'madi. Ularni imtihonda kam uchraydigan
              mavzular sifatida oxirida ko'rib chiqing.
            </span>
          </div>
        )}
      </section>

      <section className="card">
        <SectionTitle icon={ListOrdered}>Barcha mavzular (ustuvorlik bo'yicha)</SectionTitle>
        <p className="muted small">Ustuvorlik = imtihondagi og'irlik × hali o'zlashtirilmagan qism</p>
        <div className="topic-table">
          {ordered.map((r, i) => {
            const t = TOPIC_MAP[r.id];
            return (
              <div className="topic-row" key={r.id}>
                <span className="rank">{i + 1}</span>
                <TopicIcon id={r.id} />
                <div className="topic-row-body">
                  <strong>{t.name}</strong>
                  <span className="muted small">
                    Namunalarda {t.sampleCount} ta savol · {r.attempts} urinish
                  </span>
                </div>
                <StatusBadge status={r.status} mastery={r.mastery} />
                <div className="row-actions">
                  <button className="btn small" onClick={() => go(`learn/${r.id}`)}>
                    <BookOpen size={15} /> Dars
                  </button>
                  <button className="btn small primary" onClick={() => go(`practice?topic=${r.id}&auto=1`)}>
                    <PencilLine size={15} /> Mashq
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
