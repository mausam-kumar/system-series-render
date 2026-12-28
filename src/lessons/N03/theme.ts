/**
 * N03's copy of the N02 look (owner 2026-12-27: "colors look too boring and old type"; N03 keeps it). Only N03 imports
 * this file, so N01, N02 and the shared system tokens are unchanged. Same meaning per colour as system LANE (green client, amber waiting, red blocker,
 * pink painted, blue server), in brighter modern tones; glass panels on a deep blue-black with soft colour glows.
 *
 * Highlights fade: fw(f, a, b) is a 0–1 amount (in over 8 frames at a, out over 8 frames at b) and ring(v) draws the
 * focus ring at that strength, so no highlight switches on or off in one frame.
 */
import type React from 'react';
import {FONT, MONO, SYS as BASE, on} from '../../system';

export {FONT, MONO};

export const LANE = {
  server: '#818CF8', // indigo = server
  client: '#34D399', // emerald = client / done
  stream: '#A78BFA', // violet
  wait: '#FBBF24', // amber = waiting / downloading
  commit: '#F472B6', // pink = painted
  error: '#FB7185', // rose = blocker
  idle: '#64748B',
};

export const SYS = {...BASE, desk: '#070A12', panel: '#111727', text: '#F8FAFC', dim: '#94A3B8'};

/** Accent of the focus ring: a cool white with a cyan glow. */
export const ring = (v: boolean | number | undefined | null): string | undefined => {
  const g = typeof v === 'number' ? Math.max(0, Math.min(1, v)) : v ? 1 : 0;
  return g > 0.001 ? `0 0 0 ${(5 * g).toFixed(2)}px rgba(236,254,255,${g.toFixed(3)}), 0 0 40px 12px rgba(56,189,248,${(0.4 * g).toFixed(3)})` : undefined;
};
export const FOCUS_RING = ring(1) as string;

/** 0–1 focus amount for the window [a, b): fades in at a and out at b (8 frames each). */
export const fw = (f: number, a: number, b: number) => on(f, a, 8) * (1 - on(f, b, 8));

/** Glass panel look for cards and boxes. */
export const PANEL_BG = 'linear-gradient(180deg, rgba(30,41,66,0.92) 0%, rgba(17,23,39,0.94) 100%)';
export const PANEL_BORDER = '1px solid rgba(148,163,184,0.22)';
export const PANEL_SHADOW = '0 20px 50px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)';
export const panel = (o = 1): React.CSSProperties => ({background: PANEL_BG, border: PANEL_BORDER, boxShadow: PANEL_SHADOW, opacity: o});

/** Code colours (HTML/CSS): tags, attribute names, strings, comments. */
export const CODE = {tag: '#F472B6', attr: '#7DD3FC', str: '#FCD34D', punct: '#94A3B8', text: '#E2E8F0', comment: '#64748B', prop: '#A5B4FC'};
