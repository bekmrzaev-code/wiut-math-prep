import { Brain, ChartColumn, ClipboardList, Download, Hourglass, Map as MapIcon, Pin, Settings, Trash2, Upload } from 'lucide-react';
import { useRef } from 'react';
import { useUI } from '../components/Feedback';
import { DateField } from '../components/Fields';
import { PageHeader, SectionTitle, TopicIcon } from '../components/ui';
import { Tex } from '../components/Rich';
import { TOPICS } from '../data/topics';
import { go } from '../lib/router';
import { useStore } from '../lib/store';
import type { AppState } from '../types';

const r = String.raw;

const CHEAT: [string, string][] = [
  ['Kvadrat tenglama', r`x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}`],
  ["To'liq kvadrat", r`x^2+bx+c=(x+\tfrac b2)^2-\tfrac{b^2}4+c`],
  ['Kvadratlar ayirmasi', r`a^2-b^2=(a-b)(a+b)`],
  ['Masofa', r`d=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}`],
  ['Slope', r`m=\frac{y_2-y_1}{x_2-x_1}`],
  ['Perpendikulyar', r`m_1m_2=-1`],
  ['Logarifm', r`\log_a(xy)=\log_ax+\log_ay`],
  ['AP', r`a_n=a_1+(n-1)d,\ S_n=\tfrac n2(2a_1+(n-1)d)`],
  ['GP cheksiz yig\'indi', r`S_\infty=\frac{a_1}{1-r},\ |r|<1`],
  ['Pifagor', r`a^2+b^2=c^2`],
  ['Gipotenuzaga balandlik', r`h=\frac{ab}{c}`],
  ["Ko'pburchak burchaklari", r`(n-2)\cdot180^\circ`],
  ["Muntazam n-burchak yuzasi", r`S=\tfrac n2R^2\sin\tfrac{360^\circ}{n}`],
  ['Uchburchak yuzasi', r`S=\tfrac12ab\sin C`],
  ['Kosinuslar teoremasi', r`c^2=a^2+b^2-2ab\cos C`],
  ['Trig ayniyat', r`\sin^2x+\cos^2x=1`],
  ['Hosila', r`(x^n)'=nx^{n-1}`],
  ['Sektor', r`S=\frac{\theta}{360^\circ}\pi r^2`],
];

export function Guide() {
  const { state, replace, reset, setExamDate } = useStore();
  const { toast, confirm } = useUI();
  const fileRef = useRef<HTMLInputElement>(null);

  const exportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `wiut-math-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Natijalar fayl sifatida saqlandi', 'ok');
  };

  const importData = async (f: File) => {
    try {
      const data = JSON.parse(await f.text()) as AppState;
      if (!Array.isArray(data.attempts)) throw new Error('bad');
      replace(data);
      toast(`Natijalar yuklandi: ${data.attempts.length} ta urinish`, 'ok');
    } catch {
      toast("Fayl noto'g'ri formatda", 'bad');
    }
  };

  return (
    <div className="page narrow">
      <PageHeader icon={MapIcon} title="Qo'llanma" subtitle="Imtihon formati, strategiya, formulalar va sozlamalar" />

      <section className="card">
        <SectionTitle icon={ClipboardList}>Imtihon formati</SectionTitle>
        <div className="table-wrap">
          <table className="simple">
            <thead>
              <tr>
                <th></th>
                <th>2024 namuna</th>
                <th>2025 namuna</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Vaqt</td>
                <td>70 daqiqa</td>
                <td>
                  <strong>90 daqiqa</strong>
                </td>
              </tr>
              <tr>
                <td>Savollar</td>
                <td>20</td>
                <td>28</td>
              </tr>
              <tr>
                <td>2 ballik testlar</td>
                <td>9 ta</td>
                <td>10 ta</td>
              </tr>
              <tr>
                <td>4 ballik testlar</td>
                <td>8 ta</td>
                <td>15 ta</td>
              </tr>
              <tr>
                <td>Ochiq savollar</td>
                <td>2 × 6 + 1 × 8</td>
                <td>2 × 6 + 1 × 8</td>
              </tr>
              <tr>
                <td>Jami ball</td>
                <td>70</td>
                <td>100</td>
              </tr>
            </tbody>
          </table>
        </div>
        <ul>
          <li>
            <strong>Kalkulyator ishlatish mumkin emas.</strong> Og'zaki hisoblash, kasrlar va ildizlar bilan ishlashni mashq qiling.
          </li>
          <li>
            Ochiq savollarda <strong>yechim yozilmagan javob 0 ball oladi.</strong> Har bir qadamni yozing.
          </li>
          <li>Har bir testda 4 ta variant bor. Noto'g'ri javob uchun ball ayrilmaydi, shuning uchun hech bir savolni bo'sh qoldirmang.</li>
          <li>Dastlabki 30 va oxirgi 15 daqiqada xonadan chiqish mumkin emas. Telefon taqiqlangan.</li>
        </ul>
        <p className="muted small">Bu ma'lumotlar 2024 va 2025-yilgi namunaviy imtihonlardan olingan. Haqiqiy imtihon formati o'zgarishi mumkin, uni wiut.uz saytidan tekshiring.</p>
      </section>

      <section className="card">
        <SectionTitle icon={ChartColumn}>Mavzular qanchalik tez-tez uchraydi</SectionTitle>
        <p className="muted small">2024 va 2025 namunalaridagi 48 ta savol tahlili asosida</p>
        <div className="freq">
          {[...TOPICS]
            .sort((a, b) => b.sampleCount - a.sampleCount)
            .map((t) => (
              <button key={t.id} className="freq-row" onClick={() => go(`learn/${t.id}`)}>
                <span className="freq-name">
                  <TopicIcon id={t.id} size="sm" /> {t.name}
                </span>
                <span className="freq-bar">
                  <span style={{ width: `${(t.sampleCount / 7) * 100}%` }} />
                </span>
                <span className="num">{t.sampleCount}</span>
              </button>
            ))}
        </div>
      </section>

      <section className="card">
        <SectionTitle icon={Hourglass} tone="warn">Vaqt strategiyasi (90 daqiqa)</SectionTitle>
        <div className="time-plan" role="img" aria-label="A 15, B 40, C 25, tekshirish 8 daqiqa">
          <span className="tp-seg tp-A" style={{ flex: 17 }}>
            <strong>A qism</strong>
            <span>15 daq</span>
          </span>
          <span className="tp-seg tp-B" style={{ flex: 40 }}>
            <strong>B qism</strong>
            <span>40 daq</span>
          </span>
          <span className="tp-seg tp-C" style={{ flex: 25 }}>
            <strong>C qism</strong>
            <span>25 daq</span>
          </span>
          <span className="tp-seg tp-check" style={{ flex: 8 }}>
            <strong>Tekshirish</strong>
            <span>8 daq</span>
          </span>
        </div>
        <ol className="steps">
          <li>
            <strong>Birinchi o'qish (2 daq):</strong> butun varaqni ko'zdan kechiring, ochiq savollarni belgilang.
          </li>
          <li>
            <strong>A qism, 2 ballik testlar (~15 daq):</strong> har biriga ~1.5 daqiqa. Qiyin bo'lsa, belgilab o'tib keting.
          </li>
          <li>
            <strong>B qism, 4 ballik testlar (~40 daq):</strong> har biriga ~2.5 daqiqa. Variantlarni qo'yib tekshirish usulidan foydalaning.
          </li>
          <li>
            <strong>C qism, ochiq savollar (~25 daq):</strong> 6 ballikka ~7 daqiqa, 8 ballikka ~10 daqiqa.
          </li>
          <li>
            <strong>Tekshirish (~8 daq):</strong> belgilangan savollarga qayting, bo'sh test qoldirmang.
          </li>
        </ol>
      </section>

      <section className="card">
        <SectionTitle icon={Brain} tone="ok">Test yechish usullari</SectionTitle>
        <ul>
          <li>
            <strong>Variantni qo'yib tekshirish:</strong> tenglamalarda har bir variantni qo'yib ko'ring.
          </li>
          <li>
            <strong>Son qo'yish:</strong> algebraik ifodalarda <Tex src="x=2" /> ni ham ifodaga, ham variantlarga qo'yib solishtiring.
          </li>
          <li>
            <strong>Tuzoqlarni chiqarib tashlang:</strong> 1 dan katta ehtimollik, <Tex src="y" /> qiymatlari bilan yozilgan oraliq, manfiy uzunlik.
          </li>
          <li>
            <strong>Shartlarni tekshiring:</strong> <Tex src="t<0" />, <Tex src="x>3" />, logarifm sohasi, maxraj <Tex src="\ne 0" />, "convergent".
          </li>
          <li>
            <strong>"Not drawn to scale":</strong> rasmdagi o'lchamga ishonmang, faqat berilgan sonlardan foydalaning.
          </li>
        </ul>
      </section>

      <section className="card">
        <SectionTitle icon={Pin} tone="info">Formulalar varaqasi</SectionTitle>
        <div className="cheat">
          {CHEAT.map(([name, f]) => (
            <div className="cheat-row" key={name}>
              <span className="muted small">{name}</span>
              <Tex src={f} />
            </div>
          ))}
        </div>
        <p className="muted small">Maxsus burchaklar jadvali va boshqa formulalar har bir mavzu darsida bor.</p>
      </section>

      <section className="card">
        <SectionTitle icon={MapIcon}>Ilovadan qanday foydalanish</SectionTitle>
        <ol>
          <li>
            <button className="linkish" onClick={() => go('diagnostic')}>
              Diagnostika
            </button>
            : barcha mavzular bo'yicha darajangizni aniqlaydi.
          </li>
          <li>
            <button className="linkish" onClick={() => go('plan')}>
              Reja
            </button>
            : zaif va imtihonda ko'p uchraydigan mavzularni birinchi o'ringa qo'yadi.
          </li>
          <li>
            <button className="linkish" onClick={() => go('learn')}>
              Mavzular
            </button>
            : nazariya, formulalar va namunaviy yechimlar.
          </li>
          <li>
            <button className="linkish" onClick={() => go('practice')}>
              Mashq
            </button>
            : darhol tekshiriladigan savollar. "Aqlli tanlov" sizga eng kerakli savollarni beradi.
          </li>
          <li>
            <button className="linkish" onClick={() => go('mock')}>
              Sinov imtihoni
            </button>
            : haftada bir marta, 90 daqiqalik to'liq imtihon.
          </li>
          <li>
            <button className="linkish" onClick={() => go('stats')}>
              Statistika
            </button>
            : rivojlanishingizni kuzating.
          </li>
        </ol>
      </section>

      <section className="card">
        <SectionTitle icon={Settings}>Sozlamalar</SectionTitle>
        <div className="settings">
          <div className="setting-row">
            <span>Imtihon sanasi</span>
            <DateField value={state.examDate} onChange={setExamDate} label="Imtihon sanasi" />
          </div>
          <div className="row-actions">
            <button className="btn" onClick={exportData}>
              <Download size={16} /> Natijalarni saqlash (JSON)
            </button>
            <button className="btn" onClick={() => fileRef.current?.click()}>
              <Upload size={16} /> Natijalarni yuklash
            </button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importData(e.target.files[0])} />
            <button
              className="btn danger"
              onClick={() => {
                void confirm({
                  title: "Barcha natijalarni o'chirasizmi?",
                  body: "Diagnostika, mashqlar va sinov imtihonlari natijalari butunlay o'chiriladi. Avval JSON sifatida saqlab olishni tavsiya qilamiz.",
                  confirmLabel: "O'chirish",
                  danger: true,
                }).then((ok) => {
                  if (ok) {
                    reset();
                    toast("Natijalar o'chirildi", 'info');
                  }
                });
              }}
            >
              <Trash2 size={16} /> Hammasini tozalash
            </button>
          </div>
          <p className="muted small">Natijalar faqat shu brauzerda saqlanadi. Boshqa qurilmaga o'tkazish uchun JSON eksportdan foydalaning.</p>
        </div>
      </section>
    </div>
  );
}

