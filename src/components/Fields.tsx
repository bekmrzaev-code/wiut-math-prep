import { CalendarDays, Check, ChevronDown, Search, X, type LucideIcon } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];

export function formatUzDate(iso: string, short = false): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return short ? `${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}.${y}` : `${d}-${MONTHS[m - 1]}, ${y}`;
}

/** Styled date field: shows an Uzbek-formatted date, opens the native picker on click. */
export function DateField({
  value,
  onChange,
  placeholder = 'Sanani tanlang',
  compact,
  label,
}: {
  value?: string;
  onChange: (v: string | undefined) => void;
  placeholder?: string;
  compact?: boolean;
  label?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const today = new Date().toISOString().slice(0, 10);
  const open = () => {
    const el = ref.current;
    if (!el) return;
    try {
      el.showPicker();
    } catch {
      el.focus();
    }
  };
  return (
    <div className={`field date-field ${compact ? 'compact' : ''} ${value ? 'has-value' : ''}`}>
      <button type="button" className="field-trigger" onClick={open} aria-label={label ?? placeholder}>
        <CalendarDays size={compact ? 15 : 17} className="field-icon" aria-hidden />
        <span className={value ? 'date-text' : 'placeholder'} title={value ? formatUzDate(value) : undefined}>
          {value ? formatUzDate(value, compact) : placeholder}
        </span>
      </button>
      {value && !compact && (
        <button type="button" className="field-clear" onClick={() => onChange(undefined)} aria-label="Sanani o'chirish" title="O'chirish">
          <X size={14} />
        </button>
      )}
      <input ref={ref} type="date" className="native-date" tabIndex={-1} aria-hidden min={today} value={value ?? ''} onChange={(e) => onChange(e.target.value || undefined)} />
    </div>
  );
}

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  icon?: LucideIcon;
  hint?: ReactNode;
  group?: string;
}

/** Accessible custom dropdown with icons, optional search and keyboard navigation. */
export function Select<T extends string>({
  value,
  options,
  onChange,
  searchable,
  label,
}: {
  value: T;
  options: SelectOption<T>[];
  onChange: (v: T) => void;
  searchable?: boolean;
  label: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [hi, setHi] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const current = options.find((o) => o.value === value);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? options.filter((o) => o.label.toLowerCase().includes(s)) : options;
  }, [q, options]);

  useEffect(() => {
    if (!open) return;
    setQ('');
    setHi(Math.max(0, options.findIndex((o) => o.value === value)));
    const onDoc = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    setTimeout(() => (searchable ? searchRef.current?.focus() : listRef.current?.focus()), 0);
    return () => document.removeEventListener('mousedown', onDoc);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-idx="${hi}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [hi, open]);

  const pick = (o: SelectOption<T>) => {
    onChange(o.value);
    setOpen(false);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHi((h) => Math.min(filtered.length - 1, h + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHi((h) => Math.max(0, h - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filtered[hi]) pick(filtered[hi]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const CurIcon = current?.icon;
  let lastGroup: string | undefined;

  return (
    <div className={`field select ${open ? 'open' : ''}`} ref={root}>
      <button
        type="button"
        className="field-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={label}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (!open && (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            setOpen(true);
          }
        }}
      >
        {CurIcon && (
          <span className="select-icon" aria-hidden>
            <CurIcon size={16} />
          </span>
        )}
        <span className="select-value">{current?.label ?? label}</span>
        <ChevronDown size={18} className="select-chevron" aria-hidden />
      </button>

      {open && (
        <div className="select-pop" onKeyDown={onKey}>
          {searchable && (
            <div className="select-search">
              <Search size={15} aria-hidden />
              <input
                ref={searchRef}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setHi(0);
                }}
                placeholder="Qidirish..."
                aria-label="Qidirish"
              />
            </div>
          )}
          <ul className="select-list" role="listbox" id={id} tabIndex={-1} ref={listRef} aria-label={label}>
            {filtered.length === 0 && <li className="select-empty">Hech narsa topilmadi</li>}
            {filtered.map((o, i) => {
              const header = o.group && o.group !== lastGroup ? o.group : null;
              lastGroup = o.group;
              const I = o.icon;
              return (
                <li key={o.value} role="presentation">
                  {header && !q && <div className="select-group">{header}</div>}
                  <div
                    role="option"
                    aria-selected={o.value === value}
                    data-idx={i}
                    className={`select-opt ${i === hi ? 'hi' : ''} ${o.value === value ? 'sel' : ''}`}
                    onMouseEnter={() => setHi(i)}
                    onClick={() => pick(o)}
                  >
                    {I && (
                      <span className="select-icon" aria-hidden>
                        <I size={16} />
                      </span>
                    )}
                    <span className="select-opt-label">{o.label}</span>
                    {o.hint && <span className="select-hint">{o.hint}</span>}
                    {o.value === value && <Check size={16} className="select-check" aria-hidden />}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
