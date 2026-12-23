/**
 * Edits made in steps, the way a person types: each stage inserts text at a place (optionally replacing a selection
 * that sweeps across first), letter by letter. Stage texts are computed once from the file before, so the screen
 * always ends on the real step file (`checkStages` throws if it doesn't).
 */
import {prog} from './timeline';
import type {Pos} from './typing';

export type Stage = {
  at: number; // offset in the text before this stage
  del?: number; // characters replaced (selected first, then deleted)
  ins: string; // typed text
  typeFrom: number;
  typeTo: number;
  selectFrom?: number;
  selectTo?: number;
  deleteAt?: number;
};
export type StageView = {text: string; cursor: Pos | null; selection: {from: Pos; to: Pos} | null; typing: boolean; touched: boolean};

const posOf = (text: string, offset: number): Pos => {
  const head = text.slice(0, offset).split('\n');
  return {line: head.length - 1, col: head[head.length - 1].length};
};

/** A stage that types `ins` right after `anchor` (unique in `text`), or before it with `before`. */
export const insertAt = (text: string, anchor: string, ins: string, opt: {before?: boolean; nth?: number} = {}) => {
  let i = -1;
  for (let k = 0; k <= (opt.nth ?? 0); k++) i = text.indexOf(anchor, i + 1);
  if (i < 0) throw new Error(`insertAt: anchor not found: ${anchor}`);
  if (opt.nth === undefined && text.indexOf(anchor, i + 1) >= 0) throw new Error(`insertAt: anchor not unique: ${anchor}`);
  return opt.before ? i : i + anchor.length;
};

export const applyStage = (text: string, s: Stage) => text.slice(0, s.at) + s.ins + text.slice(s.at + (s.del ?? 0));

/** Throws unless the stages turn `base` into `expected` (the real step file). */
export const checkStages = (base: string, stages: Stage[], expected: string, name: string) => {
  const out = stages.reduce(applyStage, base);
  if (out !== expected) throw new Error(`stages for ${name} do not end on the step file`);
  return stages;
};

export const stagesAt = (base: string, stages: Stage[], f: number): StageView => {
  let text = base;
  let cursor: Pos | null = null;
  for (const s of stages) {
    const selFrom = s.selectFrom ?? s.typeFrom;
    if (f < selFrom) break;
    const del = s.del ?? 0;
    if (del && f < (s.deleteAt ?? s.typeFrom)) {
      const k = Math.round(del * prog(f, selFrom, s.selectTo ?? s.deleteAt ?? s.typeFrom));
      return {text, cursor: posOf(text, s.at + k), selection: {from: posOf(text, s.at), to: posOf(text, s.at + k)}, typing: false, touched: true};
    }
    const n = Math.round(s.ins.length * prog(f, s.typeFrom, s.typeTo));
    const t = text.slice(0, s.at) + s.ins.slice(0, n) + text.slice(s.at + del);
    cursor = posOf(t, s.at + n);
    if (f < s.typeTo) return {text: t, cursor, selection: null, typing: f >= s.typeFrom, touched: true};
    text = t;
  }
  return {text, cursor, selection: null, typing: false, touched: cursor !== null};
};
