import type { Figure as Fig, PlotFigure } from '../types';

function Plot({ fig }: { fig: PlotFigure }) {
  const W = 300;
  const H = 240;
  const pad = 22;
  const [x0, x1] = fig.x;
  const [y0, y1] = fig.y;
  const sx = (x: number) => pad + ((x - x0) / (x1 - x0)) * (W - 2 * pad);
  const sy = (y: number) => H - pad - ((y - y0) / (y1 - y0)) * (H - 2 * pad);
  const step = fig.step ?? 1;

  const grid: JSX.Element[] = [];
  const labels: JSX.Element[] = [];
  const xs = Math.max(1, Math.round((x1 - x0) / 10));
  for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
    grid.push(<line key={'gx' + x} x1={sx(x)} x2={sx(x)} y1={sy(y0)} y2={sy(y1)} />);
    if (x !== 0 && x % xs === 0) labels.push(<text key={'lx' + x} x={sx(x)} y={sy(0) + 12} textAnchor="middle">{x}</text>);
  }
  for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) {
    grid.push(<line key={'gy' + y} y1={sy(y)} y2={sy(y)} x1={sx(x0)} x2={sx(x1)} />);
    if (y !== 0) labels.push(<text key={'ly' + y} x={sx(0) - 4} y={sy(y) + 3} textAnchor="end">{y}</text>);
  }

  let d = '';
  let pen = false;
  const N = 240;
  for (let i = 0; i <= N; i++) {
    const x = x0 + ((x1 - x0) * i) / N;
    const y = fig.f(x);
    if (y < y0 - (y1 - y0) || y > y1 + (y1 - y0) || !isFinite(y)) {
      pen = false;
      continue;
    }
    d += `${pen ? 'L' : 'M'}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`;
    pen = true;
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="plot" role="img" aria-label="Function graph">
      <defs>
        <clipPath id="plotclip">
          <rect x={pad} y={pad} width={W - 2 * pad} height={H - 2 * pad} />
        </clipPath>
      </defs>
      <g className="plot-grid">{grid}</g>
      <g className="plot-axis">
        <line x1={sx(x0)} x2={sx(x1)} y1={sy(0)} y2={sy(0)} />
        <line x1={sx(0)} x2={sx(0)} y1={sy(y0)} y2={sy(y1)} />
      </g>
      <g className="plot-labels">
        {labels}
        <text x={sx(x1) + 2} y={sy(0) - 4}>x</text>
        <text x={sx(0) + 4} y={sy(y1) + 2}>y</text>
      </g>
      <path d={d} className="plot-line" clipPath="url(#plotclip)" />
    </svg>
  );
}

export function Figure({ fig }: { fig: Fig }) {
  return (
    <div className="figure">
      {fig.kind === 'plot' ? <Plot fig={fig} /> : <div className="svg-fig" dangerouslySetInnerHTML={{ __html: fig.svg }} />}
    </div>
  );
}
