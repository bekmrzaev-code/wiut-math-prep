import katex from 'katex';
import 'katex/dist/katex.min.css';
import { memo, useMemo } from 'react';

const DOLLAR = '\u0001';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').split(DOLLAR).join('$');

/**
 * Rendering KaTeX is the most expensive thing this app does, and the same
 * strings are shown again and again (options, solutions, lessons), so every
 * rendered snippet is cached for the whole session.
 */
const CACHE_MAX = 5000;
const cache = new Map<string, string>();
function cached(key: string, make: () => string): string {
  let v = cache.get(key);
  if (v === undefined) {
    v = make();
    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value as string);
    cache.set(key, v);
  }
  return v;
}

function tex(src: string, display: boolean): string {
  return cached((display ? 'D' : 'I') + src, () => {
    try {
      return katex.renderToString(src.split(DOLLAR).join('\\$'), { displayMode: display, throwOnError: false, strict: false });
    } catch {
      return esc(src);
    }
  });
}

/** Inline markup: $$display$$, $inline$, **bold**, *italic*. `\$` is a literal dollar sign. */
function inline(s: string): string {
  const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$|\*\*(.+?)\*\*|\*(.+?)\*/g;
  let out = '';
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    out += esc(s.slice(last, m.index));
    if (m[1] !== undefined) out += `<span class="math-display">${tex(m[1], true)}</span>`;
    else if (m[2] !== undefined) out += tex(m[2], false);
    else if (m[3] !== undefined) out += `<strong>${inline(m[3])}</strong>`;
    else if (m[4] !== undefined) out += `<em>${inline(m[4])}</em>`;
    last = re.lastIndex;
  }
  return out + esc(s.slice(last));
}

export function richToHtml(text: string): string {
  const lines = text.split(DOLLAR).join('').replace(/\\\$/g, DOLLAR).split('\n');
  const html: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i++;
      continue;
    }
    if (line.startsWith('- ')) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) items.push(lines[i++].trim().slice(2));
      html.push(`<ul>${items.map((x) => `<li>${inline(x)}</li>`).join('')}</ul>`);
      continue;
    }
    if (line.startsWith('|')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const cells = lines[i++].trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
        if (!cells.every((c) => /^-+$/.test(c))) rows.push(cells);
      }
      const [head, ...body] = rows;
      html.push(
        `<div class="table-wrap"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${body
          .map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`)
          .join('')}</tbody></table></div>`,
      );
      continue;
    }
    html.push(`<p>${inline(line)}</p>`);
    i++;
  }
  return html.join('');
}

export const Rich = memo(function Rich({ text, inline: isInline, className }: { text: string; inline?: boolean; className?: string }) {
  const html = useMemo(() => (isInline ? cached('i' + text, () => inline(text.replace(/\\\$/g, DOLLAR))) : cached('b' + text, () => richToHtml(text))), [text, isInline]);
  return isInline ? (
    <span className={className} dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <div className={`rich ${className ?? ''}`} dangerouslySetInnerHTML={{ __html: html }} />
  );
});

export function Tex({ src, display }: { src: string; display?: boolean }) {
  const html = useMemo(() => tex(src, !!display), [src, display]);
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}
