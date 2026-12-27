/**
 * N02's small drawn pieces: tags, a code block with line bands, a tree (DOM / CSSOM / render tree), the news-page mock,
 * a phone, a server box, a file icon, timeline bars and a spinner. ServerBox, PhoneShell and Spinner are copied from N01.
 * Every text sits inside its shape with padding; no size below 28 px.
 */
import React from 'react';
import {FONT, MONO, LANE, SYS, FOCUS_RING} from '../../system';

/** A pill tag. `cx` centres it on x. */
export const Tag: React.FC<{x: number; y: number; text: string; o?: number; color?: string; focus?: boolean; size?: number; cx?: boolean; fill?: boolean; mono?: boolean; strike?: number}> = ({
  x, y, text, o = 1, color = 'rgba(255,255,255,0.6)', focus, size = 36, cx, fill, mono, strike = 0}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: y, opacity: o, transform: cx ? 'translateX(-50%)' : undefined, fontFamily: mono ? MONO : FONT, fontSize: size, fontWeight: 700, color: SYS.text,
      padding: `${Math.round(size * 0.28)}px ${Math.round(size * 0.7)}px`, borderRadius: 14, border: `3px solid ${color}`, background: fill ? `${color}2E` : 'rgba(11,13,18,0.9)', whiteSpace: 'nowrap',
      boxShadow: focus ? FOCUS_RING : undefined}}>
      <span style={{position: 'relative'}}>
        {text}
        {strike > 0 ? <span style={{position: 'absolute', left: -6, right: -6, top: '52%', height: 5, borderRadius: 3, background: LANE.error, transform: `scaleX(${strike})`, transformOrigin: 'left'}} /> : null}
      </span>
    </div>
  ) : null;

/** A part header: "Fix 1" pill + title (top left). */
export const Header: React.FC<{n?: string; title: string; o: number}> = ({n, title, o}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: 80, top: 56, display: 'flex', alignItems: 'center', gap: 26, opacity: o}}>
      {n ? <div style={{fontFamily: FONT, fontSize: 36, fontWeight: 800, color: SYS.desk, background: '#FFFFFF', padding: '6px 22px', borderRadius: 12}}>{n}</div> : null}
      <div style={{fontFamily: FONT, fontSize: 56, fontWeight: 800, color: SYS.text}}>{title}</div>
    </div>
  ) : null;

/** One line of code: text plus optional coloured spans. A band marks the line (white = focus, red = blocker, green = fixed). */
export type CodeLine = {text: string; o?: number; band?: number; bandColor?: string; strike?: number};
export const CodeBlock: React.FC<{x: number; y: number; w: number; lines: CodeLine[]; size?: number; lh?: number; title?: string; o?: number; focus?: boolean}> = ({
  x, y, w, lines, size = 32, lh = 50, title, o = 1, focus}) => {
  if (o <= 0) return null;
  const top = title ? 70 : 28;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: top + lines.length * lh + 28, opacity: o, borderRadius: 22, background: '#10141C', border: '2px solid rgba(255,255,255,0.16)',
      boxSizing: 'border-box', boxShadow: focus ? FOCUS_RING : undefined}}>
      {title ? <div style={{position: 'absolute', left: 30, top: 16, fontFamily: FONT, fontSize: 30, fontWeight: 700, color: SYS.dim}}>{title}</div> : null}
      {lines.map((l, i) => {
        const b = l.band ?? 0;
        const c = l.bandColor ?? '#FFFFFF';
        return (
          <div key={i} style={{position: 'absolute', left: 14, right: 14, top: top + i * lh, height: lh, borderRadius: 10, opacity: l.o ?? 1,
            background: b > 0 ? `${c}${Math.round(0x22 * b).toString(16).padStart(2, '0')}` : undefined, boxShadow: b > 0 ? `inset 0 0 0 3px ${c}` : undefined}}>
            <div style={{position: 'absolute', left: 18, top: 0, height: lh, display: 'flex', alignItems: 'center', fontFamily: MONO, fontSize: size, color: SYS.text, whiteSpace: 'pre'}}>
              <span style={{position: 'relative'}}>
                {l.text}
                {(l.strike ?? 0) > 0 ? <span style={{position: 'absolute', left: -4, right: -4, top: '50%', height: 4, background: LANE.error, transform: `scaleX(${l.strike})`, transformOrigin: 'left'}} /> : null}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** A tree: nodes at given centres, lines from each node to its parent. */
export type TNode = {id: string; label: string; x: number; y: number; parent?: string; o?: number; color?: string; focus?: boolean; strike?: number; sub?: string; dim?: number};
export const NODE_H = 64;
export const nodeW = (n: TNode, size: number) => Math.max(n.label.length, (n.sub ?? '').length * 0.8) * size * 0.62 + 44;
export const Tree: React.FC<{nodes: TNode[]; size?: number; o?: number}> = ({nodes, size = 32, o = 1}) => {
  if (o <= 0) return null;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const h = (n: TNode) => (n.sub ? NODE_H + 40 : NODE_H);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        {nodes.map((n) => {
          const p = n.parent ? byId.get(n.parent) : undefined;
          if (!p) return null;
          const lo = Math.min(n.o ?? 1, p.o ?? 1);
          return lo > 0 ? <path key={n.id} d={`M${p.x} ${p.y + h(p) / 2} C${p.x} ${p.y + h(p) / 2 + 30} ${n.x} ${n.y - h(n) / 2 - 30} ${n.x} ${n.y - h(n) / 2}`} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={3} opacity={lo * (1 - 0.7 * (n.dim ?? 0))} /> : null;
        })}
      </svg>
      {nodes.map((n) => {
        const no = n.o ?? 1;
        if (no <= 0) return null;
        const w = nodeW(n, size);
        const c = n.color ?? 'rgba(255,255,255,0.75)';
        return (
          <div key={n.id} style={{position: 'absolute', left: n.x - w / 2, top: n.y - h(n) / 2, width: w, height: h(n), opacity: no * (1 - 0.7 * (n.dim ?? 0)), borderRadius: 14, boxSizing: 'border-box',
            border: `3px solid ${c}`, background: '#141821', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: n.focus ? FOCUS_RING : undefined}}>
            <div style={{fontFamily: MONO, fontSize: size, fontWeight: 700, color: SYS.text, position: 'relative', whiteSpace: 'nowrap'}}>
              {n.label}
            </div>
            {n.sub ? <div style={{fontFamily: MONO, fontSize: 28, color: SYS.dim, marginTop: 2, whiteSpace: 'nowrap'}}>{n.sub}</div> : null}
            {(n.strike ?? 0) > 0 ? (
              <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={w} height={h(n)}>
                <path d={`M-10 -8 L${(w + 20) * n.strike! - 10} ${(h(n) + 16) * n.strike! - 8}`} stroke={LANE.error} strokeWidth={7} strokeLinecap="round" />
                {n.strike! > 0.99 ? <path d={`M${w + 10} -8 L-10 ${h(n) + 8}`} stroke={LANE.error} strokeWidth={7} strokeLinecap="round" /> : null}
              </svg>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

/**
 * The news page: a heading, an image and lines of text in a page frame.
 * show: 0 = white (nothing painted), 1 = the page. Parts can be set one by one (boxes = outlines only, for layout).
 */
export type PageParts = {head?: number; img?: number; text?: number; boxes?: number; fill?: number; imgSpinner?: number; headFont?: 'none' | 'simple' | 'custom'};
export const NewsPage: React.FC<{x: number; y: number; w: number; h: number; o?: number; parts?: PageParts; frame?: boolean; focus?: boolean; f?: number; label?: string; bg?: string}> = ({
  x, y, w, h, o = 1, parts = {}, frame = true, focus, f = 0, label, bg = '#FFFFFF'}) => {
  if (o <= 0) return null;
  const {head = 0, img = 0, text = 0, boxes = 0, fill = 1, imgSpinner = 0, headFont = 'simple'} = parts;
  const pad = Math.round(w * 0.08);
  const iw = w - 2 * pad;
  const hh = Math.round(h * 0.12), ih = Math.round(h * 0.34);
  const hy = pad, iy = hy + hh + Math.round(h * 0.05), ty = iy + ih + Math.round(h * 0.06);
  const lines = 4, lg = Math.round((h - ty - pad) / lines);
  const outline = (yy: number, hh2: number, o2: number, key: string) => o2 > 0 ? <div key={key} style={{position: 'absolute', left: pad, top: yy, width: iw, height: hh2, border: '3px dashed rgba(255,255,255,0.75)', borderRadius: 8, boxSizing: 'border-box', opacity: o2}} /> : null;
  const headSize = Math.round(hh * 0.72);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, borderRadius: frame ? 18 : 0, background: bg, boxSizing: 'border-box',
      border: frame ? '4px solid rgba(255,255,255,0.85)' : undefined, overflow: 'hidden', boxShadow: focus ? FOCUS_RING : undefined}}>
      {/* boxes (layout): outlines in a dark wash so they read on white */}
      {boxes > 0 ? <div style={{position: 'absolute', inset: 0, background: `rgba(20,24,33,${0.92 * boxes * (1 - fill)})`}} /> : null}
      {outline(hy, hh, boxes * (1 - fill), 'bh')}
      {outline(iy, ih, boxes * (1 - fill), 'bi')}
      {outline(ty, lines * lg - 10, boxes * (1 - fill), 'bt')}
      {/* painted parts */}
      {head > 0 && headFont !== 'none' ? (
        <div style={{position: 'absolute', left: pad, top: hy, height: hh, display: 'flex', alignItems: 'center', opacity: head * fill, fontFamily: headFont === 'custom' ? MONO : FONT,
          fontSize: headSize, fontWeight: headFont === 'custom' ? 700 : 500, color: headFont === 'custom' ? '#B91C1C' : '#111827', letterSpacing: headFont === 'custom' ? -1 : 0, whiteSpace: 'nowrap'}}>Top news</div>
      ) : null}
      {head > 0 && headFont === 'none' ? (
        <div style={{position: 'absolute', left: pad, top: hy + 6, width: iw * 0.7, height: hh - 12, border: '3px dashed rgba(17,24,39,0.25)', borderRadius: 8, boxSizing: 'border-box', opacity: head}} />
      ) : null}
      {img > 0 ? (
        <div style={{position: 'absolute', left: pad, top: iy, width: iw, height: ih, borderRadius: 10, opacity: img * fill, overflow: 'hidden', background: 'linear-gradient(180deg, #7DD3FC 0%, #BAE6FD 60%, #4ADE80 60%, #22C55E 100%)'}}>
          <div style={{position: 'absolute', right: '18%', top: '16%', width: ih * 0.22, height: ih * 0.22, borderRadius: '50%', background: '#FDE047'}} />
        </div>
      ) : null}
      {imgSpinner > 0 ? (
        <div style={{position: 'absolute', left: pad, top: iy, width: iw, height: ih, borderRadius: 10, opacity: imgSpinner, background: '#E5E7EB'}}>
          <svg style={{position: 'absolute', left: iw / 2 - 30, top: ih / 2 - 30}} width={60} height={60}>
            <circle cx={30} cy={30} r={22} fill="none" stroke="#CBD5E1" strokeWidth={7} />
            <circle cx={30} cy={30} r={22} fill="none" stroke="#64748B" strokeWidth={7} strokeLinecap="round" strokeDasharray="34 200" transform={`rotate(${(f * 12) % 360} 30 30)`} />
          </svg>
        </div>
      ) : null}
      {text > 0
        ? [0, 1, 2, 3].map((k) => (
            <div key={k} style={{position: 'absolute', left: pad, top: ty + k * lg, width: iw * (k === 3 ? 0.6 : 1), height: Math.max(8, lg * 0.42), borderRadius: 6, background: '#9CA3AF', opacity: text * fill}} />
          ))
        : null}
      {label ? <div style={{position: 'absolute', left: 0, right: 0, bottom: 14, textAlign: 'center', fontFamily: FONT, fontSize: 28, fontWeight: 700, color: '#6B7280'}}>{label}</div> : null}
    </div>
  );
};

/** A phone outline (green = client) with a screen area for children. */
export const PhoneShell: React.FC<{x: number; y: number; w: number; h: number; o?: number; children?: React.ReactNode; focus?: boolean}> = ({x, y, w, h, o = 1, children, focus}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, borderRadius: 40, border: `5px solid ${LANE.client}`, background: '#0F131B', boxSizing: 'border-box', boxShadow: focus ? FOCUS_RING : undefined}}>
      <div style={{position: 'absolute', left: '50%', top: 12, width: 80, height: 10, marginLeft: -40, borderRadius: 5, background: 'rgba(255,255,255,0.25)'}} />
      <div style={{position: 'absolute', left: 14, right: 14, top: 36, bottom: 24, borderRadius: 16, overflow: 'hidden'}}>{children}</div>
    </div>
  ) : null;

/** A server box (blue = server). */
export const ServerBox: React.FC<{x: number; y: number; w: number; h: number; o?: number; name?: string; focus?: boolean}> = ({x, y, w, h, o = 1, name = 'server', focus}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, borderRadius: 18, border: `4px solid ${LANE.server}`, background: `${LANE.server}1F`, boxSizing: 'border-box',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, boxShadow: focus ? FOCUS_RING : undefined}}>
      <svg width={64} height={56} viewBox="0 0 64 56">
        {[0, 1, 2].map((k) => <rect key={k} x={4} y={4 + k * 18} width={56} height={14} rx={4} fill="none" stroke={LANE.server} strokeWidth={3} />)}
        {[0, 1, 2].map((k) => <circle key={k} cx={50} cy={11 + k * 18} r={2.5} fill={LANE.server} />)}
      </svg>
      <div style={{fontFamily: FONT, fontSize: 38, fontWeight: 700, color: SYS.text}}>{name}</div>
    </div>
  ) : null;

/** A file icon (folded corner) with a name under the fold and optional content. */
export const FileIcon: React.FC<{x: number; y: number; w: number; h: number; name?: string; o?: number; color?: string; focus?: boolean; children?: React.ReactNode; nameSize?: number}> = ({
  x, y, w, h, name, o = 1, color = 'rgba(255,255,255,0.8)', focus, children, nameSize = 32}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: o}}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={w} height={h}>
        <path d={`M2 2 H${w - 40} L${w - 2} 40 V${h - 2} H2 Z`} fill="#141821" stroke={color} strokeWidth={4} strokeLinejoin="round" />
        <path d={`M${w - 40} 2 V40 H${w - 2}`} fill="none" stroke={color} strokeWidth={4} strokeLinejoin="round" />
      </svg>
      {focus ? <div style={{position: 'absolute', inset: -6, borderRadius: 12, boxShadow: FOCUS_RING}} /> : null}
      {name ? <div style={{position: 'absolute', left: 22, top: 18, fontFamily: FONT, fontSize: nameSize, fontWeight: 800, color: SYS.text, whiteSpace: 'nowrap'}}>{name}</div> : null}
      <div style={{position: 'absolute', left: 22, right: 22, top: name ? 18 + nameSize * 1.5 : 22, bottom: 18, overflow: 'hidden'}}>{children}</div>
    </div>
  ) : null;

/** A bar on a timeline lane, revealed left → right by p (0 → 1). kind: solid fill, or dashed outline (waiting / stopped). */
export const Bar: React.FC<{x: number; y: number; w: number; h: number; p: number; color: string; text?: string; dashed?: boolean; o?: number; focus?: boolean; textColor?: string}> = ({
  x, y, w, h, p, color, text, dashed, o = 1, focus, textColor}) => {
  if (p <= 0 || o <= 0 || w <= 0) return null;
  const ww = Math.max(4, w * Math.min(1, p));
  return (
    <div style={{position: 'absolute', left: x, top: y, width: ww, height: h, opacity: o, borderRadius: 10, boxSizing: 'border-box', overflow: 'hidden',
      background: dashed ? `${color}1A` : color, border: dashed ? `3px dashed ${color}` : undefined, boxShadow: focus ? FOCUS_RING : undefined,
      display: 'flex', alignItems: 'center', paddingLeft: 14}}>
      {text && w * p > text.length * 17 + 24 ? <span style={{fontFamily: FONT, fontSize: 28, fontWeight: 700, color: textColor ?? (dashed ? SYS.text : SYS.desk), whiteSpace: 'nowrap'}}>{text}</span> : null}
    </div>
  );
};

/** A small turning circle. */
export const Spinner: React.FC<{x: number; y: number; f: number; o: number; r?: number}> = ({x, y, f, o, r = 30}) =>
  o > 0 ? (
    <svg style={{position: 'absolute', left: x - r - 6, top: y - r - 6, opacity: o}} width={2 * r + 12} height={2 * r + 12}>
      <circle cx={r + 6} cy={r + 6} r={r} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={8} />
      <circle cx={r + 6} cy={r + 6} r={r} fill="none" stroke={LANE.wait} strokeWidth={8} strokeLinecap="round" strokeDasharray={`${r * 1.6} ${r * 10}`}
        transform={`rotate(${(f * 12) % 360} ${r + 6} ${r + 6})`} />
    </svg>
  ) : null;

/** An arrow from a to b (straight), drawn in by p. */
export const Arrow: React.FC<{a: [number, number]; b: [number, number]; p: number; color?: string; width?: number; dashed?: boolean; o?: number}> = ({a, b, p, color = 'rgba(255,255,255,0.7)', width = 5, dashed, o = 1}) => {
  if (p <= 0 || o <= 0) return null;
  const k = Math.min(1, p);
  const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hl = 22;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o}} width={1} height={1}>
      <path d={`M${a[0]} ${a[1]} L${x} ${y}`} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? '14 12' : undefined} fill="none" />
      {k >= 0.98 ? <polygon points={`${b[0]},${b[1]} ${b[0] - hl * Math.cos(ang - 0.45)},${b[1] - hl * Math.sin(ang - 0.45)} ${b[0] - hl * Math.cos(ang + 0.45)},${b[1] - hl * Math.sin(ang + 0.45)}`} fill={color} /> : null}
    </svg>
  );
};

/** A big red cross over a rectangle (drawn in by p). */
export const Cross: React.FC<{x: number; y: number; w: number; h: number; p: number}> = ({x, y, w, h, p}) =>
  p > 0 ? (
    <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible'}} width={w} height={h}>
      <path d={`M0 0 L${w * Math.min(1, p * 2)} ${h * Math.min(1, p * 2)}`} stroke={LANE.error} strokeWidth={8} strokeLinecap="round" />
      {p > 0.5 ? <path d={`M${w} 0 L${w - w * Math.min(1, (p - 0.5) * 2)} ${h * Math.min(1, (p - 0.5) * 2)}`} stroke={LANE.error} strokeWidth={8} strokeLinecap="round" /> : null}
    </svg>
  ) : null;
