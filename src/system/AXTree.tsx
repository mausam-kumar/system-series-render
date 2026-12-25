/**
 * SD17 AX-TREE (FORMAT-SYSTEM §10): the Chrome accessibility tree from `Accessibility.getFullAXTree`, as "what a screen
 * reader is told": one row per node, indented by depth, with three columns (role, name, state). Rows come from a
 * capture's `axtree.json#versions.<v>.<state>.shown` (schemaVersion 1: {depth, role, name, props}); nothing is typed.
 * The state cell shows the node's `checked` or `pressed` property when it is "true" (that word), else stays empty.
 * One node or group per beat (`at` per row). `dim` rows are the ones the voice says to ignore.
 * Focus (one at a time): the whole tree, the head row, one head, or a column over a row range.
 */
import React from 'react';
import {FONT, MONO, SYS, FOCUS_RING} from './tokens';
import {Rect, on} from './parts';

export type AXNode = {depth: number; role: string; name: string; props: Record<string, unknown>};
export type AXRow = AXNode & {at?: number; dim?: number};
export type AXCol = 'role' | 'name' | 'state';
export type AXFocus = 'tree' | 'heads' | {head: AXCol} | {rows: [number, number]; col?: AXCol | 'name+state'} | null;

export const AX_TITLE = 64, AX_HEAD = 58, AX_ROW = 40, AX_INDENT = 14; // row 40: the 19-row radio tree ends at y 930, clear of the label strip
// Columns (G7 r1 fix 6): the role is MONO 28 (16.8 px a character), so the widest indented role in E02, "StaticText" at depth 4
// (18 + 56 + 168 = 242), ends 24 px before the name column. State keeps 130 px ("pressed", "checked").
const COLX = {role: 18, name: 266, state: 438}; // state at 438: "checked" ends ≥ 20 px inside the frame (G7 r2 H)
const COLW = {role: 236, name: 170, state: 130};
export const AX_W = 588;
export const AX_ROLE_SIZE = 28, AX_ROLE_CH = 16.8;
export const axHeight = (rows: number) => AX_TITLE + AX_HEAD + rows * AX_ROW + 18;
/** Screen rect of rows [a, b] (all columns, or one column). */
export const axRowsRect = (x: number, y: number, a: number, b: number, col?: AXCol | 'name+state'): Rect => {
  // inset 6 px top and bottom so the 6 px outline stays inside the rows and clears the row above (G7 r1 fix 5)
  const top = y + AX_TITLE + AX_HEAD + a * AX_ROW + 6;
  const c0: AXCol | undefined = col === 'name+state' ? 'name' : col, c1: AXCol | undefined = col === 'name+state' ? 'state' : col;
  const cx = c0 ? x + COLX[c0] - 8 : x + 6;
  const cw = Math.min(c0 && c1 ? COLX[c1] + COLW[c1] - COLX[c0] + 16 : AX_W - 12, x + AX_W - 10 - cx); // stays ≥ 10 px inside the frame (G7 r2 G)
  return {x: cx, y: top, w: cw, h: (b - a + 1) * AX_ROW - 12};
};
/** The state word of a node: its checked / pressed property when "true". */
export const axState = (n: AXNode) => (n.props.checked === 'true' ? 'checked' : n.props.pressed === 'true' ? 'pressed' : '');

export const AXTree: React.FC<{f: number; x: number; y: number; title: string; frameAt: number; headsAt?: [number, number, number]; rows: AXRow[];
  nRows: number /* rows reserved (final state) */; focus?: AXFocus; o?: number; stateFrom?: {rows: AXRow[]; at: number} /* a later snapshot of the same nodes */}> = ({
  f, x, y, title, frameAt, headsAt, rows, nRows, focus = null, o = 1, stateFrom}) => {
  const fo = on(f, frameAt);
  if (o <= 0 || fo <= 0) return null;
  const H = axHeight(nRows);
  const roleEnd = Math.max(...rows.map((n) => COLX.role + n.depth * AX_INDENT + n.role.length * AX_ROLE_CH));
  if (roleEnd + 24 > COLX.name) throw new Error(`AXTree ${title}: a role ends at ${roleEnd}, within 24 px of the name column`);
  const later = stateFrom && f >= stateFrom.at ? stateFrom.rows : null;
  const ring = (r: Rect, k: string) => <div key={k} style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 14, boxShadow: FOCUS_RING}} />;
  const heads: AXCol[] = ['role', 'name', 'state'];
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o * fo}}>
      <div style={{position: 'absolute', left: x, top: y, width: AX_W, height: AX_TITLE, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 40, fontWeight: 800, color: SYS.text}}>{title}</div>
      <div style={{position: 'absolute', left: x, top: y + AX_TITLE, width: AX_W, height: H - AX_TITLE, borderRadius: 20, background: SYS.panel, border: '2px solid rgba(255,255,255,0.12)'}} />
      {heads.map((h, i) => (
        <div key={h} style={{position: 'absolute', left: x + COLX[h], top: y + AX_TITLE + 8, height: AX_HEAD - 16, display: 'flex', alignItems: 'center', opacity: on(f, headsAt?.[i]),
          fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.dim, padding: '0 8px', marginLeft: -8, borderRadius: 10,
          boxShadow: focus && typeof focus === 'object' && 'head' in focus && focus.head === h ? FOCUS_RING : undefined}}>{h}</div>
      ))}
      {rows.map((n, i) => {
        const ro = on(f, n.at);
        if (ro <= 0) return null;
        const top = y + AX_TITLE + AX_HEAD + i * AX_ROW;
        const st = axState(later ? later[i] : n);
        const d = 1 - 0.65 * (n.dim ?? 0);
        return (
          <div key={i} style={{position: 'absolute', left: x, top, width: AX_W, height: AX_ROW, opacity: ro * d, fontSize: 32, color: SYS.text, whiteSpace: 'nowrap'}}>
            <div style={{position: 'absolute', left: COLX.role + n.depth * AX_INDENT, top: 0, height: AX_ROW, display: 'flex', alignItems: 'center', fontFamily: MONO, fontSize: AX_ROLE_SIZE, color: '#C6CAD3'}}>{n.role}</div>
            <div style={{position: 'absolute', left: COLX.name, top: 0, height: AX_ROW, display: 'flex', alignItems: 'center', fontFamily: FONT, fontWeight: 600}}>{n.name}</div>
            <div style={{position: 'absolute', left: COLX.state, top: 0, height: AX_ROW, display: 'flex', alignItems: 'center', fontFamily: FONT, fontWeight: 700}}>{st}</div>
          </div>
        );
      })}
      {focus === 'tree' ? ring({x: x - 8, y: y - 4, w: AX_W + 16, h: H + 12}, 't') : null}
      {focus === 'heads' ? ring({x: x + 6, y: y + AX_TITLE + 4, w: AX_W - 12, h: AX_HEAD - 8}, 'h') : null}
      {focus && typeof focus === 'object' && 'rows' in focus ? ring(axRowsRect(x, y, focus.rows[0], focus.rows[1], focus.col), 'r') : null}
    </div>
  );
};
