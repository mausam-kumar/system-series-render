/**
 * `lab` layout pieces for phone-size captures (FORMAT-SYSTEM §2, §6.3).
 * PhoneFrame: a real headless-Chrome screenshot (390 CSS px wide at 3×) in a plain phone frame, cropped to the content
 * column, scaled so body text stays ≥ 16 px on screen (scale ≥ 1 screen px per CSS px). Headless shots have no address
 * bar, so the kit draws one from the captured href (url-state.json), real text only.
 * Focus = the kit's soft band on a row of the capture, given in the page's own CSS pixels.
 */
import React from 'react';
import {Img} from 'remotion';
import {FONT, MONO, LANE, SYS, BAND} from './tokens';
import {Rect, on} from './parts';

export const CSS_W = 390;
export const ADDR_H = 70;
const BEZEL = 14;

/** A band on the page (CSS px), on the whole address bar, or on characters [a, b) of the address text (host + path). */
export type Band = {y0: number; y1: number; x0?: number; x1?: number} | 'address' | {chars: [number, number]};
const ADDR_CHW = 30 * 0.6, ADDR_X = 14 + 20; // the address text: 30 px mono, from the bar's inner padding
export type PhoneProps = {
  x: number; y: number; w: number; // screen width of the page (px); scale = w / 390
  cropTop?: number; cropH: number; // CSS px of the page shown
  src?: string; // screenshot (1170 px wide)
  address?: {host: string; path: string} | null;
  band?: Band | null;
  outline?: {r: {y0: number; y1: number; x0: number; x1: number}; color: string; o: number} | null; // a coloured outline on a page part (e.g. red = discarded)
  title?: string; titleFocus?: boolean; titlePulse?: number; // titlePulse 0–1: the name grows and brightens once, with no outline // a name above the frame (≥ 34 px)
  o?: number; dim?: number;
  children?: (s: number) => React.ReactNode; // a kit-drawn page instead of (or over) the screenshot, in CSS px × s
  srcB?: {src: string; o: number}; // a second shot cross-fading over the first
};

export const phoneSize = (w: number, cropH: number, address: boolean) => {
  const s = w / CSS_W;
  return {s, w: w + BEZEL * 2, h: cropH * s + (address ? ADDR_H : 0) + BEZEL * 2};
};

export const PhoneFrame: React.FC<PhoneProps> = ({x, y, w, cropTop = 0, cropH, src, address, band, outline, title, titleFocus, titlePulse = 0, o = 1, dim = 0, children, srcB}) => {
  if (o <= 0) return null;
  const s = w / CSS_W;
  const ah = address ? ADDR_H : 0;
  const pageTop = BEZEL + ah;
  const bandRect = (b: Band): Rect =>
    b === 'address' ? {x: BEZEL, y: BEZEL, w, h: ah} :
    'chars' in b ? {x: BEZEL + ADDR_X + b.chars[0] * ADDR_CHW, y: BEZEL + (ah - 50) / 2, w: (b.chars[1] - b.chars[0]) * ADDR_CHW, h: 50} : {x: BEZEL + (b.x0 ?? 0) * s, y: pageTop + (b.y0 - cropTop) * s, w: ((b.x1 ?? CSS_W) - (b.x0 ?? 0)) * s, h: (b.y1 - b.y0) * s};
  const size = phoneSize(w, cropH, !!address);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: size.w, height: size.h, opacity: o}}>
      {title ? (
        <div style={{position: 'absolute', left: 0, right: 0, top: -62, textAlign: 'center', fontFamily: FONT, fontSize: 38, fontWeight: 700, color: SYS.text}}>
          <span style={{padding: '2px 14px', borderRadius: 10, background: titleFocus ? 'rgba(255,255,255,0.16)' : undefined, boxShadow: titleFocus ? BAND.edge : undefined, display: 'inline-block',
            transform: titlePulse > 0 ? `scale(${1 + 0.08 * titlePulse})` : undefined, textShadow: titlePulse > 0 ? `0 0 ${18 * titlePulse}px rgba(255,255,255,${0.85 * titlePulse})` : undefined}}>{title}</span>
        </div>
      ) : null}
      <div style={{position: 'absolute', inset: 0, borderRadius: 34, background: '#1A1D24', border: '2px solid rgba(255,255,255,0.18)', boxShadow: '0 30px 80px rgba(0,0,0,0.5)'}} />
      {address ? (
        <div style={{position: 'absolute', left: BEZEL, top: BEZEL, width: w, height: ah, borderRadius: '22px 22px 0 0', background: '#2A2E37', display: 'flex', alignItems: 'center', padding: '0 14px', boxSizing: 'border-box'}}>
          <div style={{flex: 1, height: 50, borderRadius: 25, background: '#14171D', display: 'flex', alignItems: 'center', padding: '0 20px', fontFamily: MONO, fontSize: 30, whiteSpace: 'nowrap', overflow: 'hidden'}}>
            <span style={{color: SYS.dim}}>{address.host}</span>
            <span style={{color: SYS.text}}>{address.path}</span>
          </div>
        </div>
      ) : null}
      <div style={{position: 'absolute', left: BEZEL, top: pageTop, width: w, height: cropH * s, overflow: 'hidden', borderRadius: address ? '0 0 22px 22px' : 22, background: '#0F1626'}}>
        {src ? <Img src={src} style={{position: 'absolute', left: 0, top: -cropTop * s, width: w}} /> : null}
        {srcB && srcB.o > 0 ? <Img src={srcB.src} style={{position: 'absolute', left: 0, top: -cropTop * s, width: w, opacity: srcB.o}} /> : null}
        {children ? children(s) : null}
        {dim > 0 ? <div style={{position: 'absolute', inset: 0, background: '#0B0D12', opacity: dim * 0.6}} /> : null}
      </div>
      {band ? (() => {
        const r = bandRect(band);
        const m = typeof band === 'object' && 'chars' in band ? 2 : 6; // a band on address characters hugs them: it must not cut the glyph either side (G7 v2 polish 1)
        return <div style={{position: 'absolute', left: r.x - m, top: r.y - 4, width: r.w + 2 * m, height: r.h + 8, borderRadius: 12, background: BAND.bg, boxShadow: BAND.edge}} />;
      })() : null}
      {outline && outline.o > 0 ? (() => {
        const r = bandRect(outline.r);
        return <div style={{position: 'absolute', left: r.x - 6, top: r.y - 6, width: r.w + 12, height: r.h + 12, borderRadius: 14, border: `6px solid ${outline.color}`, opacity: outline.o}} />;
      })() : null}
    </div>
  );
};

/** An empty phone-shaped outline (the page "before we look"), the same size as a PhoneFrame. */
export const PhoneOutline: React.FC<{x: number; y: number; w: number; h: number; p: number}> = ({x, y, w, h, p}) => {
  if (p <= 0) return null;
  const per = 2 * (w + h);
  return (
    <svg style={{position: 'absolute', left: x, top: y}} width={w} height={h}>
      <rect x={3} y={3} width={w - 6} height={h - 6} rx={34} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={5} strokeDasharray={`${per} ${per}`} strokeDashoffset={per * (1 - p)} />
    </svg>
  );
};

// the lab page's own CSS sizes (px in the page, multiplied by the frame's scale; ≥ 16 px on screen at s ≥ 1.07)
const PAGE = {heading: 20, chip: 15, chipH: 30, headH: 52, pad: 16};
/** A page part redrawn by the kit from captured text only (no screenshot was saved): heading + day chips. */
export const DrawnHeading: React.FC<{s: number; heading: string; days: string[]; active: string; activeOutline?: {color: string; o: number} | null; focusDay?: string | null /* the kit's band on that chip */}> = ({s, heading, days, active, activeOutline, focusDay}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: CSS_W * s, fontFamily: FONT}}>
    <div style={{height: PAGE.headH * s, display: 'flex', alignItems: 'center', padding: `0 ${PAGE.pad * s}px`, background: '#1B2333', fontSize: PAGE.heading * s, fontWeight: 700, color: '#E8ECF4'}}>{heading}</div>
    <div style={{display: 'flex', gap: 8 * s, padding: `${12 * s}px ${PAGE.pad * s}px`}}>
      {days.map((d) => (
        <div key={d} style={{height: PAGE.chipH * s, padding: `0 ${14 * s}px`, borderRadius: 15 * s, display: 'flex', alignItems: 'center', fontSize: PAGE.chip * s,
          background: d === active ? '#E8ECF4' : 'transparent', color: d === active ? '#111827' : '#E8ECF4', border: `${1.5 * s}px solid rgba(232,236,244,0.45)`,
          boxShadow: d === active && activeOutline && activeOutline.o > 0 ? `0 0 0 ${6}px ${activeOutline.color}` : undefined, position: 'relative'}}>{d}
          {focusDay === d ? <div style={{position: 'absolute', left: -8, right: -8, top: -6, bottom: -6, borderRadius: 18 * s, background: BAND.bg, boxShadow: BAND.edge}} /> : null}</div>
      ))}
    </div>
  </div>
);

/** A caption under a capture (a status code, a frame name). */
export const CaptureCaption: React.FC<{x: number; y: number; w: number; text: string; o: number; color?: string}> = ({x, y, w, text, o, color}) =>
  o > 0 ? <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: 'center', opacity: o, fontFamily: FONT, fontSize: 36, fontWeight: 700, color: SYS.text}}>
    <span style={{padding: '4px 18px', borderRadius: 12, border: color ? `3px solid ${color}` : undefined}}>{text}</span></div> : null;
export {on as captureOn};

/** A crop of one part of a phone screenshot (CSS px box [x0, x1) × [y0, y1) of a 390-CSS-px-wide shot), at `s` screen px per CSS px,
 * in a plain rounded frame. `partRect` gives a part's screen rectangle, so the lesson can point a line at it. */
export type CropBox = {x0: number; x1: number; y0: number; y1: number};
export const cropPartRect = (x: number, y: number, s: number, box: CropBox, part: CropBox): Rect =>
  ({x: x + (part.x0 - box.x0) * s, y: y + (part.y0 - box.y0) * s, w: (part.x1 - part.x0) * s, h: (part.y1 - part.y0) * s});
export const CaptureCrop: React.FC<{x: number; y: number; s: number; src: string; box: CropBox; o: number}> = ({x, y, s, src, box, o}) =>
  o > 0 ? (
    <div style={{position: 'absolute', left: x, top: y, width: (box.x1 - box.x0) * s, height: (box.y1 - box.y0) * s, opacity: o, overflow: 'hidden', borderRadius: 18,
      border: '2px solid rgba(255,255,255,0.18)', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', background: '#0F1626'}}>
      <Img src={src} style={{position: 'absolute', left: -box.x0 * s, top: -box.y0 * s, width: CSS_W * s}} />
    </div>
  ) : null;
