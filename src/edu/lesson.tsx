/** Generic lesson building blocks shared by every React-series video (moved out of V01/parts.tsx; V01 re-exports them).
 *  Every scene is beat-driven: useBeats() gives the start frame of each narration sentence (from timing.json `sents`),
 *  and visuals appear or change on those frames, so the picture moves with the voice. */
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, CL, FONT, MONO, glass, Icon} from '../theme';
import {CodePanel, TerminalPanel, useOn, useSents, useSceneDur} from './kit';
import type {TermLine} from './kit';
export {useOn};

/* ------------------------------------------------------------------ real code from a lesson's step folders */
/** Builds Code / lineOf / fnRange over one lesson's generated CODE map (tools/gen_code.py). */
/** Largest font size (≤ size) at which the longest line fits a code panel of width w (JetBrains Mono: 0.6 em per character). */
export const fitCodeSize = (code: string, w: number, size: number) => {
  const longest = Math.max(1, ...code.split('\n').map((l) => Array.from(l).reduce((n, ch) => n + (ch.codePointAt(0)! > 0xffff ? 2 : 1), 0)));
  return Math.min(size, Math.floor((w - 100) / (0.6 * longest)));
};
/** opts.fit shrinks the font when a line would not fit the panel (V02 on; V01 keeps its original sizes). */
export const codeKit = (CODE: Record<string, string>, opts: {fit?: boolean} = {}) => {
  /** Real code from the step folders. lines = [first, last] (1-based, inclusive). focus lines use file numbering. */
  const Code: React.FC<{file: string; lines?: [number, number]; x?: number; y?: number; w?: number; at: number; size?: number; title?: string;
    focus?: {lines: number[]; at: number}[]; reveal?: number[]; accent?: string}> = ({file, lines, x = 120, y = 170, w = 1000, at, size = 30, title, focus, reveal, accent}) => {
    const full = CODE[file];
    if (full === undefined) throw new Error('missing code ' + file);
    const all = full.replace(/\n$/, '').split('\n');
    const [a, z] = lines ?? [1, all.length];
    const code = all.slice(a - 1, z).join('\n');
    const name = title ?? file.replace(/^[^/]+\//, '');
    return <CodePanel file={name} code={code} x={x} y={y} w={w} at={at} size={opts.fit ? fitCodeSize(code, w, size) : size} startLine={a} focus={focus} revealAt={reveal} accent={accent}
      lang={file.endsWith('.html') ? 'tsx' : file.endsWith('.ts') ? 'ts' : 'tsx'} />;
  };
  /** Find the 1-based line numbers containing a substring (for focus). */
  const lineOf = (file: string, needle: string, nth = 0): number => {
    const ls = CODE[file].split('\n');
    const hits = ls.map((l, i) => (l.includes(needle) ? i + 1 : 0)).filter(Boolean);
    if (!hits.length) throw new Error(`"${needle}" not in ${file}`);
    return hits[Math.min(nth, hits.length - 1)];
  };
  /** Line range of a top-level function in a file: from `function Name` to the closing brace. */
  const fnRange = (file: string, name: string): [number, number] => {
    const ls = CODE[file].split('\n');
    const a = ls.findIndex((l) => l.includes(`function ${name}`));
    if (a < 0) throw new Error(`function ${name} not in ${file}`);
    let z = a;
    while (z < ls.length && ls[z] !== '}') z++;
    return [a + 1, z + 1];
  };
  return {Code, lineOf, fnRange};
};

/* ------------------------------------------------------------------ timing helpers */
/** b(i) = frame where sentence i (0-based) starts. Missing sentences fall back to the scene end. */
export const useBeats = () => {
  const s = useSents();
  const dur = useSceneDur();
  const f = useCurrentFrame();
  const b = (i: number, plus = 0) => (s[i] ?? dur + 999) + plus;
  const between = (i: number, j?: number) => f >= b(i) && (j === undefined || f < b(j));
  return {b, f, between, dur};
};
/** Piecewise-constant value over time: [[frame, value], …] (sorted). */
export const stepVal = <T,>(f: number, pts: [number, T][]): T => {
  let v = pts[0][1];
  for (const [t, x] of pts) if (f >= t) v = x;
  return v;
};
export const fade = (f: number, at: number, d = 10) => interpolate(f, [at, at + d], [0, 1], CL);

/* ------------------------------------------------------------------ text pieces */
export const Kicker: React.FC<{children: React.ReactNode; accent?: string; at?: number}> = ({children, accent = C.react, at = 2}) => {
  const p = useOn(at);
  return <div style={{position: 'absolute', left: 120, top: 64, fontSize: 26, letterSpacing: 5, fontWeight: 700, color: accent, opacity: p}}>{children}</div>;
};
export const Big: React.FC<{at: number; children: React.ReactNode; x?: number; y?: number; w?: number; size?: number; color?: string; center?: boolean}> = ({
  at, children, x = 120, y = 380, w = 1680, size = 64, color = C.text, center,
}) => {
  const p = useOn(at);
  return <div style={{position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 780, lineHeight: 1.2, letterSpacing: -1, color,
    textAlign: center ? 'center' : 'left', opacity: p, transform: `translateY(${(1 - p) * 18}px)`}}>{children}</div>;
};
/** noLig (optional, V02+): turn font ligatures off, so `=>` never draws as an arrow. Unset = the original V01 style. */
const NO_LIG: React.CSSProperties = {fontVariantLigatures: 'none', fontFeatureSettings: '"liga" 0, "calt" 0'};
export const Txt: React.FC<{at: number; children: React.ReactNode; x: number; y: number; w?: number; size?: number; color?: string; weight?: number; mono?: boolean; out?: number; noLig?: boolean}> = ({
  at, children, x, y, w, size = 34, color = '#C9CFDC', weight = 550, mono, out, noLig,
}) => {
  const f = useCurrentFrame();
  const p = useOn(at);
  const o = out !== undefined ? 1 - fade(f, out) : 1;
  return <div style={{position: 'absolute', left: x, top: y, width: w, fontSize: size, lineHeight: 1.35, fontWeight: weight, color,
    fontFamily: mono ? MONO : FONT, opacity: p * o, transform: `translateY(${(1 - p) * 14}px)`, ...(noLig ? NO_LIG : {})}}>{children}</div>;
};
export const Pill: React.FC<{at: number; children: React.ReactNode; x: number; y: number; accent?: string; size?: number; mono?: boolean; out?: number; noLig?: boolean}> = ({
  at, children, x, y, accent = C.blue, size = 30, mono, out, noLig,
}) => {
  const f = useCurrentFrame();
  const p = useOn(at);
  const o = out !== undefined ? 1 - fade(f, out) : 1;
  return <div style={{position: 'absolute', left: x, top: y, padding: '12px 26px', borderRadius: 999, fontSize: size, fontWeight: 650, whiteSpace: 'nowrap',
    fontFamily: mono ? MONO : FONT, color: C.text, background: `${accent}22`, border: `1px solid ${accent}88`, boxShadow: `0 0 30px -10px ${accent}`,
    opacity: p * o, transform: `translateY(${(1 - p) * 12}px) scale(${0.92 + 0.08 * p})`, ...(noLig ? NO_LIG : {})}}>{children}</div>;
};
/** "→ video N" pointer chip */
export const Next: React.FC<{at: number; x: number; y: number; topic: string; n: number | string}> = ({at, x, y, topic, n}) => (
  <Pill at={at} x={x} y={y} accent={C.react} size={28}>{topic} <span style={{color: C.dim}}>→ video {n}</span></Pill>
);
export const Panel: React.FC<{at: number; x: number; y: number; w: number; h?: number; accent?: string; children: React.ReactNode; out?: number; pad?: number}> = ({
  at, x, y, w, h, accent = '#ffffff', children, out, pad = 32,
}) => {
  const f = useCurrentFrame();
  const p = useOn(at);
  const o = out !== undefined ? 1 - fade(f, out) : 1;
  return <div style={{position: 'absolute', left: x, top: y, width: w, height: h, padding: pad, boxSizing: 'border-box', borderRadius: 22, ...glass(`${accent}44`),
    opacity: p * o, transform: `translateY(${(1 - p) * 18}px)`}}>{children}</div>;
};

/** Chapter opener (number, title, one-line subtitle). */
export const ChapterCard: React.FC<{num: number; title: string; sub: string; accent?: string}> = ({num, title, sub, accent = C.react}) => {
  const p = useOn(2);
  const q = useOn(18);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 120, top: 250, fontSize: 30, letterSpacing: 6, fontWeight: 700, color: accent, opacity: p}}>CHAPTER {num}</div>
      <div style={{position: 'absolute', left: 120, top: 300, width: 1680, fontSize: 92, fontWeight: 800, letterSpacing: -2, lineHeight: 1.08,
        opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>{title}</div>
      <div style={{position: 'absolute', left: 120, top: 520, width: 1500, fontSize: 40, color: '#C9CFDC', opacity: q}}>{sub}</div>
    </AbsoluteFill>
  );
};
/** Chapter card that holds for the first beat, then makes room for the rest of the scene. */
export const Opener: React.FC<{num: number; title: string; sub: string; until: number; children?: React.ReactNode}> = ({num, title, sub, until, children}) => {
  const f = useCurrentFrame();
  const o = 1 - fade(f, until, 12);
  return <>
    <div style={{position: 'absolute', inset: 0, opacity: o}}><ChapterCard num={num} title={title} sub={sub} /></div>
    {f >= until && children}
  </>;
};
export const ConceptTag: React.FC<{at: number; term: string; accent?: string; x?: number; y?: number}> = ({at, term, accent = C.cyan, x = 120, y = 70}) => {
  const p = useOn(at);
  return <div style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, opacity: p}}>
    <span style={{fontSize: 26, letterSpacing: 5, fontWeight: 700, color: accent, display: 'flex', alignItems: 'center', gap: 10}}><Icon name="bolt" size={26} color={accent} /> QUICK CONCEPT</span>
    <span style={{fontSize: 40, fontWeight: 760}}>{term}</span>
  </div>;
};
export const Deeper: React.FC<{at?: number}> = ({at = 2}) => (
  <Pill at={at} x={120} y={40} accent={'#9CA3AF'} size={26}>⚡ GOING DEEPER</Pill>
);
export const CheckIn: React.FC<{at: number; lines: {t: React.ReactNode; at: number}[]; y?: number}> = ({at, lines, y = 300}) => {
  const p = useOn(at);
  return <div style={{position: 'absolute', left: 260, top: y, width: 1400, padding: '40px 52px', borderRadius: 26, ...glass(`${C.green}55`), opacity: p,
    transform: `translateY(${(1 - p) * 18}px)`}}>
    <div style={{fontSize: 26, letterSpacing: 5, fontWeight: 700, color: C.green, display: 'flex', gap: 12, alignItems: 'center'}}><Icon name="check" size={26} color={C.green} /> CHECK-IN</div>
    {lines.map((l, i) => <LineIn key={i} at={l.at}>{l.t}</LineIn>)}
  </div>;
};
const LineIn: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const p = useOn(at);
  return <div style={{marginTop: 22, fontSize: 44, fontWeight: 650, lineHeight: 1.3, opacity: p, transform: `translateX(${(1 - p) * -16}px)`}}>{children}</div>;
};
export const Question: React.FC<{at: number; q: React.ReactNode; y?: number; label?: string; accent?: string; out?: number}> = ({at, q, y = 380, label = 'THINK ABOUT IT', accent = C.react, out}) => {
  const f = useCurrentFrame();
  const p = useOn(at);
  const o = out !== undefined ? 1 - fade(f, out) : 1;
  return <div style={{position: 'absolute', left: 310, top: y, width: 1300, padding: '40px 50px', borderRadius: 24, ...glass(`${accent}55`), textAlign: 'center',
    opacity: p * o, transform: `translateY(${(1 - p) * 18}px)`}}>
    <div style={{fontSize: 26, letterSpacing: 5, fontWeight: 700, color: accent}}>{label}</div>
    <div style={{marginTop: 16, fontSize: 52, fontWeight: 700, lineHeight: 1.25}}>{q}</div>
  </div>;
};
/** x / y are optional (V02+); the defaults are V01's position. */
export const Pause: React.FC<{at: number; x?: number; y?: number}> = ({at, x = 900, y = 700}) => {
  const f = useCurrentFrame();
  const p = useOn(at);
  const pulse = 0.85 + 0.15 * Math.sin((f - at) / 6);
  return <div style={{position: 'absolute', left: x, top: y, width: 120, height: 120, borderRadius: 60, ...glass(`${C.amber}66`), opacity: p,
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, transform: `scale(${pulse})`}}>
    <div style={{width: 16, height: 52, background: C.amber, borderRadius: 4}} /><div style={{width: 16, height: 52, background: C.amber, borderRadius: 4}} />
  </div>;
};

/** Plain code text (not from a file), e.g. small illustrations. */
export const Snip: React.FC<{code: string; x: number; y: number; w: number; at: number; title?: string; size?: number; accent?: string; focus?: {lines: number[]; at: number}[]}> = ({
  code, x, y, w, at, title = 'example.tsx', size = 30, accent, focus,
}) => <CodePanel file={title} code={code} x={x} y={y} w={w} at={at} size={size} accent={accent} focus={focus} />;

/** Terminal with sensible defaults (wide, 30 px). */
export const TerminalLines: React.FC<{at: number; lines: TermLine[]; x?: number; y?: number; w?: number; size?: number; title?: string}> = ({at, lines, x = 120, y = 150, w = 1680, size = 30, title = 'Terminal'}) => (
  <TerminalPanel at={at} lines={lines} x={x} y={y} w={w} size={size} title={title} />
);

/* ------------------------------------------------------------------ the app, drawn live (same styles as index.css) */
export type FlashSet = {at: number; els: string[]}[];
export const useFlash = (flashes: FlashSet, el: string) => {
  const f = useCurrentFrame();
  let o = 0;
  for (const fl of flashes) if (fl.els.includes(el) && f >= fl.at) o = Math.max(o, interpolate(f, [fl.at, fl.at + 18], [1, 0], CL));
  return o;
};
export const flashStyle = (o: number): React.CSSProperties => ({outline: `${3 * 1.4}px solid rgba(236,72,153,${o})`, outlineOffset: 3});
export const S = 1.4; // app scale inside the browser frame

/** A button of the demo app. `s` = app scale (V01 uses 1.4). */
export const Btn: React.FC<{children: React.ReactNode; click?: number[]; s?: number}> = ({children, click = [], s: S = 1.4}) => {
  const f = useCurrentFrame();
  const c = click.filter((t) => f >= t).slice(-1)[0];
  const press = c !== undefined ? interpolate(f, [c, c + 3, c + 9], [1, 0.93, 1], CL) : 1;
  const ring = c !== undefined ? interpolate(f, [c, c + 16], [0, 1], CL) : 1;
  return <span style={{position: 'relative', display: 'inline-block', font: `600 ${20 * S}px Inter, system-ui`, padding: `${10 * S}px ${18 * S}px`, borderRadius: 12 * S,
    border: `${S}px solid #cbd5e1`, background: '#f8fafc', color: '#0f172a', transform: `scale(${press})`, whiteSpace: 'nowrap'}}>
    {children}
    {c !== undefined && ring < 1 && <span style={{position: 'absolute', left: '50%', top: '50%', width: 30 + ring * 120, height: 30 + ring * 120,
      marginLeft: -(15 + ring * 60), marginTop: -(15 + ring * 60), borderRadius: '50%', border: `4px solid rgba(79,140,255,${1 - ring})`}} />}
  </span>;
};

/** Developer console: lines appear at frames. */
export type LogLine = {t: string; at: number; dim?: boolean; kind?: 'log' | 'obj' | 'err'};
export const Console: React.FC<{at: number; x?: number; y?: number; w?: number; h?: number; lines: LogLine[]; clearAt?: number[]; count?: boolean; title?: string; out?: number}> = ({
  at, x = 1160, y = 150, w = 640, h = 760, lines, clearAt = [], count = true, title = 'Console', out,
}) => {
  const f = useCurrentFrame();
  const p = useOn(at, 24);
  const o = out !== undefined ? 1 - fade(f, out) : 1;
  const cleared = Math.max(-1, ...clearAt.filter((c) => f >= c));
  const vis = lines.filter((l) => f >= l.at && l.at >= cleared);
  const maxRows = Math.floor((h - 120) / 46);
  const shown = vis.slice(-maxRows);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, overflow: 'hidden', background: 'rgba(14,16,22,0.96)',
      border: '1px solid rgba(255,255,255,0.12)', opacity: p * o, transform: `translateY(${(1 - p) * 24}px)`, boxShadow: '0 40px 90px -30px #000'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 22px', borderBottom: '1px solid rgba(255,255,255,0.08)', fontSize: 26, color: C.dim}}>
        <span>{title}</span>
        {count && <span style={{fontFamily: MONO, fontSize: 26, color: vis.length ? C.amber : C.faint, fontWeight: 700}}>{vis.length} {vis.length === 1 ? 'log' : 'logs'}</span>}
      </div>
      <div style={{padding: '10px 0'}}>
        {shown.map((l, i) => {
          const a = fade(f, l.at, 5);
          return <div key={`${l.at}-${i}`} style={{fontFamily: MONO, fontSize: 28, padding: '6px 22px', borderBottom: '1px solid rgba(255,255,255,0.05)',
            color: l.kind === 'err' ? C.rose : l.dim ? '#6B7385' : '#E6E9F2', opacity: a, whiteSpace: 'pre'}}>{l.t}</div>;
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ stations (draft-and-send analogy, three steps) */
export const Station: React.FC<{at: number; x: number; y: number; icon: string; label: string; sub?: string; accent: string; lit?: number; out?: number; w?: number}> = ({
  at, x, y, icon, label, sub, accent, lit, out, w = 460,
}) => {
  const f = useCurrentFrame();
  const p = useOn(at);
  const l = lit !== undefined ? fade(f, lit) : 0;
  const o = out !== undefined ? 1 - fade(f, out) : 1;
  return <div style={{position: 'absolute', left: x, top: y, width: w, padding: '34px 30px', boxSizing: 'border-box', borderRadius: 26, textAlign: 'center', ...glass(`${accent}${l ? 'aa' : '44'}`),
    opacity: p * o, transform: `translateY(${(1 - p) * 20}px) scale(${1 + 0.04 * l})`, boxShadow: l ? `0 0 60px -16px ${accent}` : undefined}}>
    <div style={{fontSize: 110}}>{icon}</div>
    <div style={{marginTop: 8, fontSize: 48, fontWeight: 800, color: l ? accent : C.text}}>{label}</div>
    {sub && <div style={{marginTop: 8, fontSize: 30, color: '#C9CFDC'}}>{sub}</div>}
  </div>;
};
export const Arrow: React.FC<{at: number; x: number; y: number; w?: number; color?: string; label?: string; rot?: number; out?: number}> = ({at, x, y, w = 120, color = C.dim, label, rot = 0, out}) => {
  const f = useCurrentFrame();
  const p = useOn(at);
  const o = out !== undefined ? 1 - fade(f, out) : 1;
  return <div style={{position: 'absolute', left: x, top: y, width: w, opacity: p * o, transform: `rotate(${rot}deg)`, transformOrigin: 'left center'}}>
    <div style={{height: 4, width: w * p, background: color, borderRadius: 2}} />
    <div style={{position: 'absolute', right: -2, top: -10, width: 0, height: 0, borderTop: '12px solid transparent', borderBottom: '12px solid transparent', borderLeft: `18px solid ${color}`, opacity: p}} />
    {label && <div style={{position: 'absolute', top: 14, left: -40, width: w + 80, textAlign: 'center', fontSize: 30, color: C.dim}}>{label}</div>}
  </div>;
};

/* ------------------------------------------------------------------ big counters */
export const Counter: React.FC<{at: number; x: number; y: number; n: React.ReactNode; label: string; accent: string; w?: number}> = ({at, x, y, n, label, accent, w = 460}) => {
  const p = useOn(at);
  return <div style={{position: 'absolute', left: x, top: y, width: w, padding: '30px 20px', boxSizing: 'border-box', textAlign: 'center', borderRadius: 26, ...glass(`${accent}66`),
    opacity: p, transform: `scale(${0.85 + 0.15 * p})`}}>
    <div style={{fontSize: 150, fontWeight: 850, color: accent, lineHeight: 1}}>{n}</div>
    <div style={{marginTop: 10, fontSize: 36, fontWeight: 650}}>{label}</div>
  </div>;
};

/** Cross-out overlay for a wrong idea. */
export const Strike: React.FC<{at: number; x: number; y: number; w: number}> = ({at, x, y, w}) => {
  const p = useOn(at);
  return <div style={{position: 'absolute', left: x, top: y, width: w * p, height: 6, background: C.red, borderRadius: 3, transform: 'rotate(-3deg)'}} />;
};

/** Interview-corner card: question, a pause, then "my answer" lines (moved from V01 scenes_c). */
/** `layout` is optional (V02+): answer panel top/height, answer text size and line step. Unset = V01's layout. */
export const Interview: React.FC<{n: string; q: string; qAt: number; pauseAt: number; ansAt: number; answer: {t: string; at: number}[];
  layout?: {y: number; h: number; size: number; step: number}}> = ({n, q, qAt, pauseAt, ansAt, answer, layout}) => {
  const f = useCurrentFrame();
  const L = layout ?? {y: 380, h: 400, size: 36, step: 110};
  return <>
    <Pill at={qAt} x={120} y={70} accent={C.cyan} size={26}>INTERVIEW CORNER · {n}</Pill>
    <Big at={qAt} y={150} size={58}>{q}</Big>
    {f >= pauseAt && f < ansAt && <Pause at={pauseAt} y={layout ? L.y + (L.h - 120) / 2 : undefined} />}
    {f >= ansAt && <Panel at={ansAt} x={120} y={L.y} w={1680} h={L.h} accent={C.green} pad={34}>
      <div style={{fontSize: 26, letterSpacing: 4, color: C.green, fontWeight: 700}}>MY ANSWER</div>
      {answer.map((a, i) => <Txt key={i} at={a.at} x={34} y={70 + i * L.step} w={1600} size={L.size} color={C.text}>{a.t}</Txt>)}
    </Panel>}
  </>;
};

export {C, MONO, FONT, Icon};
