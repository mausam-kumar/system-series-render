/**
 * `code` layout (FORMAT-SYSTEM §2, §6.3): a code panel of ≤ 12 lines imported from the lab's real file (the [CODE] tag's
 * range, copied into video/src by tools/sync_lesson.mjs), 30 px JetBrains Mono, line height 46 px, ligatures off.
 * Typed at TYPE_CPS (14 a second, never faster than 25) from the beat that names it. One focus: the soft band on
 * lines, or an outline round a few characters of one line.
 */
import React from 'react';
import {FONT, MONO, SYS, BAND} from './tokens';

const SIZE = 30, LH = 46, CHW = SIZE * 0.6;
const K = {kw: '#C586C0', str: '#CE9178', fn: '#DCDCAA', text: '#D4D4D4', num: '#B5CEA8', punct: '#9AA3B5'};
const KW = new Set(['export', 'function', 'const', 'return', 'let', 'if', 'else', 'import', 'from']);
const tokens = (ln: string) => {
  const out: {t: string; c: string}[] = [];
  const re = /('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|[A-Za-z_$][\w$]*|\d+|\s+|.)/g;
  for (const m of ln.matchAll(re)) {
    const t = m[0];
    const c = /^['"]/.test(t) ? K.str : KW.has(t) ? K.kw : /^[A-Za-z_$]/.test(t) && /^\s*\(/.test(ln.slice((m.index ?? 0) + t.length)) ? K.fn : /^\d/.test(t) ? K.num : K.text;
    out.push({t, c});
  }
  return out;
};

export type CodeFocus = {lines: [number, number]} | {line: number; from: number; to: number; pad?: number /* px each side, default 6 */; padY?: number /* px above and below, beyond the default 2 px inset (E04 G7 r2); default 0 */} | {lineSet: number[]} | null; // lineSet: a band on lines that aren't next to each other (E04)

export const CodePanel: React.FC<{f: number; x: number; y: number; w: number; file: string; lines: string[]; first: number;
  typeFrom: number; typeTo: number; focus?: CodeFocus; o?: number}> = ({f, x, y, w, file, lines, first, typeFrom, typeTo, focus = null, o = 1}) => {
  if (o <= 0) return null;
  const total = lines.reduce((a, l) => a + l.length + 1, 0);
  const typed = Math.round(total * Math.max(0, Math.min(1, (f - typeFrom) / Math.max(1, typeTo - typeFrom))));
  let left = typed;
  const gutter = 110;
  const h = 70 + lines.length * LH + 40;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, borderRadius: 16, background: '#1E1E1E', border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.5)'}}>
      <div style={{height: 58, background: '#252526', display: 'flex', alignItems: 'center', padding: '0 26px', fontFamily: FONT, fontSize: 28, color: SYS.dim}}>{file}</div>
      <div style={{position: 'relative', paddingTop: 20, fontFamily: MONO, fontSize: SIZE, fontVariantLigatures: 'none', fontFeatureSettings: '"liga" 0, "calt" 0'}}>
        {lines.map((ln, i) => {
          const n = first + i;
          const show = Math.max(0, Math.min(ln.length, left));
          const caretHere = left >= 0 && left <= ln.length && f < typeTo + 30;
          left -= ln.length + 1;
          const inBand = focus && (('lines' in focus && n >= focus.lines[0] && n <= focus.lines[1]) || ('lineSet' in focus && focus.lineSet.includes(n)));
          const area = focus && 'line' in focus && focus.line === n ? focus : null;
          const dim = focus && !inBand && !area;
          let acc = 0;
          return (
            <div key={i} style={{height: LH, lineHeight: `${LH}px`, display: 'flex', position: 'relative', background: inBand ? BAND.bg : undefined, boxShadow: inBand ? `inset 6px 0 0 ${BAND.bar}` : undefined}}>
              <span style={{width: gutter, flex: 'none', textAlign: 'right', paddingRight: 30, boxSizing: 'border-box', color: inBand ? '#C6CAD3' : '#6E7681', opacity: dim ? 0.5 : 1}}>{n}</span>
              <span style={{position: 'relative', whiteSpace: 'pre', opacity: dim ? 0.45 : 1}}>
                {area ? <span style={{position: 'absolute', left: area.from * CHW - (area.pad ?? 6), width: (area.to - area.from) * CHW + 2 * (area.pad ?? 6), top: 2 - (area.padY ?? 0), bottom: 2 - (area.padY ?? 0), borderRadius: 8, border: `3px solid ${BAND.bar}`, background: BAND.bg, boxSizing: 'border-box'}} /> : null}
                <span style={{position: 'relative'}}>
                  {tokens(ln).map((tk, k) => {
                    const a = acc;
                    acc += tk.t.length;
                    if (a >= show) return null;
                    return <span key={k} style={{color: tk.c}}>{tk.t.slice(0, show - a)}</span>;
                  })}
                </span>
                {caretHere && (f < typeTo || Math.floor(f / 16) % 2 === 0) ? <span style={{position: 'absolute', left: show * CHW, top: 7, bottom: 7, width: 3, background: '#FFFFFF'}} /> : null}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export const codePanelHeight = (n: number) => 70 + n * LH + 40;
/** The characters a typed span of `chars` needs at 14 cps, squeezed to fit before `latest` but never faster than 25 cps. */
export const typeEnd = (from: number, chars: number, latest: number) => from + Math.max(Math.ceil((chars / 25) * 30), Math.min(Math.ceil((chars / 14) * 30), latest - from));

/**
 * A captured JSON value, pretty-printed (2-space indent) in the code style (30 px JetBrains Mono, line height 46 px), with
 * no title or file bar: only the captured text. Focus = the soft band on lines; `dim` = lines shown at half strength.
 */
export const JSON_LH = LH, JSON_PAD = 30, JSON_CHW = CHW;
export const jsonPanelSize = (lines: string[]) => ({w: Math.max(...lines.map((l) => l.length)) * CHW + 2 * JSON_PAD + 8, h: lines.length * LH + 2 * JSON_PAD});
export const JsonPanel: React.FC<{x: number; y: number; lines: string[]; band?: [number, number] | null; dim?: number[]; o?: number}> = ({x, y, lines, band = null, dim = [], o = 1}) => {
  if (o <= 0) return null;
  const sz = jsonPanelSize(lines);
  const col = (t: string, isKey: boolean) => (/^"/.test(t) ? (isKey ? K.text : K.str) : /^\d/.test(t) ? K.num : K.punct);
  const toks = (ln: string) => [...ln.matchAll(/"(?:[^"\\]|\\.)*"|\s+|[^"\s]+/g)].map((m) => ({t: m[0], key: /^"/.test(m[0]) && /^\s*:/.test(ln.slice((m.index ?? 0) + m[0].length))}));
  return (
    <div style={{position: 'absolute', left: x, top: y, width: sz.w, height: sz.h, opacity: o, borderRadius: 16, background: '#1E1E1E', border: '1px solid rgba(255,255,255,0.12)',
      boxShadow: '0 30px 80px rgba(0,0,0,0.6)', fontFamily: MONO, fontSize: SIZE, fontVariantLigatures: 'none', fontFeatureSettings: '"liga" 0, "calt" 0'}}>
      {lines.map((ln, i) => {
        const inBand = band && i >= band[0] && i <= band[1];
        return (
          <div key={i} style={{position: 'absolute', left: 0, right: 0, top: JSON_PAD + i * LH, height: LH, lineHeight: `${LH}px`, paddingLeft: JSON_PAD, whiteSpace: 'pre',
            background: inBand ? BAND.bg : undefined, boxShadow: inBand ? `inset 6px 0 0 ${BAND.bar}` : undefined, opacity: dim.includes(i) ? 0.4 : 1}}>
            {toks(ln).map((tk, k) => <span key={k} style={{color: col(tk.t, tk.key)}}>{tk.t}</span>)}
          </div>
        );
      })}
    </div>
  );
};
