/** A tiny, line-based highlighter for TSX and JSON. Good enough for teaching screens; never changes the text. */
import React from 'react';
import {K} from './tokens';

export type Lang = 'tsx' | 'json' | 'text';
type Tok = {t: string; c: string};

const KW = new Set(['import', 'from', 'export', 'default', 'function', 'return', 'const', 'let', 'type', 'async', 'await', 'if', 'else']);

const RULES: {re: RegExp; color: (m: string, prev: string) => string}[] = [
  {re: /^\/\/.*/, color: () => K.com},
  {re: /^"(?:[^"\\]|\\.)*"/, color: () => K.str},
  {re: /^'(?:[^'\\]|\\.)*'/, color: () => K.str},
  {re: /^`(?:[^`\\]|\\.)*`/, color: () => K.str},
  {re: /^<\/?[A-Z][\w.]*/, color: () => K.comp},
  {re: /^<\/?[a-z][\w.-]*/, color: () => K.tag},
  {re: /^\/?>/, color: () => K.tag},
  {re: /^[A-Za-z_$][\w$-]*(?==)/, color: () => K.attr},
  {re: /^[A-Za-z_$][\w$]*(?=\()/, color: () => K.fn},
  {re: /^[A-Za-z_$][\w$]*/, color: (m) => (KW.has(m) ? K.kw : K.text)},
  {re: /^\d+(\.\d+)?/, color: () => K.num},
  {re: /^\s+/, color: () => K.text},
  {re: /^./, color: () => K.text},
];

export const tokenize = (line: string, lang: Lang): Tok[] => {
  if (lang === 'text') return [{t: line, c: K.text}];
  if (lang === 'json') {
    const m = line.match(/^(\s*)("(?:[^"\\]|\\.)*")(\s*:\s*)(.*)$/);
    if (m) {
      const rest = m[4];
      const rc = /^"/.test(rest) ? K.str : /^\d/.test(rest) ? K.num : K.text;
      return [{t: m[1], c: K.text}, {t: m[2], c: K.attr}, {t: m[3], c: K.text}, {t: rest, c: rc}];
    }
    return [{t: line, c: K.text}];
  }
  const out: Tok[] = [];
  let s = line;
  let prev = '';
  while (s.length) {
    for (const r of RULES) {
      const m = s.match(r.re);
      if (m) {
        out.push({t: m[0], c: r.color(m[0], prev)});
        prev = m[0];
        s = s.slice(m[0].length);
        break;
      }
    }
  }
  return out;
};

export const CodeLine: React.FC<{text: string; lang: Lang}> = ({text, lang}) => (
  <>
    {tokenize(text, lang).map((tk, i) => (
      <span key={i} style={{color: tk.c}}>
        {tk.t}
      </span>
    ))}
  </>
);
