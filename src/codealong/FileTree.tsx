/** The editor's file tree (explorer). Folders first, like VS Code. One item (or the whole tree) can carry the focus. */
import React from 'react';
import {FONT, K, SIZE} from './tokens';

export type TreeItem = {name: string; depth: number; dir?: boolean; open?: boolean; path: string; naming?: boolean /* the name box of New File / New Folder: name typed so far, with a caret */};

/** Row geometry (sidebar coordinates), so a pointer or a menu can find a row: rows start at TREE_TOP, TREE_ROW apart. */
export const TREE_HEADER = 52;
export const TREE_TITLE = 40;
export const TREE_TOP = TREE_HEADER + TREE_TITLE;
export const treeRowY = (i: number) => TREE_TOP + i * SIZE.treeRow;
/** Which visible row an item is on (children of closed folders are skipped). */
export const visibleItems = (items: TreeItem[]) =>
  items.filter((it, i, all) => {
    for (let j = i - 1; j >= 0; j--) {
      const pj = all[j];
      if (pj.depth < it.depth && pj.dir) {
        if (!pj.open) return false;
        if (pj.depth === it.depth - 1) break;
      }
    }
    return true;
  });
export const rowOf = (items: TreeItem[], path: string) => visibleItems(items).findIndex((x) => x.path === path);

const Chevron: React.FC<{open?: boolean}> = ({open}) => (
  <svg width={18} height={18} viewBox="0 0 16 16" style={{transform: open ? 'rotate(90deg)' : undefined, flex: 'none'}}>
    <path d="M6 3l5 5-5 5" fill="none" stroke={K.dim} strokeWidth={1.8} />
  </svg>
);

/** A small neutral file-type mark (no brand logos). */
const mark = (name: string) => {
  if (/\.tsx?$/.test(name)) return {t: 'TS', c: '#4F8CFF'};
  if (/\.json$/.test(name)) return {t: '{}', c: '#FBBF24'};
  if (/\.css$/.test(name)) return {t: '#', c: '#8B5CF6'};
  if (/\.mjs$/.test(name)) return {t: 'JS', c: '#EAB308'};
  if (/\.md$/.test(name)) return {t: 'M', c: '#8B93A7'};
  return {t: '·', c: '#8B93A7'};
};

export const FileTree: React.FC<{
  title: string;
  items: TreeItem[] | null; // null = no folder open yet
  active?: string; // the file open in the editor
  focus?: string | 'ALL'; // the item being talked about
  reveal?: number; // 0..1: the tree fills in (after "Open Folder")
  width: number;
}> = ({title, items, active, focus, reveal = 1, width}) => {
  const visible = visibleItems(items ?? []);
  return (
    <div style={{width, height: '100%', background: K.side, borderRight: `1px solid ${K.border}`, overflow: 'hidden', fontFamily: FONT, flex: 'none'}}>
      <div style={{height: TREE_HEADER, boxSizing: 'border-box', padding: '0 22px', display: 'flex', alignItems: 'center', fontSize: 20, letterSpacing: 1.5, color: K.dim, fontWeight: 600}}>EXPLORER</div>
      {items === null ? (
        <div style={{padding: '18px 22px', fontSize: SIZE.tree, color: K.faint}}>No folder opened</div>
      ) : (
        <div
          style={{
            margin: '0 8px',
            borderRadius: 8,
            outline: focus === 'ALL' ? `3px solid ${K.focusBar}` : undefined,
            background: focus === 'ALL' ? K.focus : undefined,
            paddingBottom: 6,
          }}
        >
          <div style={{height: TREE_TITLE, display: 'flex', alignItems: 'center', padding: '0 14px', fontSize: 22, color: K.text, fontWeight: 700, letterSpacing: 0.5}}>{title.toUpperCase()}</div>
          {visible.map((it, i) => {
            const show = i < Math.round(visible.length * reveal);
            const isFocus = focus === it.path;
            const isActive = active === it.path;
            const m = mark(it.name);
            return (
              <div
                key={it.path}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  height: SIZE.treeRow,
                  paddingLeft: 14 + it.depth * 26,
                  fontSize: SIZE.tree,
                  color: isFocus ? '#FFFFFF' : it.name.startsWith('.') || it.name === 'node_modules' ? K.dim : K.text,
                  background: isFocus ? K.focus : isActive ? 'rgba(255,255,255,0.07)' : undefined,
                  boxShadow: isFocus ? `inset 4px 0 0 ${K.focusBar}` : undefined,
                  borderRadius: 6,
                  opacity: show ? 1 : 0,
                  whiteSpace: 'nowrap',
                }}
              >
                {it.dir ? <Chevron open={it.open} /> : <span style={{width: 18, flex: 'none'}} />}
                {it.dir ? null : (
                  <span style={{fontSize: 15, fontWeight: 800, color: m.c, width: 24, textAlign: 'center', flex: 'none', fontFamily: FONT}}>{m.t}</span>
                )}
                {it.naming ? (
                  <span style={{flex: 1, marginRight: 10, height: SIZE.treeRow - 8, display: 'flex', alignItems: 'center', padding: '0 6px', background: '#1F1F1F', outline: `2px solid ${K.focusBar}`, color: '#FFFFFF'}}>
                    {it.name}
                    <span style={{width: 2, height: SIZE.tree + 2, background: '#FFFFFF', marginLeft: 1}} />
                  </span>
                ) : (
                  <span>{it.name}</span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/** The explorer's right-click menu (the real first two entries of VS Code's menu, then a couple of greyed ones). */
export const TreeMenu: React.FC<{x: number; y: number; items: string[]; hi?: number; opacity?: number}> = ({x, y, items, hi, opacity = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 270, padding: '8px 0', background: '#252526', border: `1px solid rgba(255,255,255,0.14)`, borderRadius: 8, boxShadow: '0 12px 30px rgba(0,0,0,0.55)', fontFamily: FONT, fontSize: 24, opacity, zIndex: 5}}>
    {items.map((t, i) =>
      t === '-' ? (
        <div key={i} style={{height: 1, background: 'rgba(255,255,255,0.12)', margin: '6px 12px'}} />
      ) : (
        <div key={i} style={{height: 44, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', padding: '0 22px', color: i === hi ? '#FFFFFF' : K.text, background: i === hi ? '#04395E' : undefined, outline: i === hi ? `1px solid ${K.focusBar}` : undefined}}>
          {t}
        </div>
      ),
    )}
  </div>
);
