/**
 * The code editor window: file tree (left), tabs, code with line numbers, an optional built-in terminal panel.
 * Code is never cut short on purpose: like a real editor, a long line simply runs past the right edge.
 * The line being talked about gets a soft band and a left bar; other lines dim a little (one focus at a time).
 */
import React from 'react';
import {FONT, MONO, K, SIZE, CH} from './tokens';
import {Lang, tokenize} from './syntax';
import {FileTree, TreeItem} from './FileTree';
import {TerminalView, TermStep} from './Terminal';
import type {Pos} from './typing';

export type Tab = {path: string; name: string; dirty?: boolean; hint?: string /* dim folder name, when two tabs share a name */};

export type EditorProps = {
  w: number;
  h: number;
  f: number;
  project: string;
  /** Optional title-bar text; by default the project name when the tree is shown, else "Visual Studio Code". */
  title?: string;
  tree: TreeItem[] | null;
  treeReveal?: number;
  treeFocus?: string | 'ALL';
  sidebar: number; // sidebar width (0 = hidden)
  tabs: Tab[];
  activeTab?: string;
  tabFocus?: boolean; // highlight the active tab (the unsaved dot)
  text?: string; // the active file's text
  lang?: Lang;
  scrollTop?: number; // first visible line (0-based, may be fractional)
  focus?: [number, number]; // 1-based, inclusive
  /** An area focus inside one line (a blue outline round those characters; other lines dim): line 1-based, cols 0-based [from, to). */
  focusCols?: {line: number; from: number; to: number};
  cursor?: Pos | null;
  selection?: {from: Pos; to: Pos} | null;
  typing?: boolean;
  panel?: number; // terminal panel height (0 = closed)
  panelSteps?: TermStep[];
  panelFocus?: string | string[];
  panelLineHeight?: number; // terminal panel row height (default SIZE.termLine); smaller fits long tool output
  codeSize?: number;
  breadcrumb?: string; // path line under the tabs, e.g. "app › page.tsx"
  wrap?: boolean; // soft wrap long lines (like VS Code's word wrap), so no line runs off the right edge
  sidebarSlot?: React.ReactNode; // drawn over the file tree (context menu)
};

/** One screen row of a (possibly wrapped) code line. */
type Row = {line: number; start: number; end: number; indent: number; first: boolean};

/** Soft wrap like VS Code (wrappingIndent "same"): break after a space when possible; continuation rows keep the line's indent. */
export const wrapRows = (lines: string[], cols: number, wrap: boolean): Row[] => {
  const rows: Row[] = [];
  lines.forEach((ln, i) => {
    if (!wrap || ln.length <= cols) {
      rows.push({line: i, start: 0, end: ln.length, indent: 0, first: true});
      return;
    }
    const lead = Math.min((ln.match(/^\s*/) ?? [''])[0].length, Math.floor(cols / 2));
    let start = 0;
    let first = true;
    while (start < ln.length) {
      const indent = first ? 0 : lead;
      const avail = cols - indent;
      if (ln.length - start <= avail) {
        rows.push({line: i, start, end: ln.length, indent, first});
        break;
      }
      let cut = ln.lastIndexOf(' ', start + avail - 1) + 1;
      if (cut <= start + Math.max(4, lead - start)) cut = start + avail;
      rows.push({line: i, start, end: cut, indent, first});
      start = cut;
      first = false;
    }
  });
  return rows;
};

const TabView: React.FC<{tab: Tab; active: boolean; focus: boolean}> = ({tab, active, focus}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      flex: 'none',
      whiteSpace: 'nowrap',
      padding: '0 22px',
      height: '100%',
      fontSize: SIZE.tab,
      fontFamily: FONT,
      color: active ? '#FFFFFF' : K.dim,
      background: active ? K.win : 'transparent',
      borderTop: active ? `2px solid ${K.focusBar}` : '2px solid transparent',
      borderRight: `1px solid ${K.border}`,
      outline: focus ? `3px solid ${K.focusBar}` : undefined,
      outlineOffset: -3,
      boxShadow: focus ? `inset 0 0 0 999px ${K.focus}` : undefined,
    }}
  >
    <span>{tab.name}</span>
    {tab.hint ? <span style={{color: K.faint, fontSize: SIZE.tab - 4, marginLeft: -6}}>{tab.hint}</span> : null}
    <span style={{width: 18, display: 'flex', justifyContent: 'center'}}>
      {tab.dirty ? <span style={{width: 14, height: 14, borderRadius: 7, background: '#FFFFFF'}} /> : <span style={{color: K.faint, fontSize: 22}}>×</span>}
    </span>
  </div>
);

export const EditorWindow: React.FC<EditorProps> = (p) => {
  const size = p.codeSize ?? SIZE.code;
  const lh = Math.round(size * 1.53);
  const titleH = 44;
  const tabH = 58;
  const panel = p.panel ?? 0;
  const crumbH = p.breadcrumb ? 40 : 0;
  const codeH = p.h - titleH - tabH - crumbH - panel;
  const lines = (p.text ?? '').split('\n');
  if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
  const digits = Math.max(2, String(lines.length).length);
  const gutterW = Math.round(size * CH * digits + 40);
  const blinkOn = Math.floor(p.f / 16) % 2 === 0;
  const charW = size * CH;
  const cols = Math.max(20, Math.floor((p.w - p.sidebar - gutterW - 2 - 12) / charW));
  const rows = wrapRows(lines, cols, !!p.wrap);
  // scrollTop is in code lines (may be fractional); with wrap on, turn it into screen rows
  const top = Math.max(0, p.scrollTop ?? 0);
  const firstRow = (line: number) => {
    const k = rows.findIndex((r) => r.line >= line);
    return k < 0 ? rows.length : k;
  };
  const li = Math.floor(top);
  const topRow = firstRow(li) + (top - li) * (firstRow(li + 1) - firstRow(li));
  return (
    <div style={{width: p.w, height: p.h, background: K.win, borderRadius: 14, border: `1px solid ${K.border}`, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column'}}>
      <div style={{height: titleH, background: K.chrome, display: 'flex', alignItems: 'center', padding: '0 18px', gap: 9, fontFamily: FONT, flex: 'none'}}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
          <span key={c} style={{width: 14, height: 14, borderRadius: 7, background: c, opacity: 0.85}} />
        ))}
        <span style={{flex: 1, textAlign: 'center', color: K.dim, fontSize: 20, marginRight: 60}}>{p.title ?? (p.tree ? p.project : 'Visual Studio Code')}</span>
      </div>
      <div style={{flex: 1, display: 'flex', minHeight: 0}}>
        {p.sidebar > 4 ? (
          <div style={{position: 'relative', flex: 'none', width: p.sidebar, height: '100%'}}>
            <FileTree title={p.project} items={p.tree} reveal={p.treeReveal} focus={p.treeFocus} active={p.activeTab} width={p.sidebar} />
            {p.sidebarSlot}
          </div>
        ) : null}
        <div style={{flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0}}>
          <div style={{height: tabH, background: K.side, display: 'flex', flex: 'none', borderBottom: `1px solid ${K.border}`, overflow: 'hidden'}}>
            {p.tabs.map((t) => (
              <TabView key={t.path} tab={t} active={t.path === p.activeTab} focus={!!p.tabFocus && t.path === p.activeTab} />
            ))}
          </div>
          {p.breadcrumb ? (
            <div style={{height: crumbH, display: 'flex', alignItems: 'center', padding: '0 24px', fontFamily: FONT, fontSize: 22, color: K.dim, flex: 'none'}}>{p.breadcrumb}</div>
          ) : null}
          <div style={{height: codeH, position: 'relative', overflow: 'hidden', fontFamily: MONO, fontSize: size, fontVariantLigatures: 'none', fontFeatureSettings: '"liga" 0, "calt" 0'}}>
            {p.text === undefined ? null : (
              <div style={{position: 'absolute', left: 0, right: 0, top: 14 * (1 - Math.min(1, Math.max(0, topRow))) - topRow * lh}}>
                {rows.map((r) => {
                  const i = r.line;
                  const ln = lines[i];
                  const n = i + 1;
                  const inFocus = p.focus && n >= p.focus[0] && n <= p.focus[1];
                  const fc = p.focusCols && p.focusCols.line === n ? p.focusCols : null;
                  const dim = (p.focus && !inFocus) || (p.focusCols && p.focusCols.line !== n);
                  // the area outline, on the row that holds those columns
                  const area = fc && fc.from >= r.start && fc.from < Math.max(r.end, r.start + 1) ? [fc.from - r.start + r.indent, Math.min(fc.to, r.end) - r.start + r.indent] : null;
                  // selection on this row (in character columns of the line)
                  let sel: [number, number] | null = null;
                  if (p.selection) {
                    const {from, to} = p.selection;
                    if (i >= from.line && i <= to.line && !(from.line === to.line && from.col === to.col)) {
                      const a = Math.max(r.start, i === from.line ? from.col : 0);
                      const lastRow = r.end === ln.length;
                      const b = Math.min(lastRow ? ln.length + 1 : r.end, i === to.line ? to.col : ln.length + 1);
                      if (b > a) sel = [a - r.start + r.indent, b - r.start + r.indent];
                    }
                  }
                  const lastRow = r.end === ln.length;
                  const caretHere =
                    p.cursor && p.cursor.line === i && p.cursor.col >= r.start && (p.cursor.col < r.end || (lastRow && p.cursor.col <= r.end)) && (p.typing || blinkOn);
                  const toks = segment(tokenize(ln, p.lang ?? 'tsx'), r.start, r.end);
                  return (
                    <div key={`${i}-${r.start}`} style={{height: lh, lineHeight: `${lh}px`, display: 'flex', position: 'relative', background: inFocus ? K.focus : undefined, boxShadow: inFocus ? `inset 5px 0 0 ${K.focusBar}` : undefined}}>
                      <span style={{width: gutterW, flex: 'none', textAlign: 'right', paddingRight: 28, boxSizing: 'border-box', color: inFocus ? '#C6CAD3' : K.gutter, opacity: dim ? 0.5 : 1}}>{r.first ? n : ''}</span>
                      <span style={{position: 'relative', whiteSpace: 'pre', opacity: dim ? 0.45 : 1}}>
                        {sel ? <span style={{position: 'absolute', left: sel[0] * charW, width: (sel[1] - sel[0]) * charW, top: 4, bottom: 4, background: K.select}} /> : null}
                        {area ? (
                          <span style={{position: 'absolute', left: area[0] * charW - 6, width: (area[1] - area[0]) * charW + 12, top: 2, bottom: 2, borderRadius: 8, border: `3px solid ${K.focusBar}`, background: K.focus, boxSizing: 'border-box'}} />
                        ) : null}
                        <span style={{position: 'relative'}}>
                          {' '.repeat(r.indent)}
                          {toks.map((tk, k) => (
                            <span key={k} style={{color: tk.c}}>
                              {tk.t}
                            </span>
                          ))}
                        </span>
                        {caretHere && p.cursor ? <span style={{position: 'absolute', left: (p.cursor.col - r.start + r.indent) * charW - 1, top: 6, bottom: 6, width: 3, background: '#FFFFFF'}} /> : null}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          {panel > 4 ? (
            <div style={{height: panel, flex: 'none', background: K.side, borderTop: `1px solid ${K.border}`, display: 'flex', flexDirection: 'column'}}>
              <div style={{height: 44, display: 'flex', alignItems: 'center', gap: 28, padding: '0 26px', fontFamily: FONT, fontSize: 20, letterSpacing: 1, color: K.dim, flex: 'none'}}>
                <span style={{color: '#FFFFFF', borderBottom: `2px solid ${K.focusBar}`, paddingBottom: 4}}>TERMINAL</span>
              </div>
              <TerminalView steps={p.panelSteps ?? []} f={p.f} width={p.w - p.sidebar} height={panel - 44} pad={22} focus={p.panelFocus} lineHeight={p.panelLineHeight} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

/** The part of a tokenised line between columns a and b. */
const segment = (toks: {t: string; c: string}[], a: number, b: number) => {
  const out: {t: string; c: string}[] = [];
  let x = 0;
  for (const tk of toks) {
    const s0 = x;
    const s1 = x + tk.t.length;
    x = s1;
    const lo = Math.max(a, s0);
    const hi = Math.min(b, s1);
    if (hi > lo) out.push({t: tk.t.slice(lo - s0, hi - s0), c: tk.c});
  }
  return out;
};
