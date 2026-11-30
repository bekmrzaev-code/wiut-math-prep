import {
  Activity,
  BookText,
  Braces,
  ChartPie,
  ChartSpline,
  CircleDashed,
  CircleDot,
  Diff,
  Divide,
  Equal,
  ListOrdered,
  Minus,
  Radical,
  SquareFunction,
  Superscript,
  TrendingDown,
  TrendingUp,
  Triangle,
  Variable,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { STATUS_LABEL, type TopicStat } from '../lib/analytics';
import type { TopicId } from '../types';

export const TOPIC_ICONS: Record<TopicId, LucideIcon> = {
  algebra: Variable,
  rational: Divide,
  equations: Equal,
  radicals: Radical,
  absineq: Diff,
  systems: Braces,
  lines: TrendingUp,
  functions: SquareFunction,
  explog: Superscript,
  sequences: ListOrdered,
  trig: Activity,
  angles: Triangle,
  measure: CircleDot,
  word: BookText,
  stats: ChartPie,
  calculus: ChartSpline,
};

export function TopicIcon({ id, size = 'md' }: { id: TopicId; size?: 'sm' | 'md' | 'lg' }) {
  const I = TOPIC_ICONS[id];
  const px = size === 'sm' ? 16 : size === 'lg' ? 24 : 19;
  return (
    <span className={`topic-icon ${size}`} aria-hidden>
      <I size={px} strokeWidth={2} />
    </span>
  );
}

export function PageHeader({ icon: I, title, subtitle, actions }: { icon?: LucideIcon; title: ReactNode; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="page-header">
      {I && (
        <span className="page-header-icon" aria-hidden>
          <I size={22} />
        </span>
      )}
      <div className="page-header-text">
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {actions && <div className="page-header-actions">{actions}</div>}
    </header>
  );
}

export function SectionTitle({ icon: I, children, tone }: { icon?: LucideIcon; children: ReactNode; tone?: 'accent' | 'warn' | 'ok' | 'info' }) {
  return (
    <h2 className="section-title">
      {I && (
        <span className={`section-icon ${tone ?? 'accent'}`} aria-hidden>
          <I size={16} />
        </span>
      )}
      <span>{children}</span>
    </h2>
  );
}

export function StatTile({ icon: I, label, value, tone = 'accent', children }: { icon: LucideIcon; label: string; value?: ReactNode; tone?: 'accent' | 'warn' | 'ok' | 'bad' | 'info'; children?: ReactNode }) {
  return (
    <div className="stat-tile">
      <span className={`stat-icon ${tone}`} aria-hidden>
        <I size={18} />
      </span>
      <span className="stat-body">
        <span className="stat-label">{label}</span>
        {value !== undefined && <span className="stat-value">{value}</span>}
        {children}
      </span>
    </div>
  );
}

const STATUS_ICON: Record<TopicStat['status'], LucideIcon> = {
  untested: CircleDashed,
  weak: TrendingDown,
  medium: Minus,
  strong: TrendingUp,
};

export function StatusBadge({ status, mastery }: { status: TopicStat['status']; mastery?: number | null }) {
  const I = STATUS_ICON[status];
  return (
    <span className={`badge ${status}`}>
      <I size={12} strokeWidth={2.5} aria-hidden />
      {STATUS_LABEL[status]}
      {mastery !== null && mastery !== undefined && <span className="badge-num">{mastery}%</span>}
    </span>
  );
}
