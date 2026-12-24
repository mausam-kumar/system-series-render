/**
 * SD7 STATE-MAP (FORMAT-SYSTEM §10): a table of each piece of data and its owner, one row per beat.
 * Owners: server = blue, memory (client state) = green, URL and storage = 2 px white outline, unfilled, with the name (§3).
 */
import React from 'react';
import {FONT, LANE, SYS, FOCUS_RING} from './tokens';
import {Rect, Tag, on, pulse} from './parts';

export type Owner = 'server' | 'memory' | 'URL' | 'storage';
export type SMRow = {id: string; data: string; owner: Owner; at?: number; tag?: {text: string; at?: number}};
export type SMProps = {f: number; x: number; top: number; w?: number; rows: SMRow[]; frameAt?: number; headAt?: number;
  focus?: string | null; // 'owner' (the owner column head), a row id, or 'owner:<owner>' (every row of that owner)
  pulseRow?: {id: string; at: number}; o?: number; dataHead?: string; ownerHead?: string};

export const SM_HEAD = 92;
export const SM_ROW = 112;
export const smHeight = (rows: number) => SM_HEAD + rows * SM_ROW + 20;
export const smRowRect = (x: number, top: number, w: number, i: number): Rect => ({x, y: top + SM_HEAD + i * SM_ROW, w, h: SM_ROW});

const OWNER_COLOR: Record<Owner, string | null> = {server: LANE.server, memory: LANE.client, URL: null, storage: null};

export const OwnerBox: React.FC<{owner: Owner; focus?: boolean}> = ({owner, focus}) => {
  const c = OWNER_COLOR[owner];
  return (
    <div style={{width: 260, height: 78, borderRadius: 16, boxSizing: 'border-box', border: c ? `4px solid ${c}` : '2px solid #FFFFFF', background: c ? `${c}1F` : 'transparent',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 38, fontWeight: 700, color: SYS.text, boxShadow: focus ? FOCUS_RING : undefined}}>
      {owner}
    </div>
  );
};

export const StateMap: React.FC<SMProps> = ({f, x, top, w = 1240, rows, frameAt, headAt, focus = null, pulseRow, o = 1, dataHead = 'data', ownerHead = 'owner'}) => {
  const fo = on(f, frameAt ?? headAt);
  if (o <= 0 || fo <= 0) return null;
  const dataW = Math.round(w * 0.5);
  const visRows = rows.length;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: o}}>
      <div style={{position: 'absolute', left: x, top, width: w, height: smHeight(visRows), borderRadius: 22, background: SYS.panel, border: '2px solid rgba(255,255,255,0.10)', opacity: fo}} />
      <div style={{position: 'absolute', left: x, top, width: w, height: SM_HEAD, display: 'flex', alignItems: 'center', opacity: on(f, headAt ?? frameAt), fontFamily: FONT, fontSize: 36, fontWeight: 700, color: SYS.dim}}>
        <div style={{width: dataW, paddingLeft: 40, boxSizing: 'border-box'}}>{dataHead}</div>
        <div style={{flex: 1, display: 'flex', alignItems: 'center'}}>
          <span style={{padding: '4px 14px', borderRadius: 10, boxShadow: focus === 'owner' ? FOCUS_RING : undefined, color: focus === 'owner' ? SYS.text : undefined}}>{ownerHead}</span>
        </div>
      </div>
      {rows.map((r, i) => {
        const ro = on(f, r.at);
        if (ro <= 0) return null;
        const rr = smRowRect(x, top, w, i);
        const hi = focus === r.id; // 'owner:<x>' is one ring around the group (below)
        const pp = pulseRow && pulseRow.id === r.id ? pulse(f, pulseRow.at) : 0;
        return (
          <div key={r.id} style={{position: 'absolute', left: rr.x, top: rr.y, width: rr.w, height: rr.h, opacity: ro, transform: `translateY(${(1 - ro) * 10}px)`,
            display: 'flex', alignItems: 'center', borderTop: '2px solid rgba(255,255,255,0.08)'}}>
            <div style={{position: 'absolute', left: 14, right: 14, top: 8, bottom: 8, borderRadius: 16, boxShadow: hi || pp > 0 ? FOCUS_RING : undefined, opacity: hi ? 1 : pp}} />
            <div style={{width: dataW, paddingLeft: 40, boxSizing: 'border-box', fontFamily: FONT, fontSize: 40, fontWeight: 600, color: SYS.text}}>{r.data}</div>
            <OwnerBox owner={r.owner} />
            {r.tag ? <div style={{position: 'relative', marginLeft: 26}}><Tag x={0} y={-30} text={r.tag.text} o={on(f, r.tag.at)} /></div> : null}
          </div>
        );
      })}
      {focus && focus.startsWith('owner:') ? (() => {
        const idx = rows.map((r, i) => (r.owner === focus.slice(6) && on(f, r.at) > 0 ? i : -1)).filter((i) => i >= 0);
        if (!idx.length) return null;
        const a = smRowRect(x, top, w, idx[0]), b = smRowRect(x, top, w, idx[idx.length - 1]);
        return <div style={{position: 'absolute', left: a.x + 14, top: a.y + 8, width: a.w - 28, height: b.y + b.h - a.y - 16, borderRadius: 16, boxShadow: FOCUS_RING}} />;
      })() : null}
    </div>
  );
};
