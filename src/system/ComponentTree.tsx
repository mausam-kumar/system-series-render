/**
 * SD6 COMPONENT-TREE (FORMAT-SYSTEM §10): a UI split into components, drawn as an indented tree (each piece inside its
 * parent, an elbow line from the parent). One node (or one group) per beat. Laid out for its final state from the start:
 * every row has its place; the caller re-centres the visible group. Components run on the client: green.
 */
import React from 'react';
import {FONT, LANE, SYS, FOCUS_RING} from './tokens';
import {Connector, Part, Rect, on, pulse} from './parts';

export type CTNode = {id: string; name: string; sub?: string[]; depth: number; parent?: string; at?: number};
export type CTProps = {
  f: number; x0: number; top: number; nodes: CTNode[];
  rowH?: number; boxW?: number; indent?: number;
  focus?: string | null; // a node id, or 'lines'
  subFocus?: {id: string; word: number} | null; // one word of a node's sub-name
  linesPulse?: number; // frame
  grey?: boolean; o?: number;
};
export const CT_ROW = 112;
export const CT_BOX = 470;
export const CT_INDENT = 84;
export const CT_BOX_H = 98;
/** The rect of row i at depth d. */
export const ctRect = (x0: number, top: number, i: number, d: number, rowH = CT_ROW, boxW = CT_BOX, indent = CT_INDENT): Rect =>
  ({x: x0 + d * indent, y: top + i * rowH, w: boxW, h: CT_BOX_H});
export const ctHeight = (rows: number, rowH = CT_ROW) => (rows - 1) * rowH + CT_BOX_H;

export const ComponentTree: React.FC<CTProps> = ({f, x0, top, nodes, rowH = CT_ROW, boxW = CT_BOX, indent = CT_INDENT, focus = null, subFocus = null, linesPulse, grey, o = 1}) => {
  const idx = new Map(nodes.map((n, i) => [n.id, i]));
  const lp = pulse(f, linesPulse);
  const lineColor = focus === 'lines' || lp > 0 ? `rgba(255,255,255,${0.6 + 0.4 * Math.max(lp, focus === 'lines' ? 1 : 0)})` : 'rgba(255,255,255,0.45)';
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      {nodes.map((n, i) => {
        if (!n.parent) return null;
        const pi = idx.get(n.parent)!;
        const pr = ctRect(x0, top, pi, nodes[pi].depth, rowH, boxW, indent);
        const r = ctRect(x0, top, i, n.depth, rowH, boxW, indent);
        const p = on(f, n.at, 18);
        const lx = pr.x + 40;
        return (
          <React.Fragment key={`l${n.id}`}>
            <Connector a={[lx, pr.y + pr.h]} b={[lx, r.y + r.h / 2]} p={p} color={lineColor} width={focus === 'lines' ? 7 : 5} />
            <Connector a={[lx, r.y + r.h / 2]} b={[r.x, r.y + r.h / 2]} p={p >= 1 ? 1 : 0} color={lineColor} width={focus === 'lines' ? 7 : 5} />
          </React.Fragment>
        );
      })}
      {nodes.map((n, i) => {
        const r = ctRect(x0, top, i, n.depth, rowH, boxW, indent);
        const sub = n.sub ? (
          <span>
            {n.sub.map((w, k) => (
              <React.Fragment key={k}>
                {k > 0 ? ', ' : ''}
                <span style={{borderRadius: 8, padding: '0 4px', boxShadow: subFocus && subFocus.id === n.id && subFocus.word === k ? FOCUS_RING : undefined,
                  color: subFocus && subFocus.id === n.id && subFocus.word === k ? SYS.text : undefined}}>{w}</span>
              </React.Fragment>
            ))}
          </span>
        ) : undefined;
        return <Part key={n.id} r={r} color={LANE.client} name={n.name} sub={sub} o={on(f, n.at)} focus={focus === n.id} grey={grey} nameSize={40} align="left" />;
      })}
    </div>
  );
};

/** A schematic "ghost" of a tree with n nodes (too few / too many pieces): grey outlines, no names. */
export const GhostTree: React.FC<{x: number; y: number; n: number; o: number; w?: number}> = ({x, y, n, o, w = 420}) => {
  if (o <= 0) return null;
  const cols = n === 1 ? 1 : 4;
  const bw = n === 1 ? w : (w - (cols - 1) * 16) / cols;
  const bh = n === 1 ? 300 : 84;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, opacity: o, display: 'flex', flexWrap: 'wrap', gap: 16}}>
      {Array.from({length: n}, (_, i) => (
        <div key={i} style={{width: bw, height: bh, borderRadius: 14, border: `4px dashed ${LANE.idle}`, boxSizing: 'border-box'}} />
      ))}
      <div style={{width: '100%', textAlign: 'center', fontFamily: FONT, fontSize: SYS.partSub, color: SYS.dim, marginTop: 6}}>{n === 1 ? '1 piece' : `${n} pieces`}</div>
    </div>
  );
};
