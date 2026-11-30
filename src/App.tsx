import { BookOpen, ChartColumn, CircleHelp, Crosshair, House, Moon, PencilLine, Route as RouteIcon, Sigma, Sun, SunMoon, Timer, type LucideIcon } from 'lucide-react';
import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react';
import { go, useRoute } from './lib/router';
import { useStore } from './lib/store';
import { Home } from './pages/Home';
import type { TopicId } from './types';

/* Route-level code splitting: only the home page ships in the first chunk. */
const loaders = {
  diagnostic: () => import('./pages/Diagnostic'),
  plan: () => import('./pages/Plan'),
  learn: () => import('./pages/Learn'),
  learnTopic: () => import('./pages/LearnTopic'),
  practice: () => import('./pages/Practice'),
  mock: () => import('./pages/Mock'),
  stats: () => import('./pages/Stats'),
  guide: () => import('./pages/Guide'),
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const page = <K extends keyof typeof loaders>(k: K, name: string) => lazy(() => loaders[k]().then((m) => ({ default: (m as any)[name] as ComponentType<any> })));
const Diagnostic = page('diagnostic', 'Diagnostic');
const Plan = page('plan', 'Plan');
const LearnList = page('learn', 'LearnList');
const LearnTopic = page('learnTopic', 'LearnTopic');
const Practice = page('practice', 'Practice');
const Mock = page('mock', 'Mock');
const Stats = page('stats', 'Stats');
const Guide = page('guide', 'Guide');

interface NavItem {
  id: string;
  label: string;
  short: string;
  icon: LucideIcon;
  /** shown in the mobile bottom bar */
  primary?: boolean;
  preload?: keyof typeof loaders;
}

const NAV: NavItem[] = [
  { id: 'home', label: 'Bosh sahifa', short: 'Bosh', icon: House, primary: true },
  { id: 'diagnostic', label: 'Diagnostika', short: 'Diagnostika', icon: Crosshair, preload: 'diagnostic' },
  { id: 'plan', label: 'Reja', short: 'Reja', icon: RouteIcon, preload: 'plan' },
  { id: 'learn', label: 'Mavzular', short: 'Mavzular', icon: BookOpen, primary: true, preload: 'learn' },
  { id: 'practice', label: 'Mashq', short: 'Mashq', icon: PencilLine, primary: true, preload: 'practice' },
  { id: 'mock', label: 'Sinov imtihoni', short: 'Imtihon', icon: Timer, primary: true, preload: 'mock' },
  { id: 'stats', label: 'Statistika', short: 'Statistika', icon: ChartColumn, primary: true, preload: 'stats' },
  { id: 'guide', label: "Qo'llanma", short: "Qo'llanma", icon: CircleHelp, preload: 'guide' },
];

type Theme = 'auto' | 'light' | 'dark';
const THEMES: { id: Theme; icon: LucideIcon; label: string }[] = [
  { id: 'auto', icon: SunMoon, label: 'Avtomatik' },
  { id: 'light', icon: Sun, label: 'Yorug' },
  { id: 'dark', icon: Moon, label: "Qorong'i" },
];

function PageSkeleton() {
  return (
    <div className="page" aria-busy="true" aria-label="Yuklanmoqda">
      <div className="sk sk-title" />
      <div className="sk sk-card" />
      <div className="sk sk-card short" />
    </div>
  );
}

export function App() {
  const route = useRoute();
  const { derived } = useStore();
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      return (localStorage.getItem('wiut-theme') as Theme) || 'auto';
    } catch {
      return 'auto';
    }
  });

  useEffect(() => {
    if (theme === 'auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', theme);
    const dark = theme === 'dark' || (theme === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#151826' : '#ffffff');
    try {
      localStorage.setItem('wiut-theme', theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  // Warm up the other pages once the browser is idle, so navigation feels instant.
  useEffect(() => {
    const ric: (cb: () => void) => number = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback ?? ((cb) => window.setTimeout(cb, 1200));
    const id = ric(() => Object.values(loaders).forEach((l) => l().catch(() => undefined)));
    return () => {
      (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(id);
      window.clearTimeout(id);
    };
  }, []);

  const [pageId, sub] = route.path;
  const active = NAV.some((n) => n.id === pageId) ? pageId : 'home';
  const mistakes = derived.mistakes.length;
  const pred = derived.predicted;
  const cycleTheme = () => setTheme(THEMES[(THEMES.findIndex((t) => t.id === theme) + 1) % THEMES.length].id);
  const ThemeIcon = THEMES.find((t) => t.id === theme)!.icon;
  const prefetch = (n: NavItem) => n.preload && loaders[n.preload]().catch(() => undefined);

  let content;
  switch (pageId) {
    case 'diagnostic':
      content = <Diagnostic />;
      break;
    case 'plan':
      content = <Plan />;
      break;
    case 'learn':
      content = sub ? <LearnTopic key={sub} id={sub as TopicId} /> : <LearnList />;
      break;
    case 'practice':
      content = <Practice route={route} />;
      break;
    case 'mock':
      content = <Mock />;
      break;
    case 'stats':
      content = <Stats />;
      break;
    case 'guide':
      content = <Guide />;
      break;
    default:
      content = <Home />;
  }

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Asosiy qismga o'tish
      </a>
      {/* Desktop sidebar / mobile top bar */}
      <aside className="sidebar">
        <button className="brand" onClick={() => go('home')}>
          <span className="brand-mark">
            <Sigma size={20} strokeWidth={2.5} />
          </span>
          <span className="brand-text">
            <strong>WIUT Math</strong>
            <span className="muted small block">Kirish imtihoniga tayyorgarlik</span>
          </span>
        </button>

        <nav className="nav" aria-label="Asosiy menyu">
          {NAV.map((n) => (
            <button
              key={n.id}
              className={`nav-item ${active === n.id ? 'active' : ''}`}
              onClick={() => go(n.id)}
              onPointerEnter={() => prefetch(n)}
              aria-current={active === n.id ? 'page' : undefined}
            >
              <n.icon size={18} className="nav-icon" aria-hidden />
              <span className="nav-label">{n.label}</span>
              {n.id === 'practice' && mistakes > 0 && (
                <span className="nav-badge" title={`${mistakes} ta savolni takrorlash kerak`}>
                  {mistakes}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* mobile-only quick links for items not in the bottom bar */}
        <div className="topbar-actions">
          {NAV.filter((n) => !n.primary).map((n) => (
            <button key={n.id} className={`icon-btn ${active === n.id ? 'active' : ''}`} onClick={() => go(n.id)} aria-label={n.label} title={n.label}>
              <n.icon size={19} />
            </button>
          ))}
          <button className="icon-btn" onClick={cycleTheme} aria-label="Rangni almashtirish" title="Rangni almashtirish">
            <ThemeIcon size={19} />
          </button>
        </div>

        <div className="sidebar-foot">
          {pred !== null && (
            <button className="mini-score" onClick={() => go('stats')}>
              <span className="muted small">Taxminiy ball</span>
              <span className="mini-score-row">
                <strong>{pred}</strong>
                <span className="muted small">/ 100</span>
              </span>
              <span className="mini-bar">
                <span style={{ width: `${pred}%` }} />
              </span>
            </button>
          )}
          <div className="theme-switch" role="radiogroup" aria-label="Rang rejimi">
            {THEMES.map((t) => (
              <button key={t.id} role="radio" aria-checked={theme === t.id} className={theme === t.id ? 'on' : ''} onClick={() => setTheme(t.id)} title={t.label} aria-label={t.label}>
                <t.icon size={15} />
              </button>
            ))}
          </div>
        </div>
      </aside>

      <main className="main" id="main">
        <Suspense fallback={<PageSkeleton />}>
          <div className="route" key={route.path.join('/')}>
            {content}
          </div>
        </Suspense>
      </main>

      {/* Mobile bottom tab bar */}
      <nav className="tabbar" aria-label="Asosiy bo'limlar">
        {NAV.filter((n) => n.primary).map((n) => (
          <button key={n.id} className={`tab ${active === n.id ? 'active' : ''}`} onClick={() => go(n.id)} aria-current={active === n.id ? 'page' : undefined}>
            <span className="tab-icon">
              <n.icon size={21} aria-hidden />
              {n.id === 'practice' && mistakes > 0 && <span className="tab-dot" />}
            </span>
            <span>{n.short}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
