/**
 * `lab` layout pieces for desktop-size captures (FORMAT-SYSTEM §2, §6.3), first needed by E02.
 * DesktopShot: a real headless-Chrome screenshot of a desktop viewport (CSS px × deviceScaleFactor), cropped to a CSS
 * box and drawn at `s` screen px per CSS px (s ≥ 1 keeps 16 px body text ≥ 16 px on screen), in a plain browser frame.
 * Focus = the kit's soft band on a CSS box of the page; `outline` = the captured focus path. Both are drawn on the light page
 * with FOCUS_RING_LIGHT (white outline with dark keylines), so they show on cream (E02 G7 r1 fix 3).
 * WidgetShot: one captured widget crop (a PNG of a CSS box at 2×) at `s`, with an optional name above it (≥ 34 px), an
 * optional second crop cross-fading over it, and `fill` = a composite of two crops of the same box (left of a CSS x from
 * the second, right of it from the first), used only where both crops are real captures of the same widget.
 */
import React from 'react';
import {Img} from 'remotion';
import {FONT, SYS, BAND, FOCUS_RING, FOCUS_RING_LIGHT} from './tokens';
import {Rect} from './parts';

export type CssBox = {x0: number; x1: number; y0: number; y1: number};
const PAGE_BG = '#FBF8F2'; // the lab page's background, sampled from page-radio.png (251, 248, 242)
const RING_OUT = 10; // FOCUS_RING_LIGHT's reach outside its box (2 + 6 + 2 px)

export const DesktopShot: React.FC<{x: number; y: number; s: number; box: CssBox; src: string; srcB?: {src: string; o: number}; pageW: number;
  band?: CssBox | null; outline?: {r: CssBox; o: number} | null; o?: number; dim?: number; children?: React.ReactNode;
  avoid?: CssBox[] /* text boxes on the page the ring must clear by ≥ 4 px, and the card edges (optional build-time check, E02 G7 r2/r3) */;
  pad?: {t: number; b: number} /* screen px of page-coloured padding inside the card, above and below the crop (E02 G7 r3) */}> = ({x, y, s, box, src, srcB, pageW, band, outline, o = 1, dim = 0, children, avoid, pad}) => {
  if (o <= 0) return null;
  const pt = pad?.t ?? 0, pb = pad?.b ?? 0;
  const w = (box.x1 - box.x0) * s, h = (box.y1 - box.y0) * s, H = h + pt + pb;
  const r = (b: CssBox): Rect => ({x: (b.x0 - box.x0) * s, y: (b.y0 - box.y0) * s + pt, w: (b.x1 - b.x0) * s, h: (b.y1 - b.y0) * s});
  if (avoid) {
    // the ring reaches 10 px outside its rect (FOCUS_RING_LIGHT); the band pads 6 × 4 px, the outline 6 px; all in screen px
    const check = (r: CssBox, padX: number, padY: number, what: string) => {
      const ox = (padX + RING_OUT + 4) / s, oy = (padY + RING_OUT + 4) / s;
      const e = {x0: r.x0 - ox, x1: r.x1 + ox, y0: r.y0 - oy, y1: r.y1 + oy};
      for (const t of avoid) {
        const inside = t.x0 >= r.x0 && t.x1 <= r.x1 && t.y0 >= r.y0 && t.y1 <= r.y1;
        if (!inside && t.x0 < e.x1 && t.x1 > e.x0 && t.y0 < e.y1 && t.y1 > e.y0) throw new Error(`DesktopShot ${what} ${JSON.stringify(r)}: its ring comes within 4 px of text ${JSON.stringify(t)}`);
      }
    };
    // the ring's outer edge must also sit ≥ 4 px inside the card's visible edges (screen px)
    const edge = (rr: CssBox, padX: number, padY: number, what: string) => {
      const q = r(rr), m = RING_OUT + 4;
      if (q.x - padX - m < 0 || q.y - padY - m < 0 || q.x + q.w + padX + m > w || q.y + q.h + padY + m > H) throw new Error(`DesktopShot ${what} ${JSON.stringify(rr)}: its ring comes within 4 px of the shot's edge`);
    };
    if (band) { check(band, 6, 4, 'band'); edge(band, 6, 4, 'band'); }
    if (outline) { check(outline.r, 6, 6, 'outline'); edge(outline.r, 6, 6, 'outline'); }
  }
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: H, opacity: o}}>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 18, border: '2px solid rgba(255,255,255,0.18)', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', background: pad ? PAGE_BG : '#0F1626'}}>
        <div style={{position: 'absolute', left: 0, top: pt, width: w, height: h, overflow: 'hidden'}}>
          <Img src={src} style={{position: 'absolute', left: -box.x0 * s, top: -box.y0 * s, width: pageW * s}} />
          {srcB && srcB.o > 0 ? <Img src={srcB.src} style={{position: 'absolute', left: -box.x0 * s, top: -box.y0 * s, width: pageW * s, opacity: srcB.o}} /> : null}
        </div>
        {dim > 0 ? <div style={{position: 'absolute', inset: 0, background: '#0B0D12', opacity: dim * 0.6}} /> : null}
      </div>
      {children}
      {band ? (() => {
        const b = r(band);
        return <div style={{position: 'absolute', left: b.x - 6, top: b.y - 4, width: b.w + 12, height: b.h + 8, borderRadius: 12, background: BAND.bg, boxShadow: FOCUS_RING_LIGHT}} />;
      })() : null}
      {outline && outline.o > 0 ? (() => {
        const b = r(outline.r);
        return <div style={{position: 'absolute', left: b.x - 6, top: b.y - 6, width: b.w + 12, height: b.h + 12, borderRadius: 12, boxShadow: FOCUS_RING_LIGHT, opacity: outline.o}} />;
      })() : null}
    </div>
  );
};
/** Screen rect of a CSS box inside a DesktopShot drawn at (x, y, s) from `box`. */
export const deskRect = (x: number, y: number, s: number, box: CssBox, part: CssBox): Rect =>
  ({x: x + (part.x0 - box.x0) * s, y: y + (part.y0 - box.y0) * s, w: (part.x1 - part.x0) * s, h: (part.y1 - part.y0) * s});

export const WidgetShot: React.FC<{x: number; y: number; s: number; cssW: number; cssH: number; src: string; srcB?: {src: string; o: number; pad?: number};
  fill?: {src: string; cssX: number; o?: number} | null; name?: string; nameFocus?: boolean; band?: boolean; ring?: boolean; o?: number; dim?: number;
  outline?: {r: CssBox; o: number} | null /* a thin outline on a detail of the crop */}> = ({x, y, s, cssW, cssH, src, srcB, fill, name, band, ring, o = 1, dim = 0, outline}) => {
  if (o <= 0) return null;
  const w = cssW * s, h = cssH * s;
  const pad = srcB?.pad ?? 0; // a second crop with a margin (e.g. the focus crops: 8 CSS px each side)
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: o}}>
      {name ? <div style={{position: 'absolute', left: 0, top: -58, fontFamily: FONT, fontSize: 38, fontWeight: 700, color: SYS.text, whiteSpace: 'nowrap'}}>{name}</div> : null}
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 16, border: '2px solid rgba(255,255,255,0.18)', background: '#FAF7F0', boxShadow: '0 20px 60px rgba(0,0,0,0.45)'}}>
        <Img src={src} style={{position: 'absolute', left: 0, top: 0, width: w}} />
        {fill ? (
          <div style={{position: 'absolute', left: 0, top: 0, width: fill.cssX * s, height: h, overflow: 'hidden', opacity: fill.o ?? 1}}>
            <Img src={fill.src} style={{position: 'absolute', left: 0, top: 0, width: w}} />
          </div>
        ) : null}
        {srcB && srcB.o > 0 ? <Img src={srcB.src} style={{position: 'absolute', left: -pad * s, top: -pad * s, width: (cssW + 2 * pad) * s, opacity: srcB.o}} /> : null}
        {dim > 0 ? <div style={{position: 'absolute', inset: 0, background: '#0B0D12', opacity: dim * 0.6}} /> : null}
      </div>
      {band ? <div style={{position: 'absolute', left: -10, top: -8, width: w + 20, height: h + 16, borderRadius: 18, background: BAND.bg, boxShadow: BAND.edge}} /> : null}
      {ring ? <div style={{position: 'absolute', left: -10, top: -8, width: w + 20, height: h + 16, borderRadius: 18, boxShadow: FOCUS_RING}} /> : null}
      {outline && outline.o > 0 ? (
        // a thin outline (2 px white between 1 px dark keylines, no glow): a detail inside the crop, not a second focus (G7 r2 E)
        <div style={{position: 'absolute', left: outline.r.x0 * s - 3, top: outline.r.y0 * s - 3, width: (outline.r.x1 - outline.r.x0) * s + 6, height: (outline.r.y1 - outline.r.y0) * s + 6,
          borderRadius: 8, boxShadow: '0 0 0 1px #0B0D12, 0 0 0 3px #FFFFFF, 0 0 0 4px #0B0D12', opacity: outline.o}} />
      ) : null}
    </div>
  );
};
