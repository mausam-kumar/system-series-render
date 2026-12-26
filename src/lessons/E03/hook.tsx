/**
 * E03 S02–S02b: the two real phone-size frames of the same moment (EV1, captures/hook-frames.json), side by side and the
 * same size. Also the small pair used again in S32 and S33 (PhonePair).
 */
import React from 'react';
import {FONT, SYS, FOCUS_RING, FOCUS_RING_LIGHT, PhoneFrame, phoneSize, on, pulse, span, Rect} from '../../system';
import {at, mid, T, pick} from './clock';
import framesJson from './captures/hook-frames.json';
import blockingPng from './captures/hook-blocking.png';
import deferPng from './captures/hook-defer.png';

export {blockingPng, deferPng};
const HF = framesJson;
/** "about 0.4 s after Enter": the chosen moment, from the data (hook-frames.json#chosenMoment.afterNavMs). */
export const MOMENT = `about ${(HF.chosenMoment.afterNavMs / 1000).toFixed(1)} s after Enter`;

// the frames are 390 × 844 CSS px; shown at 1.05 screen px per CSS px (body text 16 px → 16.8 px), cropped to the top 700
const PW = 410, CROP = 700;
const PS = phoneSize(PW, CROP, false);
const S = PW / 390;
const Y = 150; // the titles sit 62 px above (y ≈ 88), clear of the top edge
const XL = 960 - 90 - PS.w, XR = 960 + 90;
/** A rect on the page, in the page's own CSS px, as screen px (the bezel is 14 px). */
const pageRect = (x: number, y0: number, y1: number, x0 = 6, x1 = 384): Rect => ({x: x + 14 + x0 * S, y: Y + 14 + y0 * S, w: (x1 - x0) * S, h: (y1 - y0) * S});

const LightRing: React.FC<{r: Rect | null}> = ({r}) => (r ? <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 14, boxShadow: FOCUS_RING_LIGHT}} /> : null);
const Ring: React.FC<{r: Rect | null; radius?: number}> = ({r, radius = 34}) => (r ? <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: radius, boxShadow: FOCUS_RING}} /> : null);

export const Hook: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.hook[0], T.hook[1]);
  if (o <= 0) return null;
  // one focus at a time: a band-like light ring on the cream page, or the ring on a whole frame
  const light = pick<Rect>(f, [
    [at('S02', 1), at('S02', 2), pageRect(XR, 0, 46, 0, 390)], // the header, "Weekend getaways"
    [at('S02b', 1), mid('S02b', 1, 0.6), pageRect(XR, 250, CROP)], // the heading, the form and the first card
    [mid('S02b', 1, 0.6), at('S02b', 2), pageRect(XR, 54, 244)], // the empty photo area
  ]);
  const frameL: Rect = {x: XL, y: Y, w: PS.w, h: PS.h}, frameR: Rect = {x: XR, y: Y, w: PS.w, h: PS.h};
  const both: Rect = {x: XL, y: Y, w: XR + PS.w - XL, h: PS.h};
  const ring = pick<Rect>(f, [
    [at('S02', 2), at('S02b', 0), both],
    [at('S02b', 0), at('S02b', 1), frameL],
  ]);
  void frameR;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <PhoneFrame x={XL} y={Y} w={PW} cropH={CROP} src={blockingPng} title="plain script in the head" />
      <PhoneFrame x={XR} y={Y} w={PW} cropH={CROP} src={deferPng} title="with defer" />
      {/* the header band sits on the dark header, so the kit's dark-capture ring style is used there */}
      {light && f < at('S02', 2) ? <Ring radius={14} r={{x: light.x - 4, y: light.y - 4, w: light.w + 8, h: light.h + 8}} /> : <LightRing r={light} />}
      <Ring r={ring} />
      <div style={{position: 'absolute', left: 0, right: 0, top: Y + PS.h + 30, textAlign: 'center', fontFamily: FONT, fontSize: 36, fontWeight: 700, color: SYS.text}}>
        <span style={{display: 'inline-block', transform: `scale(${1 + 0.1 * pulse(f, mid('S02', 2, 0.6))})`, textShadow: pulse(f, mid('S02', 2, 0.6)) > 0 ? `0 0 ${18 * pulse(f, mid('S02', 2, 0.6))}px rgba(255,255,255,0.85)` : undefined}}>{MOMENT}</span>
      </div>
    </div>
  );
};

/** The two frames small, side by side, with a word above each (S32 b2, S33 b4). Thumbnails: the top of the page only. */
export const PhonePair: React.FC<{x: number; y: number; w: number; crop: number; gap: number; o: number; titles?: [string, string]; under?: string; s2?: boolean}> = ({x, y, w, crop, gap, o, titles, under}) => {
  if (o <= 0) return null;
  const ps = phoneSize(w, crop, false);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {[blockingPng, deferPng].map((src, i) => (
        <React.Fragment key={i}>
          <PhoneFrame x={x + i * (ps.w + gap)} y={y} w={w} cropH={crop} src={src} title={titles?.[i]} />
          {under ? <div style={{position: 'absolute', left: x + i * (ps.w + gap), width: ps.w, top: y + ps.h + 14, textAlign: 'center', fontFamily: FONT, fontSize: 72, fontWeight: 800, color: SYS.text, lineHeight: 1}}>{under}</div> : null}
        </React.Fragment>
      ))}
    </div>
  );
};
export const pairSize = (w: number, crop: number, gap: number) => {
  const ps = phoneSize(w, crop, false);
  return {w: 2 * ps.w + gap, h: ps.h, one: ps};
};
void on;
