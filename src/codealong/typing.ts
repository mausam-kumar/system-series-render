/**
 * Turns "file before" + "file after" into what the editor shows at frame f, the way a person edits:
 * select the old text (sweep), delete it, then type the new text letter by letter with the caret following.
 * Only the part that differs is touched (common prefix and suffix stay put).
 */
import {prog} from './timeline';

export type Pos = {line: number; col: number}; // 0-based
export type EditView = {text: string; cursor: Pos | null; selection: {from: Pos; to: Pos} | null; typing: boolean; dirty: boolean};

export type EditPlan = {
  before: string;
  after: string;
  selectFrom?: number; // selection sweep starts (omit = no selection, plain typing)
  selectTo?: number;
  deleteAt?: number;
  typeFrom: number;
  typeTo: number;
};

const posOf = (text: string, offset: number): Pos => {
  const head = text.slice(0, offset).split('\n');
  return {line: head.length - 1, col: head[head.length - 1].length};
};

export const diffRange = (a: string, b: string) => {
  let p = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p++;
  let s = 0;
  while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++;
  return {p, removed: a.slice(p, a.length - s), inserted: b.slice(p, b.length - s), tail: a.slice(a.length - s)};
};

export const editAt = (plan: EditPlan, f: number): EditView => {
  const {before, after} = plan;
  const {p, removed, inserted, tail} = diffRange(before, after);
  const head = before.slice(0, p);
  const selFrom = plan.selectFrom ?? plan.typeFrom;
  const delAt = plan.deleteAt ?? plan.typeFrom;
  if (f < selFrom) return {text: before, cursor: null, selection: null, typing: false, dirty: false};
  if (removed.length && f < delAt) {
    const k = Math.round(removed.length * prog(f, selFrom, plan.selectTo ?? delAt));
    return {text: before, cursor: posOf(before, p + k), selection: {from: posOf(before, p), to: posOf(before, p + k)}, typing: false, dirty: false};
  }
  if (f < plan.typeFrom) {
    const t = head + tail;
    return {text: t, cursor: posOf(t, p), selection: null, typing: false, dirty: removed.length > 0};
  }
  const n = Math.round(inserted.length * prog(f, plan.typeFrom, plan.typeTo));
  const t = head + inserted.slice(0, n) + tail;
  return {text: t, cursor: posOf(t, p + n), selection: null, typing: f < plan.typeTo, dirty: true};
};
