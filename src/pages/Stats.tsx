import { Activity, CalendarDays, ChartColumn, Clock, Flame, Gauge, Layers, ListChecks, Play, Target, Timer, Trophy } from 'lucide-react';
import { Columns, HBars, LineChart } from '../components/Charts';
import { PageHeader, SectionTitle, StatTile } from '../components/ui';
import { TOPIC_MAP } from '../data/topics';
import { activityLastDays, STATUS_LABEL } from '../lib/analytics';
import { go } from '../lib/router';
import { useStore } from '../lib/store';

export function Stats() {
  const { state, derived } = useStore();
  const at = state.attempts;
  const pred = derived.predicted;

  if (at.length === 0) {
    return (
      <div className="page narrow">
        <PageHeader icon={ChartColumn} title="Statistika" />
        <section className="card center-card">
          <span className="result-icon accent">
            <ChartColumn size={28} />
          </span>
          <p className="muted">Hali ma'lumot yo'q. Diagnostika yoki mashqdan boshlang.</p>
          <button className="btn primary" onClick={() => go('diagnostic')}>
            <Play size={16} /> Diagnostikani boshlash
          </button>
        </section>
      </div>
    );
  }

  const avg = Math.round((at.reduce((a, x) => a + x.score, 0) / at.length) * 100);
  const timed = at.filter((a) => a.timeSec > 0 && a.mode !== 'mock');
  const avgTime = timed.length ? Math.round(timed.reduce((a, x) => a + x.timeSec, 0) / timed.length) : 0;
  const studyMin = Math.round(at.reduce((a, x) => a + x.timeSec, 0) / 60 + state.mocks.reduce((a, m) => a + m.durationSec, 0) / 60);
  const stats = [...derived.stats].sort((a, b) => (b.mastery ?? -1) - (a.mastery ?? -1));
  const byDiff = ([1, 2, 3] as const).map((d) => {
    const l = at.filter((a) => a.difficulty === d);
    return { label: d === 1 ? 'Oson' : d === 2 ? "O'rta" : 'Qiyin', value: l.length ? Math.round((l.reduce((s, x) => s + x.score, 0) / l.length) * 100) : null, note: `${l.length} ta` };
  });
  const byMode = (['diagnostic', 'practice', 'review', 'mock'] as const).map((m) => ({ m, n: at.filter((a) => a.mode === m).length }));
  const modeName = { diagnostic: 'Diagnostika', practice: 'Mashq', review: 'Takrorlash', mock: 'Sinov imtihoni' };

  return (
    <div className="page">
      <PageHeader icon={ChartColumn} title="Statistika" subtitle="Rivojlanishingizni kuzating" />

      <div className="kpis">
        <StatTile icon={ListChecks} label="Yechilgan savollar" value={at.length} />
        <StatTile icon={Target} label="O'rtacha aniqlik" value={`${avg}%`} tone="ok" />
        <StatTile icon={Trophy} label="Taxminiy ball" value={pred ?? '—'} tone="info" />
        <StatTile icon={Flame} label="Ketma-ket kunlar" value={derived.streak} tone="warn" />
        <StatTile icon={Clock} label="O'rtacha vaqt / savol" value={`${avgTime}s`} />
        <StatTile icon={Timer} label="Jami mashg'ulot" value={`${studyMin} daq`} />
      </div>

      <section className="card">
        <SectionTitle icon={Gauge}>Mavzular bo'yicha o'zlashtirish</SectionTitle>
        <p className="muted small">So'nggi 12 ta urinish asosida. Qiyin va yangi savollar ko'proq hisobga olinadi.</p>
        <HBars
          rows={stats.map((s) => ({
            label: TOPIC_MAP[s.id].name,
            value: s.mastery,
            note: `${STATUS_LABEL[s.status]} · ${s.correct}/${s.attempts}`,
          }))}
        />
      </section>

      <div className="grid-2">
        <section className="card">
          <SectionTitle icon={Timer}>Sinov imtihonlari</SectionTitle>
          {state.mocks.length ? (
            <LineChart
              data={state.mocks.map((m, i) => ({
                label: `#${i + 1} · ${new Date(m.at).getDate()}.${String(new Date(m.at).getMonth() + 1).padStart(2, '0')}`,
                value: Math.round((m.score / m.max) * 100),
              }))}
            />
          ) : (
            <div className="empty">
              <p className="muted">Hali sinov imtihoni topshirilmagan.</p>
              <button className="btn" onClick={() => go('mock')}>
                <Play size={16} /> Sinov imtihonini boshlash
              </button>
            </div>
          )}
        </section>
        <section className="card">
          <SectionTitle icon={Layers}>Qiyinlik bo'yicha aniqlik</SectionTitle>
          <HBars rows={byDiff} />
          <SectionTitle icon={Activity}>Rejimlar</SectionTitle>
          <table className="simple">
            <tbody>
              {byMode.map((x) => (
                <tr key={x.m}>
                  <td>{modeName[x.m]}</td>
                  <td className="num">{x.n} savol</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <section className="card">
        <SectionTitle icon={CalendarDays}>Faollik (so'nggi 28 kun)</SectionTitle>
        <Columns data={activityLastDays(state).map((d) => ({ label: d.label, value: d.count }))} unit="savol" />
      </section>
    </div>
  );
}
