/**
 * Browser window showing a REAL screenshot (captured from the running app). Neutral chrome: one tab and an address bar.
 * `view` picks the part of the screenshot to show (in screenshot pixels), so the result is big enough to read;
 * `focus` draws one box around the thing being talked about. A new screenshot cross-fades in at `swapAt`.
 */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {FONT, K} from './tokens';
import {fade} from './timeline';

export type Rect = {x: number; y: number; w: number; h: number};

export const BROWSER_BAR = 50;
export const BROWSER_URL = 64;
/** Where a point of the screenshot lands inside the browser window (window coordinates).
 * React additions (optional): `consoleH` = height of the DevTools console docked under the page; `top` = the crop is
 * pinned to the top of the page area (scale from the width only), so content never jumps when the console opens. */
export const shotToWindow = (w: number, h: number, view: Rect, x: number, y: number, consoleH = 0, top = false) => {
  const cw = w;
  const ch = h - BROWSER_BAR - BROWSER_URL - consoleH;
  const scale = top ? cw / view.w : Math.min(cw / view.w, ch / view.h);
  const ox = (cw - view.w * scale) / 2 - view.x * scale;
  const oy = top ? -view.y * scale : (ch - view.h * scale) / 2 - view.y * scale;
  return {x: ox + x * scale, y: BROWSER_BAR + BROWSER_URL + oy + y * scale, scale};
};

export const BrowserWindow: React.FC<{
  w: number;
  h: number;
  f: number;
  tabTitle: string;
  url: string; // what is typed in the address bar so far
  typingUrl?: boolean;
  urlFocus?: boolean;
  shot?: string | null; // public/ path; null = blank page
  prevShot?: string | null;
  prevView?: Rect; // the previous screenshot's crop, when it differs
  swapAt?: number;
  shotSize?: {w: number; h: number};
  view?: Rect;
  focus?: Rect | null;
  top?: boolean; // React addition: pin the crop to the top (see shotToWindow)
  consoleH?: number; // React addition: a DevTools console docked under the page (0 = closed)
  consolePanel?: React.ReactNode;
  focusMargin?: number; // optional (E06+): how far the focus box draws outside its target (default 10, as before)
  tabFocus?: boolean; // optional (E06+): outline the tab title (the page's document.title)
  tabFontSize?: number; // optional (E06+): tab title size (default 20, as before)
}> = (p) => {
  const barH = BROWSER_BAR;
  const urlH = BROWSER_URL;
  const cw = p.w;
  const consoleH = p.consoleH ?? 0;
  const ch = p.h - barH - urlH - consoleH;
  const S = p.shotSize ?? {w: 1280, h: 800};
  const v = p.view ?? {x: 0, y: 0, w: S.w, h: S.h};
  const place = (vv: Rect) => {
    const scale = p.top ? cw / vv.w : Math.min(cw / vv.w, ch / vv.h);
    return {scale, ox: (cw - vv.w * scale) / 2 - vv.x * scale, oy: p.top ? -vv.y * scale : (ch - vv.h * scale) / 2 - vv.y * scale};
  };
  const {scale, ox, oy} = place(v);
  const a = p.swapAt === undefined ? 1 : fade(p.f, p.swapAt, 10);
  const img = (src: string, opacity: number, vv: Rect = v) => {
    const q = place(vv);
    return <Img src={staticFile(src)} style={{position: 'absolute', left: q.ox, top: q.oy, width: S.w * q.scale, height: S.h * q.scale, opacity}} />;
  };
  return (
    <div style={{width: p.w, height: p.h, background: '#FFFFFF', borderRadius: 14, border: `1px solid ${K.border}`, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.5)', fontFamily: FONT}}>
      <div style={{height: barH, background: '#DEE1E6', display: 'flex', alignItems: 'flex-end', padding: '0 14px', gap: 9}}>
        <div style={{display: 'flex', gap: 8, alignSelf: 'center', marginRight: 10}}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
            <span key={c} style={{width: 13, height: 13, borderRadius: 7, background: c}} />
          ))}
        </div>
        <div style={{height: 40, padding: '0 22px', background: '#FFFFFF', borderRadius: '10px 10px 0 0', display: 'flex', alignItems: 'center', fontSize: p.tabFontSize ?? 20, color: '#3C4043', maxWidth: 360, whiteSpace: 'nowrap', overflow: 'hidden', outline: p.tabFocus ? `4px solid ${K.focusBar}` : undefined, outlineOffset: p.tabFocus ? -4 : undefined}}>
          {p.tabTitle}
        </div>
      </div>
      <div style={{height: urlH, background: '#FFFFFF', display: 'flex', alignItems: 'center', padding: '0 18px', borderBottom: '1px solid #E3E5E8'}}>
        <div
          style={{
            flex: 1,
            height: 46,
            borderRadius: 23,
            background: '#F1F3F4',
            display: 'flex',
            alignItems: 'center',
            padding: '0 22px',
            fontSize: 28,
            color: '#202124',
            outline: p.urlFocus ? `3px solid ${K.focusBar}` : undefined,
          }}
        >
          <span>{p.url}</span>
          {p.typingUrl ? <span style={{width: 2, height: 30, background: '#202124', marginLeft: 2}} /> : null}
        </div>
      </div>
      <div style={{position: 'relative', width: cw, height: ch, overflow: 'hidden', background: '#FAFAFA'}}>
        {p.prevShot && a < 1 ? img(p.prevShot, 1, p.prevView ?? v) : null}
        {p.shot ? img(p.shot, a) : null}
        {p.focus ? (
          <div
            style={{
              position: 'absolute',
              left: ox + p.focus.x * scale - (p.focusMargin ?? 10),
              top: oy + p.focus.y * scale - (p.focusMargin ?? 10),
              width: p.focus.w * scale + 2 * (p.focusMargin ?? 10),
              height: p.focus.h * scale + 2 * (p.focusMargin ?? 10),
              borderRadius: 12,
              border: `4px solid ${K.focusBar}`,
              boxShadow: '0 0 0 6px rgba(79,140,255,0.18)',
            }}
          />
        ) : null}
      </div>
      {consoleH > 4 ? <div style={{height: consoleH, overflow: 'hidden', borderTop: '1px solid #CBCDD1'}}>{p.consolePanel}</div> : null}
    </div>
  );
};
