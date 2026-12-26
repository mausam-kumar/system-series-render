/**
 * The one label (FORMAT-SYSTEM §4), in the bottom strip, 34 px Inter semibold. At most one at a time; the caller resolves
 * the priority ("Pause and think" > condition / "Illustration" > "Optional" > shortcut) with `pickLabel`.
 * The pause label draws its pause icon as SVG (no emoji: the cloud render's Linux font draws emoji differently).
 */
import React from 'react';
import {interpolate} from 'remotion';
import {FONT, SYS, SAFE_BOTTOM, BAND} from './tokens';

export type LabelKind = 'pause' | 'condition' | 'optional' | 'shortcut';
export type LabelSpan = {from: number; to: number; text: string; kind: LabelKind};
const RANK: Record<LabelKind, number> = {pause: 3, condition: 2, optional: 1, shortcut: 0};

/** The winning label at frame f, and how far it has faded in (spans cross-fade over 9 frames). */
export const pickLabel = (spans: LabelSpan[], f: number) => {
  const live = spans.filter((s) => f >= s.from && f < s.to).sort((a, b) => RANK[b.kind] - RANK[a.kind]);
  const s = live[0];
  if (!s) return null;
  const o = Math.min(interpolate(f, [s.from, s.from + 9], [0, 1], {extrapolateRight: 'clamp'}), interpolate(f, [s.to - 9, s.to], [1, 0], {extrapolateLeft: 'clamp'}));
  return {span: s, o};
};

/** Opt-in (E03 S34: "focus on the T1 part of the label"): while f is in [from, to), the part of the label text equal to
 * `text` gets the kit's neutral band. Default off, so existing lessons are unchanged. */
export type LabelHighlight = {text: string; from: number; to: number};
export const StripLabel: React.FC<{spans: LabelSpan[]; f: number; highlight?: LabelHighlight}> = ({spans, f, highlight}) => {
  const p = pickLabel(spans, f);
  if (!p) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: SAFE_BOTTOM + 8, height: 1080 - SAFE_BOTTOM - 16, display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: p.o}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONT, fontSize: SYS.label, fontWeight: 600, color: '#FFFFFF', padding: '6px 26px', borderRadius: 12,
        background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.10)', whiteSpace: 'nowrap'}}>
        {p.span.kind === 'pause' ? (
          <svg width={30} height={30} viewBox="0 0 30 30">
            <rect x={5} y={3} width={7} height={24} rx={2} fill="#FFFFFF" />
            <rect x={18} y={3} width={7} height={24} rx={2} fill="#FFFFFF" />
          </svg>
        ) : null}
        {highlight && f >= highlight.from && f < highlight.to && p.span.text.includes(highlight.text) ? (() => {
          const i = p.span.text.indexOf(highlight.text);
          return <span>{p.span.text.slice(0, i)}<span style={{padding: '2px 8px', margin: '0 -8px', borderRadius: 8, background: BAND.bg, boxShadow: BAND.edge}}>{highlight.text}</span>{p.span.text.slice(i + highlight.text.length)}</span>;
        })() : p.span.text}
      </div>
    </div>
  );
};
