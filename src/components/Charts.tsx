import { useState } from 'react';

/** Single-series horizontal bars (0..100) with a hover tooltip. */
export function HBars({ rows }: { rows: { label: string; value: number | null; note?: string }[] }) {
  return (
    <div className="hbars" role="table">
      {rows.map((r) => (
        <div className="hbar-row" role="row" key={r.label} title={r.value === null ? `${r.label}: sinalmagan` : `${r.label}: ${r.value}%`}>
          <span className="hbar-label" role="cell">
            {r.label}
          </span>
          <span className="hbar-track" role="cell">
            {r.value !== null && <span className="hbar-fill" style={{ width: `${Math.max(2, r.value)}%` }} />}
          </span>
          <span className="hbar-value" role="cell">
            {r.value === null ? '—' : `${r.value}%`}
          </span>
          {r.note && (
            <span className="hbar-note" role="cell">
              {r.note}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

/** Single-series vertical columns with hover tooltip. */
export function Columns({ data, height = 120, unit = '' }: { data: { label: string; value: number }[]; height?: number; unit?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  const W = 600;
  const gap = 2;
  const bw = W / data.length - gap;
  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${W} ${height + 18}`} className="columns" role="img" aria-label="Activity chart" onMouseLeave={() => setHover(null)}>
        <line x1={0} x2={W} y1={height} y2={height} className="axis" />
        {data.map((d, i) => {
          const h = (d.value / max) * (height - 8);
          const x = i * (bw + gap);
          return (
            <g key={i} onMouseEnter={() => setHover(i)}>
              <rect x={x} y={0} width={bw + gap} height={height} fill="transparent" />
              {d.value > 0 && <rect x={x} y={height - h} width={bw} height={h} rx={Math.min(4, bw / 2)} className={`col ${hover === i ? 'hover' : ''}`} />}
              {(i % 7 === 0 || i === data.length - 1) && (
                <text x={x + bw / 2} y={height + 14} textAnchor="middle" className="tick">
                  {d.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <div className="tooltip" style={{ left: `${((hover + 0.5) / data.length) * 100}%` }}>
          <strong>{data[hover].label}</strong>: {data[hover].value} {unit}
        </div>
      )}
    </div>
  );
}

/** Single-series line (0..100) with crosshair tooltip. */
export function LineChart({ data }: { data: { label: string; value: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 600;
  const H = 180;
  const pl = 30;
  const pr = 14;
  const pt = 10;
  const pb = 22;
  const x = (i: number) => (data.length === 1 ? (pl + W - pr) / 2 : pl + (i / (data.length - 1)) * (W - pl - pr));
  const y = (v: number) => pt + (1 - v / 100) * (H - pt - pb);
  const d = data.map((p, i) => `${i ? 'L' : 'M'}${x(i)} ${y(p.value)}`).join('');
  return (
    <div className="chart-wrap">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="linechart"
        role="img"
        aria-label="Mock exam scores"
        onMouseLeave={() => setHover(null)}
        onMouseMove={(e) => {
          const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const px = ((e.clientX - rect.left) / rect.width) * W;
          let best = 0;
          data.forEach((_, i) => {
            if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i;
          });
          setHover(best);
        }}
      >
        {[0, 25, 50, 75, 100].map((v) => (
          <g key={v}>
            <line x1={pl} x2={W - pr} y1={y(v)} y2={y(v)} className="grid" />
            <text x={pl - 6} y={y(v) + 4} textAnchor="end" className="tick">
              {v}
            </text>
          </g>
        ))}
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={pt} y2={H - pb} className="crosshair" />}
        <path d={d} className="line" />
        {data.map((p, i) => (
          <circle key={i} cx={x(i)} cy={y(p.value)} r={hover === i ? 6 : 4} className="dot" />
        ))}
        {data.map((p, i) =>
          data.length <= 8 || i % Math.ceil(data.length / 8) === 0 ? (
            <text key={'l' + i} x={x(i)} y={H - 6} textAnchor="middle" className="tick">
              {p.label}
            </text>
          ) : null,
        )}
      </svg>
      {hover !== null && (
        <div className="tooltip" style={{ left: `${(x(hover) / W) * 100}%` }}>
          <strong>{data[hover].label}</strong>: {data[hover].value}/100
        </div>
      )}
    </div>
  );
}

export function Ring({ value, size = 96, label }: { value: number; size?: number; label?: string }) {
  const r = size / 2 - 8;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="ring" role="img" aria-label={`${value}%`}>
      <circle cx={size / 2} cy={size / 2} r={r} className="ring-bg" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        className="ring-fg"
        strokeDasharray={`${(c * Math.min(100, value)) / 100} ${c}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle" className="ring-text">
        {value}
      </text>
      {label && (
        <text x="50%" y="70%" textAnchor="middle" className="ring-sub">
          {label}
        </text>
      )}
    </svg>
  );
}
