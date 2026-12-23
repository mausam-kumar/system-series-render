/**
 * Reusable lesson components (nextjs-premium-educator skill).
 * Every visual beat is keyed to a narration cue: useCue('name') returns the scene-local frame at which Whisper
 * heard that phrase (see audio/build_lesson_audio.py -> src/lessons/<ID>/timing.json).
 * Text sizes follow the skill: body >= 32 px, code >= 30 px at 1080p.
 */
import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig, spring} from 'remotion';
import {C, CL, EASE, FONT, MONO, glass, Icon, Scene} from '../theme';

/* ------------------------------------------------------------------ cues */
export type SceneTiming = {id: string; from: number; dur: number; cues: Record<string, number>; sents?: number[]};
const CueCtx = React.createContext<SceneTiming>({id: '', from: 0, dur: 1, cues: {}});

/** Frame (scene-local) where the narration says the cue phrase. Falls back to `fallback` if it was not heard. */
export const useCue = (name: string, fallback = 0) => React.useContext(CueCtx).cues[name] ?? fallback;
export const useSceneDur = () => React.useContext(CueCtx).dur;
/** Scene-local start frames of every narration sentence (index 0 = first sentence). Falls back to an even split of the scene. */
export const useSents = (n = 12): number[] => {
  const ctx = React.useContext(CueCtx);
  if (ctx.sents && ctx.sents.length) return ctx.sents;
  return Array.from({length: n}, (_, i) => Math.round((i * ctx.dur) / n));
};

/** 0→1 spring starting at a frame */
export const useOn = (at: number, dur = 22) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - at, fps, config: {damping: 200}, durationInFrames: dur});
};

/** Renders all scenes of a lesson from its timing.json, each with the fade/blur Scene transition */
export const LessonTrack: React.FC<{timing: {scenes: SceneTiming[]}; scenes: Record<string, React.FC>}> = ({timing, scenes}) => (
  <>
    {timing.scenes.map((s) => {
      const Comp = scenes[s.id];
      return (
        <Sequence key={s.id} from={s.from} durationInFrames={s.dur} name={s.id}>
          <CueCtx.Provider value={s}>
            <Scene dur={s.dur}>{Comp ? <Comp /> : null}</Scene>
          </CueCtx.Provider>
        </Sequence>
      );
    })}
  </>
);

/* ------------------------------------------------------------------ type + layout */
export const Kicker: React.FC<{num: string; label: string; accent?: string}> = ({num, label, accent = C.blue}) => {
  const p = useOn(0);
  return (
    <div style={{position: 'absolute', top: 64, left: 120, display: 'flex', gap: 16, alignItems: 'center', opacity: p,
      fontSize: 22, fontWeight: 600, letterSpacing: 5, color: C.dim}}>
      <span style={{fontFamily: MONO, color: accent, letterSpacing: 1}}>{num}</span>
      <div style={{width: 40 * p, height: 1, background: accent}} />
      <span>{label}</span>
    </div>
  );
};

export const Title: React.FC<{children: React.ReactNode; at?: number; top?: number; size?: number; center?: boolean}> = ({
  children, at = 2, top = 110, size = 60, center,
}) => {
  const p = useOn(at, 26);
  return (
    <div style={{position: 'absolute', top, left: center ? 0 : 120, right: center ? 0 : undefined, textAlign: center ? 'center' : 'left',
      fontSize: size, fontWeight: 700, letterSpacing: -1.5, color: C.text, opacity: p,
      transform: `translateY(${(1 - p) * 24}px)`, filter: `blur(${(1 - p) * 10}px)`}}>
      {children}
    </div>
  );
};

export const Grad: React.FC<{children: React.ReactNode; accent?: string}> = ({children, accent = C.blue}) => (
  <span style={{background: `linear-gradient(120deg, #fff 0%, ${accent} 90%)`, WebkitBackgroundClip: 'text', color: 'transparent'}}>{children}</span>
);

export const Appear: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties; y?: number}> = ({at, children, style, y = 18}) => {
  const p = useOn(at);
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * y}px)`, filter: `blur(${(1 - p) * 8}px)`, ...style}}>{children}</div>;
};

/** A highlight pulse 0→1→0.35 starting at a frame (for focusing a row) */
export const usePulse = (at: number) => {
  const f = useCurrentFrame();
  if (f < at) return 0;
  return interpolate(f, [at, at + 8, at + 40], [0, 1, 0.45], CL);
};

/* ------------------------------------------------------------------ point list */
export const PointList: React.FC<{items: {text: React.ReactNode; at: number; icon?: string; accent?: string}[]; x?: number; y?: number; gap?: number; size?: number}> = ({
  items, x = 120, y = 300, gap = 34, size = 40,
}) => (
  <div style={{position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', gap}}>
    {items.map((it, i) => (
      <Point key={i} {...it} size={size} />
    ))}
  </div>
);

const Point: React.FC<{text: React.ReactNode; at: number; icon?: string; accent?: string; size: number}> = ({text, at, icon = 'check', accent = C.green, size}) => {
  const p = useOn(at);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 22, opacity: p, transform: `translateX(${(1 - p) * -30}px)`}}>
      <div style={{width: size * 1.35, height: size * 1.35, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: `${accent}1F`, border: `1px solid ${accent}66`, boxShadow: `0 0 24px -6px ${accent}`}}>
        <Icon name={icon} size={size * 0.8} color={accent} />
      </div>
      <div style={{fontSize: size, fontWeight: 500, color: C.text}}>{text}</div>
    </div>
  );
};

/* ------------------------------------------------------------------ syntax highlight (tiny, deterministic) */
type Lang = 'tsx' | 'ts' | 'json' | 'sh' | 'css';
const KW = /\b(export|default|function|return|import|from|const|type|let|async|await|true|false)\b/;
const tokenRe = /(\/\/.*$|\/\*.*?\*\/|"[^"]*"|'[^']*'|`[^`]*`|<\/?[A-Za-z][\w.]*|\/?>|\b\d+(?:\.\d+)*\b|\b[A-Za-z_][\w]*(?==)|\b[A-Za-z_][\w]*\b|[{}()[\]])/g;
const tokColor = (t: string, lang: Lang): string => {
  if (t.startsWith('//') || t.startsWith('/*')) return '#5C6370';
  if (/^["'`]/.test(t)) return lang === 'json' ? '#9CDCFE' : '#A5E3A0';
  if (/^<\/?[A-Za-z]/.test(t) || t === '>' || t === '/>') return '#7AB8FF';
  if (/^\d/.test(t)) return '#F5B66E';
  if (KW.test(t) && lang !== 'json') return '#C792EA';
  if (/^[{}()[\]]$/.test(t)) return '#8B93A7';
  return '#E6E9F2';
};
const Highlighted: React.FC<{line: string; lang: Lang}> = ({line, lang}) => {
  if (lang === 'css') {
    const m = line.match(/^(\s*)([\w-]+)(\s*:\s*)(.*?)(;?)$/);
    if (m && !line.trim().startsWith('.')) {
      return <><span>{m[1]}</span><span style={{color: '#7FD8E8'}}>{m[2]}</span><span style={{color: '#8B93A7'}}>{m[3]}</span>
        <span style={{color: m[4].startsWith('#') || /^\d/.test(m[4]) ? '#F5B66E' : '#A5E3A0'}}>{m[4]}</span><span style={{color: '#8B93A7'}}>{m[5]}</span></>;
    }
    return <span style={{color: line.trim().startsWith('.') ? '#F0C674' : '#8B93A7'}}>{line}</span>;
  }
  if (lang === 'sh') {
    return <span>{line.startsWith('$') ? <><span style={{color: C.green}}>$</span><span style={{color: '#E6E9F2'}}>{line.slice(1)}</span></> : line}</span>;
  }
  const parts: React.ReactNode[] = [];
  let last = 0;
  line.replace(tokenRe, (m, _g, idx: number) => {
    if (idx > last) parts.push(<span key={last}>{line.slice(last, idx)}</span>);
    // JSON: value strings green, key strings blue
    let color = tokColor(m, lang);
    if (lang === 'json' && m.startsWith('"') && !/:\s*$/.test(line.slice(idx + m.length, idx + m.length + 2))) color = '#A5E3A0';
    if (/^\w+$/.test(m) && line[idx + m.length] === '=') color = '#F0A8D0';
    parts.push(<span key={idx} style={{color}}>{m}</span>);
    last = idx + m.length;
    return m;
  });
  if (last < line.length) parts.push(<span key={last}>{line.slice(last)}</span>);
  return <>{parts}</>;
};

/** Code panel: filename tab, line numbers, per-line reveal and focus */
export const CodePanel: React.FC<{
  file: string; code: string; lang?: Lang; x: number; y: number; w: number; at?: number;
  revealAt?: number[]; focus?: {lines: number[]; at: number}[]; size?: number; accent?: string; startLine?: number;
}> = ({file, code, lang = 'tsx', x, y, w, at = 0, revealAt, focus = [], size = 30, accent = C.blue, startLine = 1}) => {
  const f = useCurrentFrame();
  const p = useOn(at, 24);
  const lines = code.replace(/\n$/, '').split('\n');
  const activeFocus = focus.filter((fc) => f >= fc.at).slice(-1)[0];
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, ...glass(accent + '44'), borderRadius: 18, overflow: 'hidden',
      opacity: p, transform: `translateY(${(1 - p) * 24}px)`, filter: `blur(${(1 - p) * 8}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '14px 22px', borderBottom: '1px solid rgba(255,255,255,0.08)',
        fontFamily: MONO, fontSize: 24, color: C.dim}}>
        <div style={{display: 'flex', gap: 8}}>{['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 12, height: 12, borderRadius: 6, background: c, opacity: 0.8}} />)}</div>
        <span style={{marginLeft: 10, color: '#C9CFDC'}}>{file}</span>
      </div>
      <div style={{padding: '18px 0', fontFamily: MONO, fontSize: size, lineHeight: 1.5, fontVariantLigatures: 'none'}}>
        {lines.map((ln, i) => {
          const r = revealAt ? interpolate(f, [revealAt[i] ?? 0, (revealAt[i] ?? 0) + 10], [0, 1], CL) : 1;
          const focused = activeFocus ? activeFocus.lines.includes(i + startLine) : true;
          const fp = activeFocus ? interpolate(f, [activeFocus.at, activeFocus.at + 10], [0, 1], CL) : 0;
          const dim = activeFocus && !focused ? 1 - 0.65 * fp : 1;
          return (
            <div key={i} style={{display: 'flex', opacity: r * dim, transform: `translateX(${(1 - r) * -14}px)`,
              background: activeFocus && focused ? `rgba(79,140,255,${0.12 * fp})` : undefined,
              borderLeft: `3px solid ${activeFocus && focused ? `rgba(79,140,255,${fp})` : 'transparent'}`}}>
              <span style={{width: 64, textAlign: 'right', paddingRight: 22, color: '#4A5163', userSelect: 'none'}}>{i + startLine}</span>
              <span style={{whiteSpace: 'pre', color: '#E6E9F2'}}><Highlighted line={ln} lang={lang} /></span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Terminal: lines appear at frames; commands type themselves; rows can be highlighted */
export type TermLine = {text: string; at: number; kind?: 'cmd' | 'out' | 'ok' | 'err' | 'dim' | 'warn'; hi?: number; label?: string};
export const TerminalPanel: React.FC<{lines: TermLine[]; x: number; y: number; w: number; title?: string; at?: number; size?: number; h?: number}> = ({
  lines, x, y, w, title = 'Terminal', at = 0, size = 28, h,
}) => {
  const f = useCurrentFrame();
  const p = useOn(at, 24);
  const color = (k?: TermLine['kind']) =>
    k === 'ok' ? C.green : k === 'err' ? C.rose : k === 'warn' ? C.amber : k === 'dim' ? '#6B7385' : k === 'cmd' ? '#F4F6FB' : '#C9CFDC';
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, ...glass('#ffffff22'), background: 'rgba(8,10,15,0.9)', borderRadius: 18,
      overflow: 'hidden', opacity: p, transform: `translateY(${(1 - p) * 24}px)`, filter: `blur(${(1 - p) * 8}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '14px 22px', borderBottom: '1px solid rgba(255,255,255,0.08)',
        fontFamily: MONO, fontSize: 22, color: C.dim}}>
        <div style={{display: 'flex', gap: 8}}>{['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 12, height: 12, borderRadius: 6, background: c, opacity: 0.8}} />)}</div>
        <span style={{marginLeft: 10}}>{title}</span>
      </div>
      <div style={{padding: '18px 26px', fontFamily: MONO, fontSize: size, lineHeight: 1.55, fontVariantLigatures: 'none'}}>
        {lines.map((l, i) => {
          if (f < l.at) return null;
          const typed = l.kind === 'cmd' ? l.text.slice(0, Math.max(0, Math.floor((f - l.at) * 1.6))) : l.text;
          const o = l.kind === 'cmd' ? 1 : interpolate(f, [l.at, l.at + 6], [0, 1], CL);
          const hp = l.hi !== undefined && f >= l.hi ? interpolate(f, [l.hi, l.hi + 8], [0, 1], CL) : 0;
          return (
            <div key={i} style={{position: 'relative', whiteSpace: 'pre', color: color(l.kind), opacity: o, minHeight: size * 1.55,
              background: hp ? `rgba(79,140,255,${0.16 * hp})` : undefined, borderRadius: 6, margin: '0 -10px', padding: '0 10px'}}>
              {l.kind === 'cmd' && <span style={{color: C.green}}>$ </span>}
              {typed}
              {l.kind === 'cmd' && typed.length < l.text.length && <span style={{background: '#F4F6FB', marginLeft: 2}}> </span>}
              {l.label && hp > 0 && (
                <span style={{position: 'absolute', right: 10, top: 0, fontFamily: FONT, fontSize: size * 0.85, fontWeight: 600,
                  color: C.blue, opacity: hp}}>← {l.label}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Browser window with a real screenshot; optional crossfade to a second screenshot at `swapAt` */
export const BrowserMock: React.FC<{src: string; src2?: string; swapAt?: number; x: number; y: number; w: number; url?: string; at?: number; crop?: number}> = ({
  src, src2, swapAt = 0, x, y, w, url = 'localhost:3000', at = 0, crop = 1,
}) => {
  const f = useCurrentFrame();
  const p = useOn(at, 24);
  const s = src2 ? interpolate(f, [swapAt, swapAt + 10], [0, 1], CL) : 0;
  const h = (w * 800) / 1280 * crop;
  const flash = src2 ? interpolate(f, [swapAt, swapAt + 4, swapAt + 22], [0, 1, 0], CL) : 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, ...glass('#4F8CFF44'), borderRadius: 18, overflow: 'hidden',
      opacity: p, transform: `translateY(${(1 - p) * 24}px) scale(${0.96 + 0.04 * p})`, boxShadow: `0 0 0 ${flash * 4}px ${C.green}88, 0 40px 90px -30px #000`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '12px 18px', background: 'rgba(20,23,32,0.95)'}}>
        <div style={{display: 'flex', gap: 8}}>{['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 12, height: 12, borderRadius: 6, background: c, opacity: 0.8}} />)}</div>
        <div style={{flex: 1, marginLeft: 12, padding: '6px 16px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', fontFamily: MONO, fontSize: 22, color: '#C9CFDC'}}>
          {url}
        </div>
      </div>
      <div style={{position: 'relative', width: w, height: h, overflow: 'hidden', background: '#fff'}}>
        <Img src={staticFile(src)} style={{position: 'absolute', width: w, top: 0, opacity: 1 - s}} />
        {src2 && <Img src={staticFile(src2)} style={{position: 'absolute', width: w, top: 0, opacity: s}} />}
      </div>
    </div>
  );
};

/** Prediction / question card */
export const QuestionCard: React.FC<{q: string; at: number; x?: number; y?: number; w?: number; accent?: string; hint?: string; hintAt?: number}> = ({
  q, at, x = 960, y = 540, w = 1100, accent = C.amber, hint, hintAt = 99999,
}) => {
  const p = useOn(at);
  const hp = useOn(hintAt);
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, padding: '36px 44px', ...glass(accent + '55'), borderRadius: 22,
      opacity: p, transform: `translateY(${(1 - p) * 20}px)`, textAlign: 'center'}}>
      <div style={{fontSize: 24, letterSpacing: 4, fontWeight: 700, color: accent}}>PREDICT</div>
      <div style={{marginTop: 14, fontSize: 44, fontWeight: 650, color: C.text, lineHeight: 1.25}}>{q}</div>
      {hint && <div style={{marginTop: 18, fontSize: 34, color: C.dim, opacity: hp}}>{hint}</div>}
    </div>
  );
};

/** Recap grid of takeaways */
export const RecapGrid: React.FC<{items: {k: string; v: string; at: number; icon: string; accent: string}[]; y?: number}> = ({items, y = 250}) => (
  <div style={{position: 'absolute', top: y, left: 120, right: 120, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28}}>
    {items.map((it, i) => (
      <RecapItem key={i} {...it} />
    ))}
  </div>
);
const RecapItem: React.FC<{k: string; v: string; at: number; icon: string; accent: string}> = ({k, v, at, icon, accent}) => {
  const p = useOn(at);
  return (
    <div style={{display: 'flex', gap: 24, alignItems: 'center', padding: '28px 32px', ...glass(accent + '44'), borderRadius: 20, opacity: p,
      transform: `translateY(${(1 - p) * 20}px)`}}>
      <div style={{width: 64, height: 64, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${accent}22`,
        border: `1px solid ${accent}66`, flexShrink: 0}}>
        <Icon name={icon} size={36} color={accent} />
      </div>
      <div>
        <div style={{fontFamily: MONO, fontSize: 32, color: accent}}>{k}</div>
        <div style={{fontSize: 32, color: C.text, marginTop: 4}}>{v}</div>
      </div>
    </div>
  );
};

/** Thin progress bar at the very bottom of the video (chapter feel) */
export const Progress: React.FC<{total: number}> = ({total}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, bottom: 0, height: 4, width: `${(f / total) * 100}%`,
        background: `linear-gradient(90deg, ${C.blue}, ${C.violet})`, opacity: 0.8}} />
    </AbsoluteFill>
  );
};

export {EASE};

/** Project file tree. Each entry: path with "/" depth, optional group key; groups highlight at cue frames. */
export const FileTree: React.FC<{entries: {path: string; group?: string; dim?: boolean}[]; x: number; y: number; at?: number;
  groups?: Record<string, {at: number; color: string; note?: string}>; size?: number; w?: number}> = ({entries, x, y, at = 0, groups = {}, size = 30, w = 620}) => {
  const f = useCurrentFrame();
  const p = useOn(at, 24);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, padding: '22px 26px', ...glass('#ffffff22'), borderRadius: 18, opacity: p,
      transform: `translateY(${(1 - p) * 20}px)`, fontFamily: MONO, fontSize: size, lineHeight: 1.5}}>
      {entries.map((e, i) => {
        const parts = e.path.replace(/\/$/, '').split('/');
        const depth = parts.length - 1;
        const isDir = e.path.endsWith('/');
        const g = e.group ? groups[e.group] : undefined;
        const gp = g && f >= g.at ? interpolate(f, [g.at, g.at + 8], [0, 1], CL) : 0;
        return (
          <div key={i} style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 12, paddingLeft: depth * 34, borderRadius: 8,
            margin: '0 -10px', padding: `0 10px 0 ${10 + depth * 34}px`, background: gp ? `${g!.color}${Math.round(0x30 * gp).toString(16).padStart(2, '0')}` : undefined,
            color: e.dim ? '#6B7385' : isDir ? '#E6E9F2' : '#C9CFDC'}}>
            <Icon name={isDir ? 'folder' : 'file'} size={size * 0.85} color={gp ? g!.color : isDir ? C.blue : '#6B7385'} />
            <span>{parts[parts.length - 1]}{isDir ? '/' : ''}</span>
            {g?.note && gp > 0 && e === entries.find((x) => x.group === e.group) && (
              <span style={{position: 'absolute', left: w - 10, whiteSpace: 'nowrap', fontFamily: FONT, fontSize: size, fontWeight: 600, color: g.color, opacity: gp}}>
                ← {g.note}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** Browser window showing a zoomed region of a real 1280x800 screenshot; optional swap to further screenshots at frames */
export const ZoomBrowser: React.FC<{shots: {src: string; at: number}[]; x: number; y: number; w: number; at?: number;
  view: {x: number; y: number; w: number; h: number}; url?: string; marks?: {x: number; y: number; w: number; h: number; at: number; until?: number; color?: string}[];
  natural?: number}> = ({
  shots, x, y, w, at = 0, view, url = 'localhost:3000', marks = [], natural = 1280,
}) => {
  const f = useCurrentFrame();
  const p = useOn(at, 24);
  const scale = w / view.w;
  const h = view.h * scale;
  const lastSwap = shots.filter((s) => f >= s.at).slice(-1)[0];
  const flash = lastSwap && lastSwap.at > 0 ? interpolate(f, [lastSwap.at, lastSwap.at + 4, lastSwap.at + 24], [0, 1, 0], CL) : 0;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, ...glass('#4F8CFF44'), borderRadius: 18, overflow: 'hidden', opacity: p,
      transform: `translateY(${(1 - p) * 24}px) scale(${0.96 + 0.04 * p})`, boxShadow: `0 0 0 ${flash * 5}px ${C.green}99, 0 40px 90px -30px #000`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '12px 18px', background: 'rgba(20,23,32,0.95)'}}>
        <div style={{display: 'flex', gap: 8}}>{['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 12, height: 12, borderRadius: 6, background: c, opacity: 0.8}} />)}</div>
        <div style={{flex: 1, marginLeft: 12, padding: '6px 16px', borderRadius: 8, background: 'rgba(255,255,255,0.06)', fontFamily: MONO, fontSize: 24, color: '#C9CFDC'}}>{url}</div>
      </div>
      <div style={{position: 'relative', width: w, height: h, overflow: 'hidden', background: '#fff'}}>
        {shots.map((s, i) => {
          const o = i === 0 ? 1 : interpolate(f, [s.at, s.at + 10], [0, 1], CL);
          const next = shots[i + 1];
          const out = next ? interpolate(f, [next.at + 10, next.at + 11], [1, 0], CL) : 1;
          return <Img key={i} src={staticFile(s.src)} style={{position: 'absolute', width: natural * scale, left: -view.x * scale, top: -view.y * scale, opacity: o * out}} />;
        })}
        {marks.map((m, i) => {
          const mp = f >= m.at && f <= (m.until ?? 1e9) ? interpolate(f, [m.at, m.at + 8], [0, 1], CL) : 0;
          return <div key={i} style={{position: 'absolute', left: (m.x - view.x) * scale - 8, top: (m.y - view.y) * scale - 8, width: m.w * scale + 16,
            height: m.h * scale + 16, borderRadius: 12, border: `3px solid ${m.color ?? C.green}`, boxShadow: `0 0 24px ${m.color ?? C.green}`, opacity: mp}} />;
        })}
      </div>
    </div>
  );
};

/**
 * "Quick concept" scene: a short, plain-language overview of a tool or idea the first time it appears.
 * Cues (from script.json): def, like, example, where. Tracked in lessons/CONCEPTS.md so each concept is taught once.
 */
export type ConceptSpec = {
  term: string; icon: string; accent: string; def: React.ReactNode; like: React.ReactNode;
  example?: string; exampleFile?: string; lang?: Lang; where?: string[]; recall?: string;
};
export const conceptScene = (c: ConceptSpec): React.FC => () => {
  const def = useCue('def', 20);
  const like = useCue('like', def + 60);
  const ex = useCue('example', like + 60);
  const where = useCue('where', ex + 60);
  const tp = useOn(4, 20);
  const dp = useOn(def, 20);
  const lp = useOn(like, 20);
  const wp = useOn(where, 20);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 120, top: 70, display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, letterSpacing: 5,
        fontWeight: 700, color: c.accent, opacity: tp}}>
        <Icon name="bolt" size={26} color={c.accent} /> QUICK CONCEPT{c.recall ? ` · ${c.recall}` : ''}
      </div>
      <div style={{position: 'absolute', left: 120, top: 120, display: 'flex', alignItems: 'center', gap: 26, opacity: tp,
        transform: `translateY(${(1 - tp) * 16}px)`}}>
        <div style={{width: 96, height: 96, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: `${c.accent}22`, border: `1px solid ${c.accent}77`, boxShadow: `0 0 40px -8px ${c.accent}`}}>
          <Icon name={c.icon} size={54} color={c.accent} />
        </div>
        <div style={{fontSize: 76, fontWeight: 750, letterSpacing: -1}}>{c.term}</div>
      </div>
      <div style={{position: 'absolute', left: 120, top: 280, width: c.example ? 820 : 1680, fontSize: 44, lineHeight: 1.35, fontWeight: 550,
        color: C.text, opacity: dp, transform: `translateY(${(1 - dp) * 16}px)`}}>{c.def}</div>
      <div style={{position: 'absolute', left: 120, top: c.example ? 560 : 480, width: c.example ? 820 : 1680, padding: '24px 30px', borderRadius: 18,
        ...glass(c.accent + '55'), fontSize: 34, lineHeight: 1.4, color: '#C9CFDC', opacity: lp, transform: `translateY(${(1 - lp) * 16}px)`}}>
        <span style={{color: c.accent, fontWeight: 700}}>Think of it as: </span>{c.like}
      </div>
      {c.example && (
        <CodePanel file={c.exampleFile ?? 'example'} code={c.example} lang={c.lang ?? 'tsx'} x={1000} y={280} w={820} size={28} at={ex} accent={c.accent} />
      )}
      {c.where && (
        <div style={{position: 'absolute', left: 120, top: 860, display: 'flex', gap: 16, alignItems: 'center', opacity: wp}}>
          <span style={{fontSize: 28, color: C.dim}}>You'll see it in:</span>
          {c.where.map((w) => (
            <span key={w} style={{padding: '8px 20px', borderRadius: 999, fontFamily: MONO, fontSize: 26, background: `${c.accent}1A`,
              border: `1px solid ${c.accent}55`}}>{w}</span>
          ))}
        </div>
      )}
    </AbsoluteFill>
  );
};
