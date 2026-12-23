/**
 * Code-along kit: colours and sizes (lessons/FORMAT-CODEALONG.md, "Screen" section).
 * Sizes are for a 1920×1080 frame and stay readable on a phone: code 30 px, terminal 28 px, tree 26 px, labels 34 px.
 */
export {FONT, MONO} from '../theme';

export const K = {
  desk: '#0B0D12', // the desktop behind the windows
  win: '#1E1E1E', // editor background (VS Code Dark-like, neutral)
  side: '#181818', // sidebar, tab strip, terminal panel
  chrome: '#252526', // title bars
  border: 'rgba(255,255,255,0.08)',
  text: '#D4D4D4',
  dim: '#8B93A7',
  faint: '#5A6070',
  gutter: '#6E7681',
  focus: 'rgba(79,140,255,0.20)', // the band behind the line being talked about
  focusBar: '#4F8CFF',
  select: 'rgba(38,79,120,0.95)', // VS Code selection blue
  caret: '#AEAFAD',
  // syntax (Dark+ like)
  kw: '#C586C0',
  str: '#CE9178',
  tag: '#569CD6',
  comp: '#4EC9B0',
  attr: '#9CDCFE',
  fn: '#DCDCAA',
  num: '#B5CEA8',
  com: '#6A9955',
  // terminal
  ok: '#34D399',
  warn: '#FBBF24',
  cyan: '#22D3EE',
  path: '#7DD3FC',
};

export const SIZE = {
  code: 30,
  codeLine: 46,
  term: 28,
  termLine: 41,
  tree: 26,
  treeRow: 42,
  tab: 24,
  label: 34,
};

/** One monospace character is 0.6 em wide in JetBrains Mono. */
export const CH = 0.6;
