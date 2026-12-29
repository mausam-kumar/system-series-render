/**
 * Animated Mermaid diagrams (owner 2026-12-28: "for diagrams use mermaid … premium looking").
 * Each lesson's diagrams.ts holds the SVGs that production/tools/mermaid/render.mjs made from lessons/<ID>/diagrams/*.mmd, drawn with
 * the same Inter woff2 files Remotion loads, so every label fits exactly. This file only adds motion: each step names
 * pieces of the diagram and the frame they appear at, and a per-frame <style> fades / grows / draws them.
 *
 * Piece keys:
 *   'k'        flowchart node k            (fades up)
 *   'a>b'      flowchart edge a → b        (draws along its length, arrowhead at the end, label fades)
 *   'bar:id'   gantt bar with that task id (grows from its left edge, label fades)
 *   '$css'     any CSS selector inside this diagram (fades)
 * Pieces not named in any step are shown from the start (axes, lane names, group frames).
 * focus: [key, from, to][] puts a soft glow on a piece, fading in and out (no one-frame switches).
 */
import React from 'react';
import {clamp01} from './clock';

export type Step = {keys: string[]; at: number; dur?: number};
type Focus = [string, number, number];

const ease = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);

function sel(name: string, key: string): {shape: string; label?: string; kind: 'node' | 'edge' | 'bar' | 'css'} {
  const P = `#mmd-${name}`;
  if (key.startsWith('$')) return {shape: `${P} ${key.slice(1)}`, kind: 'css'};
  if (key.startsWith('bar:')) {
    const id = key.slice(4);
    return {shape: `${P} rect[id="mmd-${name}-${id}"]`, label: `${P} text[id="mmd-${name}-${id}-text"]`, kind: 'bar'};
  }
  if (key.includes('>')) {
    const [a, b] = key.split('>');
    return {shape: `${P} path[id^="mmd-${name}-L_${a}_${b}_"]`, label: `${P} .edgeLabel [data-id^="L_${a}_${b}_"]`, kind: 'edge'};
  }
  return {shape: `${P} g.node[id^="mmd-${name}-flowchart-${key}-"]`, kind: 'node'};
}

export const Diagram: React.FC<{
  diagrams: Record<string, string>; name: string; f: number; x: number; y: number; w: number; h: number; o?: number; steps?: Step[]; focus?: Focus[]; dim?: [string[], number][];
}> = ({diagrams, name, f, x, y, w, h, o = 1, steps = [], focus = [], dim = []}) => {
  const raw = diagrams[name];
  if (!raw || o <= 0) return null;
  const svg = raw.replace(/<svg([^>]*?)\swidth="[^"]*"/, '<svg$1 width="100%"').replace(/<svg([^>]*?)\sheight="[^"]*"/, '<svg$1 height="100%"')
    .replace(/<svg /, '<svg preserveAspectRatio="xMidYMid meet" ');
  let css = '';
  for (const s of steps) {
    const p = ease((f - s.at) / (s.dur ?? 14));
    for (const k of s.keys) {
      const q = sel(name, k);
      if (q.kind === 'node' || q.kind === 'css') {
        css += `${q.shape}{opacity:${p};transform-box:fill-box;translate:0 ${(1 - p) * 14}px;}\n`;
      } else if (q.kind === 'bar') {
        css += `${q.shape}{transform-box:fill-box;transform-origin:left center;transform:scaleX(${Math.max(0.0001, p)});opacity:${clamp01(p * 6)};}\n`;
        css += `${q.label}{opacity:${clamp01((p - 0.55) / 0.45)};}\n`;
      } else {
        const L = 4000;
        css += `${q.shape}{stroke-dasharray:${L} ${L} !important;stroke-dashoffset:${(1 - p) * L}px !important;opacity:${p > 0 ? 1 : 0};${p < 0.97 ? 'marker-end:none;marker-start:none;' : ''}}\n`;
        if (q.label) css += `${q.label}{opacity:${clamp01((p - 0.6) / 0.4)};}\n`;
      }
    }
  }
  for (const [k, a, b] of focus) {
    const v = clamp01((f - a) / 8) * (1 - clamp01((f - b) / 8));
    if (v <= 0) continue;
    const q = sel(name, k);
    css += `${q.shape}{filter:drop-shadow(0 0 ${18 * v}px rgba(255,255,255,${0.55 * v})) drop-shadow(0 0 ${6 * v}px rgba(196,181,253,${0.9 * v})) !important;}\n`;
  }
  for (const [keys, v] of dim) {
    for (const k of keys) {
      const q = sel(name, k);
      css += `${q.shape}{opacity:${1 - 0.7 * v} !important;}\n${q.label ? `${q.label}{opacity:${1 - 0.7 * v} !important;}\n` : ''}`;
    }
  }
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: o}}>
      <style>{css}</style>
      <div style={{width: '100%', height: '100%'}} dangerouslySetInnerHTML={{__html: svg}} />
    </div>
  );
};
