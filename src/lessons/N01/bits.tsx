/**
 * N01's small drawn pieces: a search box, a results list, a spinner, a server box, the cache drawer (D9: a white-outline
 * cylinder with the word "cache", no new colour), a request dot on a lane, a phone, a keyboard and a few icons.
 */
import React from 'react';
import {FONT, MONO, LANE, SYS, FOCUS_RING} from '../../system';

export const RESULTS = ['apple pie', 'apple juice', 'apple tree', 'apple cake'];

/** A search input with typed text and a caret. */
export const SearchBox: React.FC<{x: number; y: number; w: number; h?: number; text: string; o?: number; f: number; caret?: boolean; focus?: boolean; size?: number}> = ({x, y, w, h = 100, text, o = 1, f, caret = true, focus, size = 44}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, borderRadius: 18, border: '3px solid rgba(255,255,255,0.7)', background: 'rgba(255,255,255,0.05)',
      boxSizing: 'border-box', display: 'flex', alignItems: 'center', padding: '0 28px', gap: 20, boxShadow: focus ? FOCUS_RING : undefined}}>
      <svg width={36} height={36} viewBox="0 0 36 36" style={{flex: 'none'}}>
        <circle cx={15} cy={15} r={10} fill="none" stroke={SYS.dim} strokeWidth={4} />
        <path d="M23 23 L32 32" stroke={SYS.dim} strokeWidth={4} strokeLinecap="round" />
      </svg>
      <span style={{fontFamily: FONT, fontSize: size, fontWeight: 600, color: SYS.text, whiteSpace: 'nowrap'}}>{text}</span>
      {caret ? <span style={{width: 3, height: size * 1.05, background: '#FFFFFF', marginLeft: -16, opacity: Math.floor(f / 15) % 2 ? 0 : 1}} /> : null}
    </div>
  ) : null;

/** The results list under a search box: rows appear one after another from `p` 0 → 1; `dim` greys them (old results). */
export const ResultsList: React.FC<{x: number; y: number; w: number; rows: string[]; p: number; dim?: number; rowH?: number; focusRow?: number | null; size?: number}> = ({x, y, w, rows, p, dim = 0, rowH = 80, focusRow = null, size = 38}) =>
  p > 0 ? (
    <div style={{position: 'absolute', left: x, top: y, width: w, borderRadius: 18, background: 'rgba(255,255,255,0.04)', border: '2px solid rgba(255,255,255,0.18)', overflow: 'hidden', opacity: 1 - 0.55 * dim}}>
      {rows.map((r, i) => {
        const q = Math.max(0, Math.min(1, p * rows.length - i));
        return (
          <div key={i} style={{height: rowH, display: 'flex', alignItems: 'center', padding: '0 28px', fontFamily: FONT, fontSize: size, color: SYS.text, opacity: q,
            borderTop: i ? '1px solid rgba(255,255,255,0.10)' : undefined, boxShadow: focusRow === i ? 'inset 0 0 0 4px #FFFFFF' : undefined, background: focusRow === i ? 'rgba(255,255,255,0.10)' : undefined}}>{r}</div>
        );
      })}
    </div>
  ) : null;

/** A small turning circle. */
export const Spinner: React.FC<{x: number; y: number; f: number; o: number; r?: number}> = ({x, y, f, o, r = 34}) =>
  o > 0 ? (
    <svg style={{position: 'absolute', left: x - r - 6, top: y - r - 6, opacity: o}} width={2 * r + 12} height={2 * r + 12}>
      <circle cx={r + 6} cy={r + 6} r={r} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={8} />
      <circle cx={r + 6} cy={r + 6} r={r} fill="none" stroke={LANE.wait} strokeWidth={8} strokeLinecap="round" strokeDasharray={`${r * 1.6} ${r * 10}`}
        transform={`rotate(${(f * 12) % 360} ${r + 6} ${r + 6})`} />
    </svg>
  ) : null;

/** A server box (blue = server). */
export const ServerBox: React.FC<{x: number; y: number; w: number; h: number; o?: number; name?: string; focus?: boolean; glow?: number}> = ({x, y, w, h, o = 1, name = 'server', focus, glow = 0}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, borderRadius: 18, border: `4px solid ${LANE.server}`, background: `${LANE.server}1F`, boxSizing: 'border-box',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, boxShadow: focus ? FOCUS_RING : glow > 0 ? `0 0 ${40 * glow}px ${10 * glow}px ${LANE.server}66` : undefined}}>
      <svg width={64} height={56} viewBox="0 0 64 56">
        {[0, 1, 2].map((k) => <rect key={k} x={4} y={4 + k * 18} width={56} height={14} rx={4} fill="none" stroke={LANE.server} strokeWidth={3} />)}
        {[0, 1, 2].map((k) => <circle key={k} cx={50} cy={11 + k * 18} r={2.5} fill={LANE.server} />)}
      </svg>
      <div style={{fontFamily: FONT, fontSize: 38, fontWeight: 700, color: SYS.text}}>{name}</div>
    </div>
  ) : null;

/** D9: the cache is a drawer drawn as a white-outline cylinder with the word "cache" (no new colour). Rows inside are entries. */
export const CacheDrawer: React.FC<{x: number; y: number; w: number; h: number; o?: number; focus?: boolean; rows?: {text: string; o: number; amber?: number}[]; name?: string}> = ({x, y, w, h, o = 1, focus, rows = [], name = 'cache'}) => {
  if (o <= 0) return null;
  const e = 26;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: o}}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={w} height={h}>
        <path d={`M2 ${e} L2 ${h - e} A${w / 2 - 2} ${e} 0 0 0 ${w - 2} ${h - e} L${w - 2} ${e}`} fill="rgba(255,255,255,0.05)" stroke="#FFFFFF" strokeWidth={3} />
        <ellipse cx={w / 2} cy={e} rx={w / 2 - 2} ry={e - 2} fill="rgba(255,255,255,0.08)" stroke="#FFFFFF" strokeWidth={3} />
      </svg>
      {focus ? <div style={{position: 'absolute', left: -6, top: -6, width: w + 12, height: h + 12, borderRadius: 30, boxShadow: FOCUS_RING}} /> : null}
      <div style={{position: 'absolute', left: 0, right: 0, top: e * 2 + 4, textAlign: 'center', fontFamily: FONT, fontSize: 38, fontWeight: 700, color: SYS.text}}>{name}</div>
      {rows.map((r, i) => r.o > 0 ? (
        <div key={i} style={{position: 'absolute', left: 24, right: 24, top: e * 2 + 64 + i * 58, height: 48, borderRadius: 10, opacity: r.o, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: MONO, fontSize: 28, color: SYS.text, background: 'rgba(255,255,255,0.08)', border: `2px solid ${(r.amber ?? 0) > 0.5 ? LANE.wait : 'rgba(255,255,255,0.3)'}`}}>{r.text}</div>
      ) : null)}
    </div>
  );
};

/** A request dot travelling from a to b as t goes 0 → 1 (amber = in flight), with a fading trail line. */
export const Flight: React.FC<{a: [number, number]; b: [number, number]; t: number; color?: string; o?: number; r?: number; word?: string}> = ({a, b, t, color = LANE.wait, o = 1, r = 16, word}) => {
  if (t <= 0 || o <= 0) return null;
  const k = Math.min(1, t);
  const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        <line x1={a[0]} y1={a[1]} x2={x} y2={y} stroke={color} strokeWidth={4} opacity={0.45} strokeLinecap="round" />
        {k >= 1 ? <polygon points={`${b[0]},${b[1]} ${b[0] - 20 * Math.sign(b[0] - a[0] || 1)},${b[1] - 10} ${b[0] - 20 * Math.sign(b[0] - a[0] || 1)},${b[1] + 10}`} fill={color} opacity={0.7} /> : null}
      </svg>
      {k < 1 ? <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: r, background: color, boxShadow: `0 0 16px 3px ${color}77`}} /> : null}
      {word && k < 1 ? <div style={{position: 'absolute', left: x, top: y - r - 44, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 28, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap'}}>{word}</div> : null}
    </div>
  );
};

/** A phone outline (green = client) with a screen area for children. */
export const PhoneShell: React.FC<{x: number; y: number; w: number; h: number; o?: number; children?: React.ReactNode; focus?: boolean}> = ({x, y, w, h, o = 1, children, focus}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, borderRadius: 44, border: `5px solid ${LANE.client}`, background: '#0F131B', boxSizing: 'border-box', boxShadow: focus ? FOCUS_RING : undefined}}>
      <div style={{position: 'absolute', left: '50%', top: 14, width: 90, height: 12, marginLeft: -45, borderRadius: 6, background: 'rgba(255,255,255,0.25)'}} />
      <div style={{position: 'absolute', left: 18, right: 18, top: 44, bottom: 30, borderRadius: 18, overflow: 'hidden'}}>{children}</div>
    </div>
  ) : null;

/** A keyboard (accessibility: keyboard only). */
export const KeyboardIcon: React.FC<{x: number; y: number; s?: number; o?: number; arrows?: number /* lights the down arrow */}> = ({x, y, s = 1, o = 1, arrows = 0}) =>
  o > 0 ? (
    <svg style={{position: 'absolute', left: x, top: y, opacity: o, overflow: 'visible'}} width={200 * s} height={110 * s} viewBox="0 0 200 110">
      <rect x={3} y={3} width={194} height={104} rx={14} fill="rgba(255,255,255,0.05)" stroke="#FFFFFF" strokeWidth={4} />
      {[0, 1, 2].map((r) => [0, 1, 2, 3, 4, 5].map((c) => <rect key={`${r}${c}`} x={16 + c * 29} y={14 + r * 24} width={22} height={18} rx={4} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={2.5} />))}
      <rect x={48} y={86} width={70} height={14} rx={4} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={2.5} />
      <path d="M150 84 L160 98 L170 84 Z" fill={arrows > 0.5 ? '#FFFFFF' : 'none'} stroke="#FFFFFF" strokeWidth={2.5} />
    </svg>
  ) : null;

/** A mouse with a red line through it (no mouse). */
export const NoMouseIcon: React.FC<{x: number; y: number; o?: number}> = ({x, y, o = 1}) =>
  o > 0 ? (
    <svg style={{position: 'absolute', left: x, top: y, opacity: o}} width={90} height={110} viewBox="0 0 90 110">
      <rect x={18} y={8} width={54} height={90} rx={27} fill="none" stroke="#FFFFFF" strokeWidth={4} />
      <path d="M45 8 V40" stroke="#FFFFFF" strokeWidth={4} />
      <path d="M8 100 L82 10" stroke={LANE.error} strokeWidth={7} strokeLinecap="round" />
    </svg>
  ) : null;

/** A speaker (a screen reader reads aloud). */
export const SpeakerIcon: React.FC<{x: number; y: number; o?: number}> = ({x, y, o = 1}) =>
  o > 0 ? (
    <svg style={{position: 'absolute', left: x, top: y, opacity: o}} width={100} height={80} viewBox="0 0 100 80">
      <path d="M8 28 H26 L48 10 V70 L26 52 H8 Z" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinejoin="round" />
      <path d="M62 26 Q72 40 62 54" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
      <path d="M74 16 Q92 40 74 64" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
    </svg>
  ) : null;

/** A wavy network line from a to b (thin = slow); `cut` 0 → 1 opens a red gap in the middle (the network stops). */
export const WavyLine: React.FC<{a: [number, number]; b: [number, number]; p: number; cut?: number; color?: string; o?: number}> = ({a, b, p, cut = 0, color = 'rgba(255,255,255,0.7)', o = 1}) => {
  if (p <= 0 || o <= 0) return null;
  const n = 60, segs: string[][] = [[]];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;
  for (let i = 0; i <= n * p; i++) {
    const t = i / n;
    if (cut > 0 && Math.abs(t - 0.5) < 0.12 * cut) {
      if (segs[segs.length - 1].length) segs.push([]);
      continue;
    }
    const w = Math.sin(t * Math.PI * 10) * 12;
    segs[segs.length - 1].push(`${(a[0] + ux * len * t - uy * w).toFixed(1)} ${(a[1] + uy * len * t + ux * w).toFixed(1)}`);
  }
  const d = segs.filter((s) => s.length > 1).map((s) => 'M' + s.join(' L')).join(' ');
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o}} width={1} height={1}>
      <path d={d} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" />
      {cut > 0.3 ? <path d={`M${(a[0] + b[0]) / 2 - 18} ${(a[1] + b[1]) / 2 - 18} L${(a[0] + b[0]) / 2 + 18} ${(a[1] + b[1]) / 2 + 18} M${(a[0] + b[0]) / 2 + 18} ${(a[1] + b[1]) / 2 - 18} L${(a[0] + b[0]) / 2 - 18} ${(a[1] + b[1]) / 2 + 18}`}
        stroke={LANE.error} strokeWidth={6} strokeLinecap="round" opacity={cut} /> : null}
    </svg>
  );
};

/** A badge ("offline" red / "online" green). */
export const Badge: React.FC<{x: number; y: number; text: string; color: string; o?: number; focus?: boolean}> = ({x, y, text, color, o = 1, focus}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: y, opacity: o, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 30, fontWeight: 700, color: SYS.text, padding: '6px 20px', borderRadius: 30,
      border: `3px solid ${color}`, background: `${color}33`, whiteSpace: 'nowrap', boxShadow: focus ? FOCUS_RING : undefined}}>{text}</div>
  ) : null;
