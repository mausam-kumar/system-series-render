/**
 * SD1 REQUEST-PATH (FORMAT-SYSTEM §10): browser → (cache) → server and back, with moving request / answer dots.
 * Laid out for its final state from the start (browser, its HTTP cache below it, the server, the server's check below it);
 * every part appears on the frame the caller gives (its beat), and the visible group re-centres vertically (≤ 0.5 s).
 * Width-aware: the same diagram fills the frame (`diagram`) or the left 60 % (`split`); text sizes never shrink.
 * Colours (§3): browser and its cache green (client), server blue, a request in flight amber, an answer in the colour of
 * the layer that answered; a cache is a cylinder with the word "cache"; red + cross = discarded (no-store).
 */
import React from 'react';
import {interpolate} from 'remotion';
import {FONT, LANE, SYS, FOCUS_RING, SAFE_BOTTOM} from './tokens';

const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const on = (f: number, at?: number, d = 15) => (at === undefined ? 0 : interpolate(f, [at, at + d], [0, 1], CL));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export type RPPart = 'browser' | 'server' | 'req' | 'ans' | 'cache' | 'check';
export type RPPlace = 'ansEnd' | 'browserIn' | 'cacheTag' | 'cacheIn' | 'cacheFile' | 'cacheEtag'; // cacheFile + cacheEtag = two tags side by side in the cylinder
/** A tag on the diagram (≤ 3 words). `move` glides it to another place at a frame. */
export type RPChip = {id: string; text: string; color: string; at: number; until?: number; place: RPPlace; move?: {place: RPPlace; at: number}};
/** A dot travelling along the request arrow (browser → server) or the answer arrow (server → browser), or cache → browser. */
export type RPDot = {path: 'req' | 'ans' | 'cacheUp'; from: number; to: number; color: string; tag?: string; tagOut?: number /* fraction of the trip where the tag starts fading (over 0.1), so it never covers the box it is heading for */};

export type RequestPathProps = {
  f: number;
  w: number; // container width (1920 for `diagram`, about 1150 for `split`)
  show: Partial<Record<RPPart, number>>; // the frame each part appears
  hide?: Partial<Record<RPPart, number>>;
  names?: {browser?: string; browserSub?: string; server?: string; serverSub?: string; check?: string};
  /** Names at the top of the boxes (room inside for a drawing), instead of centred. */
  namesTop?: boolean;
  /** Pixels the boxes sit lower while the cache is not shown yet (fills the bottom third early; 0 = centred). */
  restShift?: number;
  /** Extra height reserved under the boxes (tags under them), included in the re-centring; `belowAt` = when it is reserved. */
  below?: number;
  belowAt?: number;
  /** Fixed top of the boxes (overrides the re-centring), e.g. when the diagram slides up to make room. */
  y0?: number;
  /** Extra parts drawn by the lesson, in the diagram's own coordinates. */
  slot?: (g: ReturnType<typeof rpGeometry>) => React.ReactNode;
  chips?: RPChip[];
  dots?: RPDot[];
  focus?: string | null; // a part name or a chip id
  discard?: {from: number; to: number; word: string}; // the cache drawn as discarded (red, body crossed; its ETag and the server check fade) in this span
  opacity?: number;
};

const BH = 520, GAP = 74, CH = 250;
export const rpGeometry = (w: number, y0: number) => {
  const wide = w > 1500;
  const pad = wide ? 170 : 36;
  const bw = wide ? 470 : 350;
  const bh = BH;
  const browser = {x: pad, y: y0, w: bw, h: bh};
  const server = {x: w - pad - bw, y: y0, w: bw, h: bh};
  const reqY = y0 + 170;
  const ansY = y0 + 350;
  const cache = {cx: pad + bw / 2, w: 360, top: y0 + bh + GAP, h: CH};
  const check = {x: server.x + (bw - 340) / 2, y: y0 + bh + GAP + 60, w: 340, h: 130};
  return {browser, server, reqY, ansY, cache, check, x0: browser.x + bw, x1: server.x};
};
const GROUP_FULL = BH + GAP + CH; // browser box + gap + cache
const GROUP_TOP = BH;

const placeXY = (g: ReturnType<typeof rpGeometry>, p: RPPlace) => {
  if (p === 'ansEnd') return {x: g.x0 + 24, y: g.ansY + 34};
  if (p === 'browserIn') return {x: g.browser.x + g.browser.w / 2 - 56, y: g.browser.y + g.browser.h - 84};
  if (p === 'cacheTag') return {x: g.cache.cx + g.cache.w / 2 + 22, y: g.cache.top + 96};
  if (p === 'cacheFile') return {x: g.cache.cx - 128, y: g.cache.top + 150};
  if (p === 'cacheEtag') return {x: g.cache.cx + 10, y: g.cache.top + 150};
  return {x: g.cache.cx - 58, y: g.cache.top + 150}; // cacheIn (centred under the name)
};

const Chip: React.FC<{text: string; color: string; x: number; y: number; o: number; focus?: boolean}> = ({text, color, x, y, o, focus}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity: o, fontFamily: FONT, fontSize: SYS.chip, fontWeight: 600, color: SYS.text, whiteSpace: 'nowrap',
    padding: '6px 16px', borderRadius: 10, border: `3px solid ${color}`, background: 'rgba(11,13,18,0.92)', boxShadow: focus ? FOCUS_RING : undefined}}>
    {text}
  </div>
);

const Box: React.FC<{r: {x: number; y: number; w: number; h: number}; color: string; name: string; sub?: string; o: number; focus?: boolean; top?: boolean}> = ({r, color, name, sub, o, focus, top}) => (
  <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, opacity: o, borderRadius: 22, border: `4px solid ${color}`,
    background: `${color}1F`, boxShadow: focus ? FOCUS_RING : undefined, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: top ? 'flex-start' : 'center', gap: 10, paddingTop: top ? 34 : 0, boxSizing: 'border-box',
    transform: `translateY(${(1 - o) * 12}px)`}}>
    <div style={{fontFamily: FONT, fontSize: SYS.partName, fontWeight: 700, color: SYS.text}}>{name}</div>
    {sub ? <div style={{fontFamily: FONT, fontSize: SYS.partSub, color: SYS.dim}}>{sub}</div> : null}
  </div>
);

const Arrow: React.FC<{x0: number; x1: number; y: number; o: number; dir: 1 | -1}> = ({x0, x1, y, o, dir}) => {
  const tip = dir === 1 ? x1 : x0;
  const len = (x1 - x0) * ease(o);
  const left = dir === 1 ? x0 : x1 - len;
  return (
    <>
      <div style={{position: 'absolute', left, top: y - 3, width: len, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.55)'}} />
      <svg style={{position: 'absolute', left: tip - 20, top: y - 20, opacity: o >= 0.98 ? 1 : 0}} width={40} height={40}>
        <polygon points={dir === 1 ? '6,4 36,20 6,36' : '34,4 4,20 34,36'} fill="rgba(255,255,255,0.75)" />
      </svg>
    </>
  );
};

const Cylinder: React.FC<{g: ReturnType<typeof rpGeometry>; o: number; color: string; focus?: boolean; crossed: number}> = ({g, o, color, focus, crossed}) => {
  const {cx, w, top, h} = g.cache;
  const ry = 30;
  return (
    <div style={{position: 'absolute', left: cx - w / 2 - 12, top: top - 12, width: w + 24, height: h + 24, opacity: o, borderRadius: 26,
      boxShadow: focus ? FOCUS_RING : undefined}}>
      <svg width={w + 24} height={h + 24} style={{position: 'absolute', left: 0, top: 0}}>
        <g transform="translate(12,12)">
          <path d={`M0 ${ry} L0 ${h - ry} A ${w / 2} ${ry} 0 0 0 ${w} ${h - ry} L ${w} ${ry}`} fill={`${color}1F`} stroke={color} strokeWidth={4} />
          <ellipse cx={w / 2} cy={ry} rx={w / 2} ry={ry} fill={`${color}33`} stroke={color} strokeWidth={4} />
          {crossed > 0 ? (
            <g opacity={crossed} stroke={LANE.error} strokeWidth={10} strokeLinecap="round">
              {/* the body below the name is crossed, so the words "HTTP cache" stay readable */}
              <line x1={56} y1={138} x2={w - 56} y2={h - 24} />
              <line x1={w - 56} y1={138} x2={56} y2={h - 24} />
            </g>
          ) : null}
        </g>
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 12 + ry * 2 + 8, textAlign: 'center', fontFamily: FONT, fontSize: SYS.partName, fontWeight: 700, color: SYS.text}}>
        HTTP cache
      </div>
    </div>
  );
};

export const RequestPath: React.FC<RequestPathProps> = ({f, w, show, hide = {}, names = {}, chips = [], dots = [], focus = null, discard, opacity = 1, namesTop, below = 0, belowAt, y0: y0Fixed, slot, restShift = 0}) => {
  const vis = (p: RPPart) => on(f, show[p]) * (hide[p] === undefined ? 1 : 1 - on(f, hide[p]));
  // re-centre: the visible group is centred in the frame above the label strip
  const cacheOn = show.cache === undefined ? 0 : ease(on(f, show.cache));
  const span = GROUP_TOP + (GROUP_FULL - GROUP_TOP) * cacheOn + (belowAt === undefined ? 0 : below * ease(on(f, belowAt)));
  const y0 = y0Fixed ?? (SAFE_BOTTOM - span) / 2 + restShift * (1 - cacheOn);
  const g = rpGeometry(w, y0);
  const crossed = discard ? on(f, discard.from, 12) * (1 - on(f, discard.to, 12)) : 0;
  const cacheColor = crossed > 0.5 ? LANE.error : LANE.client;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: w, height: SAFE_BOTTOM, opacity}}>
      <Box r={g.browser} color={LANE.client} name={names.browser ?? 'Browser'} sub={names.browserSub} o={vis('browser')} focus={focus === 'browser'} top={namesTop} />
      <Box r={g.server} color={LANE.server} name={names.server ?? 'Lab server'} sub={names.serverSub} o={vis('server')} focus={focus === 'server'} top={namesTop} />
      {vis('req') > 0 ? <Arrow x0={g.x0 + 10} x1={g.x1 - 10} y={g.reqY} o={vis('req')} dir={1} /> : null}
      {vis('ans') > 0 ? <Arrow x0={g.x0 + 10} x1={g.x1 - 10} y={g.ansY} o={vis('ans')} dir={-1} /> : null}
      {vis('cache') > 0 ? <Cylinder g={g} o={vis('cache')} color={cacheColor} focus={focus === 'cache'} crossed={crossed} /> : null}
      {vis('check') * (1 - crossed) > 0 ? (
        <div style={{position: 'absolute', left: g.check.x, top: g.check.y, width: g.check.w, height: g.check.h, opacity: vis('check') * (1 - crossed), borderRadius: 18,
          border: `4px solid ${LANE.server}`, background: `${LANE.server}1F`, boxShadow: focus === 'check' ? FOCUS_RING : undefined, display: 'flex',
          alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: SYS.partName - 4, fontWeight: 700, color: SYS.text}}>
          {names.check ?? 'Same ETag ✓'}
        </div>
      ) : null}
      {discard && crossed > 0 ? (
        <Chip text={discard.word} color={LANE.error} {...placeXY(g, 'cacheTag')} o={crossed} />
      ) : null}
      {chips.map((c) => {
        const o = on(f, c.at, 12) * (c.until === undefined ? 1 : 1 - on(f, c.until, 12)) * ((c.place === 'cacheTag' || ['cacheIn', 'cacheFile', 'cacheEtag'].includes(c.move?.place ?? c.place)) && crossed > 0 ? 1 - crossed : 1); // no-store: no copy, no ETag, no check
        if (o <= 0) return null;
        const a = placeXY(g, c.place);
        const t = c.move ? ease(on(f, c.move.at, 18)) : 0;
        const b = c.move ? placeXY(g, c.move.place) : a;
        return <Chip key={c.id} text={c.text} color={c.color} x={a.x + (b.x - a.x) * t} y={a.y + (b.y - a.y) * t} o={o} focus={focus === c.id} />;
      })}
      {slot ? slot(g) : null}
      {dots.map((d, i) => {
        if (f < d.from || f > d.to + 10) return null;
        const t = ease(interpolate(f, [d.from, d.to], [0, 1], CL));
        let x: number, y: number;
        if (d.path === 'req') (x = g.x0 + 30 + (g.x1 - g.x0 - 60) * t), (y = g.reqY);
        else if (d.path === 'ans') (x = g.x1 - 30 - (g.x1 - g.x0 - 60) * t), (y = g.ansY);
        else (x = g.cache.cx), (y = g.cache.top - (g.cache.top - (g.browser.y + g.browser.h - 40)) * t);
        const o = 1 - on(f, d.to, 10);
        const tagO = d.tagOut === undefined ? o : 1 - interpolate(f, [d.from + (d.to - d.from) * d.tagOut, d.from + (d.to - d.from) * (d.tagOut + 0.1)], [0, 1], CL);
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: x - 18, top: y - 18, width: 36, height: 36, borderRadius: 18, background: d.color, opacity: o,
              boxShadow: `0 0 22px 4px ${d.color}88`}} />
            {d.tag ? (
              <div style={{position: 'absolute', left: x - 200, width: 400, top: d.path === 'ans' ? y + 28 : y - 78, textAlign: 'center', opacity: tagO}}>
                <span style={{fontFamily: FONT, fontSize: SYS.chip, fontWeight: 600, color: SYS.text, padding: '4px 14px', borderRadius: 10,
                  border: `3px solid ${d.color}`, background: 'rgba(11,13,18,0.92)', whiteSpace: 'nowrap'}}>{d.tag}</span>
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
    </div>
  );
};
