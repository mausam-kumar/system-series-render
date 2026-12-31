/**
 * E03 lab layouts: S15–S19 the local waterfall (captures/local-waterfall.json: the fixed page's median run, then the
 * plain-script page's; "sent" → "finished" only), S29–S32 the files and the status the browser reports
 * (captures/render-blocking.json), S33–S35 the first-paint panel (captures/first-paint.json, script-run.json) beside SD5.
 * Two zeros never share a screen: the waterfall counts from the page request; the panel from navigation start.
 */
import React from 'react';
import {FONT, MONO, LANE, SYS, BAND, FOCUS_RING, PhoneFrame, phoneSize, NumberPanel, FocusBox, PulseBox, Tag, Rect, on, span, pulse, ease} from '../../system';
import {at, mid, beatEnd, T, pick, lerp} from './clock';
import {blockingPng, deferPng, PhonePair, pairSize} from './hook';
import waterfallJson from './captures/local-waterfall.json';
import blockingJson from './captures/render-blocking.json';
import paintJson from './captures/first-paint.json';
import runJson from './captures/script-run.json';

const WF = waterfallJson;
const RB = blockingJson;
const FP = paintJson;
const SR = runJson;
const TH = WF.meta.throttle;
const fileName = (url: string) => url.replace(/^\//, '');

// ================================================================= S15–S19: the local waterfall
const PH_X = 80, PH_Y = 150, PH_W = 390, PH_CROP = 700;
const PH = phoneSize(PH_W, PH_CROP, false);
const WX = {names: 640, bar0: 920, bar1: 1800, frameX: 600, frameY: 270, frameW: 1240, frameH: 520};
const K = (WX.bar1 - WX.bar0) / 600; // 0–600 ms after the page request
const bx = (ms: number) => WX.bar0 + ms * K;
const ROW_Y = (i: number) => 300 + i * 68, BAR_H = 40;
type Req = {url: string; sentMs: number; finishedMs: number};
const rowsOf = (v: 'defer' | 'blocking') => (WF[v].requests as Req[]);
const DEFER = rowsOf('defer'), BLOCK = rowsOf('blocking');
const PHOTO = DEFER.findIndex((r) => /hero/.test(r.url));
const SCRIPT = DEFER.findIndex((r) => /deals\.js/.test(r.url));
const STYLES = DEFER.findIndex((r) => /styles\.css/.test(r.url));
const EV13 = WF.checks.ev13_defer, EV14 = WF.checks.ev14_blocking;

const Band: React.FC<{r: Rect | null}> = ({r}) => (r ? <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: 14, background: BAND.bg, boxShadow: BAND.edge}} /> : null);
const rowBand = (i0: number, i1 = i0): Rect => ({x: WX.names - 16, y: ROW_Y(i0) - 12, w: WX.bar1 - WX.names + 32, h: ROW_Y(i1) - ROW_Y(i0) + BAR_H + 24});

/** A crossed-out eye (the preload scanner can't see it). */
const NoEye: React.FC<{x: number; y: number}> = ({x, y}) => (
  <svg style={{position: 'absolute', left: x, top: y}} width={52} height={40} viewBox="0 0 52 40">
    <path d="M4 20 Q26 -2 48 20 Q26 42 4 20 Z" fill="none" stroke={SYS.dim} strokeWidth={4} />
    <circle cx={26} cy={20} r={7} fill={SYS.dim} />
    <line x1={8} y1={36} x2={44} y2={4} stroke={SYS.dim} strokeWidth={5} strokeLinecap="round" />
  </svg>
);

export const LocalLab: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.local[0], T.local[1]);
  if (o <= 0) return null;
  const swap = on(f, at('S17', 0), 18); // the plain-script page's median run
  const phoneSwap = on(f, at('S18', 0), 15);
  const drawO = on(f, at('S16', 0) + 4);
  const hideO = span(f, at('S17', 0) + 6, at('S18', 0), 10); // the photo row behind a "?"
  const items = [
    {text: `+${TH.latencyMs} ms per request`, at: at('S15', 1)},
    {text: `${TH.downMbps} Mbps down`, at: at('S15', 2)},
    {text: `${TH.upMbps} Mbps up`, at: mid('S15', 2, 0.6)},
    {text: `CPU ${TH.cpuSlowdown}× slower`, at: at('S15', 3)},
  ];
  const itemW = items.map((it) => it.text.length * 32 * 0.56 + 44);
  const gap = 22, stripW = itemW.reduce((a, b) => a + b, 0) + gap * 3;
  const stripX = WX.frameX + (WX.frameW - stripW) / 2, stripY = WX.frameY + WX.frameH + 26;
  const htmlEnd = lerp(DEFER[0].finishedMs, BLOCK[0].finishedMs, swap);
  const markO = span(f, at('S16', 2), at('S17', 0), 12);
  const photoMarkO = on(f, at('S18', 1));
  const scriptMarkO = on(f, at('S18', 2));
  const bracketO = on(f, mid('S18', 2, 0.6));
  const greyO = on(f, at('S19', 0));
  const photoX = bx(EV14.imageSentMs), scriptX = bx(EV14.scriptFinishedMs);
  const brY = ROW_Y(4) + BAR_H + 22;
  const greyY = (k: number) => brY + 42 + k * 60;
  const band = pick<Rect>(f, [
    [at('S16', 0) + 6, at('S16', 2), rowBand(0)],
    [at('S16b', 2), at('S17', 0), rowBand(0, 2)],
    [at('S18', 0), at('S18', 1), rowBand(SCRIPT)],
    [at('S19', 1), mid('S19', 1, 0.5), rowBand(PHOTO)],
    [mid('S19', 1, 0.5), at('S19', 2), {x: WX.names - 16, y: greyY(0) - 10, w: WX.bar1 - WX.names + 32, h: 60 + 44 + 20}],
    [at('S19', 2), at('S19', 3), rowBand(PHOTO)],
  ]);
  const ring = pick<Rect>(f, [
    [at('S15', 4), at('S15', 5), {x: stripX - 14, y: stripY - 12, w: stripW + 28, h: 70}],
    [at('S16b', 1), mid('S16b', 1, 0.5), {x: bx(DEFER[STYLES].sentMs) - 26, y: ROW_Y(STYLES) - 14, w: 52, h: BAR_H + 28}],
    [mid('S16b', 1, 0.5), at('S16b', 2), {x: bx(DEFER[0].finishedMs) - 26, y: ROW_Y(0) - 14, w: 52, h: BAR_H + 28}],
    [at('S18', 3), at('S18', 4), {x: photoX - 16, y: brY - 14, w: scriptX - photoX + 32, h: 46}],
  ]);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <PhoneFrame x={PH_X} y={PH_Y} w={PH_W} cropH={PH_CROP} src={deferPng} srcB={{src: blockingPng, o: phoneSwap}} />
      <PulseBox r={{x: PH_X, y: PH_Y, w: PH.w, h: PH.h}} p={pulse(f, at('S19', 3) + 4)} radius={34} />
      {/* the waterfall area (empty until S16) */}
      <div style={{position: 'absolute', left: WX.frameX, top: WX.frameY, width: WX.frameW, height: WX.frameH, borderRadius: 20, border: '2px solid rgba(255,255,255,0.14)', background: 'rgba(255,255,255,0.025)',
        boxShadow: pulse(f, at('S15', 5) + 4) > 0 ? `0 0 ${30 * pulse(f, at('S15', 5) + 4)}px ${8 * pulse(f, at('S15', 5) + 4)}px rgba(255,255,255,0.5)` : undefined}} />
      <Band r={band} />
      {DEFER.map((r, i) => {
        const b = BLOCK[i];
        const s = lerp(r.sentMs, b.sentMs, swap), e = lerp(r.finishedMs, b.finishedMs, swap);
        const name = swap > 0.5 ? fileName(b.url) : fileName(r.url);
        const rowO = drawO * (i === PHOTO ? 1 - hideO : 1);
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: WX.names - 10, width: WX.bar0 - WX.names - 20, top: ROW_Y(i), height: BAR_H, display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
              fontFamily: MONO, fontSize: 32, color: SYS.text, opacity: on(f, at('S16', 0) + 4 + i * 4), whiteSpace: 'nowrap'}}>{name}</div>
            <div style={{position: 'absolute', left: bx(s), top: ROW_Y(i), width: (e - s) * K, height: BAR_H, borderRadius: 8, background: 'rgba(255,255,255,0.20)', border: '3px solid rgba(255,255,255,0.75)', boxSizing: 'border-box',
              opacity: rowO * on(f, at('S16', 0) + 8 + i * 4)}} />
          </React.Fragment>
        );
      })}
      {/* S17: the photo row is hidden behind a "?" */}
      <div style={{position: 'absolute', left: WX.bar0 + 180, top: ROW_Y(PHOTO) - 22, fontFamily: FONT, fontSize: 72, fontWeight: 800, color: SYS.text, lineHeight: 1, opacity: hideO}}>?</div>
      {/* S16 b2: the stylesheet was asked for before the HTML had finished (every run: local-waterfall.json#checks.ev13_defer.everyRunBefore) */}
      {EV13.everyRunBefore ? (
        <div style={{position: 'absolute', inset: 0, opacity: markO}}>
          <div style={{position: 'absolute', left: bx(htmlEnd) - 2, top: ROW_Y(0) - 8, width: 4, height: ROW_Y(STYLES) + BAR_H + 8 - ROW_Y(0) + 8, background: 'repeating-linear-gradient(180deg, #FFFFFF 0 9px, transparent 9px 17px)'}} />
          <div style={{position: 'absolute', left: bx(DEFER[STYLES].finishedMs) + 40, top: ROW_Y(STYLES) - 32, fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.text, lineHeight: 1.2, whiteSpace: 'nowrap'}}>asked for before<br />the HTML had finished</div>
        </div>
      ) : null}
      {/* S18: the photo's "sent" mark and the script's "finished" mark (ms after the page request), joined by a bracket */}
      <div style={{position: 'absolute', inset: 0, opacity: photoMarkO}}>
        <div style={{position: 'absolute', left: photoX - 2, top: ROW_Y(PHOTO) - 8, width: 4, height: brY - ROW_Y(PHOTO) + 8, background: '#FFFFFF'}} />
        <div style={{position: 'absolute', left: photoX - 16, top: ROW_Y(PHOTO) + 1, transform: 'translateX(-100%)', fontFamily: FONT, fontSize: 32, fontWeight: 800, color: SYS.text, whiteSpace: 'nowrap'}}>{EV14.imageSentMs} ms</div>
        <div style={{position: 'absolute', left: WX.bar0 - 4, top: WX.frameY + 10, fontFamily: FONT, fontSize: 28, fontWeight: 600, color: SYS.dim, whiteSpace: 'nowrap'}}>ms from page request</div>
      </div>
      <div style={{position: 'absolute', inset: 0, opacity: scriptMarkO}}>
        <div style={{position: 'absolute', left: scriptX - 2, top: ROW_Y(SCRIPT) - 8, width: 4, height: brY - ROW_Y(SCRIPT) + 8, background: '#FFFFFF'}} />
        <div style={{position: 'absolute', left: scriptX + 16, top: ROW_Y(SCRIPT) + 1, fontFamily: FONT, fontSize: 32, fontWeight: 800, color: SYS.text, whiteSpace: 'nowrap'}}>{EV14.scriptFinishedMs} ms</div>
      </div>
      <div style={{position: 'absolute', left: photoX, top: brY, width: (scriptX - photoX) * ease(bracketO), height: 18, opacity: bracketO, boxSizing: 'border-box', borderLeft: '4px solid #FFFFFF', borderRight: bracketO > 0.95 ? '4px solid #FFFFFF' : undefined, borderBottom: '4px solid #FFFFFF'}} />
      {/* S19: files the preload scanner can't see (Documented, EV15; no times) */}
      {['added by JavaScript', 'named in CSS'].map((t, k) => (
        <div key={t} style={{position: 'absolute', left: WX.names, top: greyY(k), height: 44, display: 'flex', alignItems: 'center', gap: 20, opacity: greyO * on(f, at('S19', 0) + k * 8)}}>
          <NoEye x={0} y={2} />
          <span style={{marginLeft: 70, fontFamily: FONT, fontSize: 32, fontWeight: 600, color: SYS.dim, whiteSpace: 'nowrap'}}>{t}</span>
          <span style={{width: 360, height: 30, borderRadius: 8, border: `2px dashed ${LANE.idle}`, background: 'rgba(107,114,128,0.15)'}} />
        </div>
      ))}
      {/* the network settings, under the waterfall area (S15) */}
      <div style={{position: 'absolute', left: stripX, top: stripY, display: 'flex', gap}}>
        {items.map((it, i) => (
          <div key={it.text} style={{width: itemW[i], height: 46, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 12, border: '2px solid rgba(255,255,255,0.35)',
            fontFamily: FONT, fontSize: 32, fontWeight: 600, color: SYS.text, opacity: on(f, it.at), whiteSpace: 'nowrap'}}>{it.text}</div>
        ))}
      </div>
      <FocusBox r={ring} radius={16} />
    </div>
  );
};

// ================================================================= S29–S32: the files and their render-blocking status
const LX = {x: 600, file: 600, status: 1080, prio: 1440, end: 1840, y: 250, head: 70, row: 92};
const LIST = ['/styles.css', '/print.css', '/js/deals.js', '/img/hero.svg'];
const lrow = (i: number) => LX.y + LX.head + i * LX.row;
const HEAD_LINE = ['<script src="js/deals.js"', ' defer', '>']; // the one line that differs between the two lab pages (lab/e03-travel/site, line 10)
export const ListLab: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.list[0], T.list[1]);
  if (o <= 0) return null;
  const pairAt = at('S32', 2);
  const mainO = 1 - on(f, pairAt, 10);
  const swap = f >= at('S31', 0) + 8;
  const status = (u: string) => ((swap ? RB.blocking : RB.defer).renderBlockingStatus as Record<string, string>)[u];
  const prio = RB.defer.initialPriority as Record<string, string>;
  const order = ['VeryLow', 'Low', 'Medium', 'High', 'VeryHigh'];
  const lower = order.indexOf(prio['/print.css']) < order.indexOf(prio['/styles.css']);
  const lowO = on(f, at('S29', 5) + 6);
  const deals = LIST.indexOf('/js/deals.js');
  const word = (i: number): Rect => ({x: LX.status + 14, y: lrow(i) + 12, w: status(LIST[i]).length * 34 * 0.58 + 28, h: LX.row - 24});
  const band = pick<Rect>(f, [
    [at('S29', 4), at('S29', 5), {x: LX.file - 14, y: lrow(0) + 4, w: LX.end - LX.file - 12, h: LX.row - 8}],
    [at('S29', 5), at('S30', 0), {x: LX.file - 14, y: lrow(1) + 4, w: LX.end - LX.file - 12, h: LX.row - 8}],
    [at('S30', 0), at('S30', 1), {x: LX.file - 14, y: lrow(0) + 4, w: LX.end - LX.file - 12, h: LX.row - 8}],
    [at('S30', 1), at('S30', 2), {x: LX.file - 14, y: lrow(1) + 4, w: LX.end - LX.file - 12, h: LX.row - 8}],
    [at('S30', 2), at('S31', 0), {x: LX.file - 14, y: lrow(0) + 4, w: LX.end - LX.file - 12, h: 2 * LX.row - 8}],
    [at('S31', 1), at('S31', 3), {x: LX.file - 14, y: lrow(deals) + 4, w: LX.end - LX.file - 12, h: LX.row - 8}],
    [at('S31', 4), at('S32', 0), {x: LX.file - 14, y: lrow(deals) + 4, w: LX.end - LX.file - 12, h: LX.row - 8}],
  ]);
  const ring = pick<Rect>(f, [
    [at('S29', 2), at('S29', 3), {x: LX.status - 6, y: LX.y + 6, w: LX.prio - LX.status - 20, h: LX.head + 4 * LX.row - 4}],
    [at('S29', 3), at('S29', 4), word(0)],
    [at('S31', 3), at('S31', 4), word(deals)],
  ]);
  const lineY = lrow(4) + 50;
  const deferO = on(f, at('S32', 1) + 4);
  const lineO = on(f, at('S32', 0));
  const chw = 34 * 0.6;
  const pr = pairSize(300, 560, 120);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      <div style={{position: 'absolute', inset: 0, opacity: mainO}}>
        <PhoneFrame x={PH_X} y={PH_Y} w={PH_W} cropH={PH_CROP} src={blockingPng} />
        <div style={{position: 'absolute', left: LX.file - 30, top: LX.y - 10, width: LX.end - LX.file + 20, height: LX.head + 4 * LX.row + 20, borderRadius: 20, background: SYS.panel, border: '2px solid rgba(255,255,255,0.10)'}} />
        {[['file', LX.file], ['status', LX.status], ['priority', LX.prio]].map(([t, x]) => (
          <div key={t as string} style={{position: 'absolute', left: (x as number) + 14, top: LX.y + 14, fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.dim, opacity: t === 'priority' ? lowO : 1}}>{t}</div>
        ))}
        <Band r={band} />
        {LIST.map((u, i) => (
          <React.Fragment key={u}>
            <div style={{position: 'absolute', left: LX.file + 14, top: lrow(i), height: LX.row, display: 'flex', alignItems: 'center', fontFamily: MONO, fontSize: 34, color: SYS.text}}>{fileName(u)}</div>
            <div style={{position: 'absolute', left: LX.status + 28, top: lrow(i), height: LX.row, display: 'flex', alignItems: 'center', fontFamily: FONT, fontSize: 34, fontWeight: status(u) === 'blocking' ? 800 : 600,
              color: status(u) === 'blocking' ? SYS.text : SYS.dim}}>{status(u)}</div>
            {u === '/print.css' && lower ? <div style={{position: 'absolute', left: LX.prio + 14, top: lrow(i), height: LX.row, display: 'flex', alignItems: 'center', fontFamily: FONT, fontSize: 32, fontWeight: 600, color: SYS.text, opacity: lowO}}>lower priority</div> : null}
          </React.Fragment>
        ))}
        {/* S31 b0: the deals.js row is outlined (a thin outline, not the focus) */}
        {f >= at('S31', 0) && f < at('S31', 1) ? <div style={{position: 'absolute', left: LX.file - 14, top: lrow(deals) + 4, width: LX.end - LX.file - 12, height: LX.row - 8, borderRadius: 14, border: '2px solid rgba(255,255,255,0.6)', opacity: on(f, at('S31', 0) + 8)}} /> : null}
        <FocusBox r={ring} radius={14} />
        {/* S32: the captured head line, then its last word */}
        <div style={{position: 'absolute', left: LX.file - 20, top: lineY, fontFamily: MONO, fontSize: 34, color: SYS.text, whiteSpace: 'pre', opacity: lineO}}>
          <span>{HEAD_LINE[0]}</span>
          <span style={{opacity: deferO}}>{HEAD_LINE[1]}</span>
          <span>{HEAD_LINE[2]}</span>
        </div>
        {deferO > 0 ? <div style={{position: 'absolute', left: LX.file - 20 + (HEAD_LINE[0].length + 1) * chw - 12, top: lineY - 10, width: 5 * chw + 24, height: 62, borderRadius: 12, boxShadow: FOCUS_RING, opacity: deferO}} /> : null}
      </div>
      {/* S32 b2: the two frames again, small, a "?" under each */}
      <PhonePair x={(1920 - pr.w) / 2} y={190} w={300} crop={560} gap={120} o={on(f, pairAt + 10)} under="?" />
    </div>
  );
};

// ================================================================= S33–S35: SD5 (vertical) beside the first-paint panel
const SUM = FP.summary;
const STAGES = ['HTML → DOM', 'CSS → CSSOM', 'render tree', 'layout', 'paint', 'composite'];
const VX = 100, VW = 400, VH = 88, VG = 16, VY = 130;
const vy = (i: number) => VY + i * (VH + VG);
const RX = {p1: 980, p2: 1420, w: 400, y: 150};
const P_H = 214; // a one-row NumberPanel's height (padding 26 + caption + number + padding 26)
const blockRun = (FP.runs.blocking as {run: number; requests: {url: string; bodyBytesOnWire: number}[]}[]).find((r) => r.run === SUM.blocking.medianRun)!;
const SCRIPT_KB = (blockRun.requests.find((q) => /deals\.js/.test(q.url))!.bodyBytesOnWire / 1000).toFixed(1);
const EVAL_MS = SR.blocking.evaluateScript[0].durMs;
const BADGE = '700 weekend deals today'; // the badge text the script writes (lab/e03-travel/build.mjs, deals.js "… weekend deals today")
export const PanelLab: React.FC<{f: number}> = ({f}) => {
  const o = span(f, T.panel[0], T.panel[1]);
  if (o <= 0) return null;
  const a0 = at('S33', 0);
  const amber = f < at('S35', 2);
  const amberPulse = pulse(f, at('S35', 1) + 4);
  const greenAt = at('S35', 2);
  const litAt = (i: number) => (i === 0 ? greenAt : lerp(greenAt + 8, mid('S35', 2, 0.6), (i - 1) / 4));
  const diffO = on(f, mid('S33', 2, 0.6));
  const bracketY = RX.y + P_H + 22;
  const tagO = on(f, at('S34', 0) + 6);
  const barO = on(f, at('S34', 1));
  const badgeO = on(f, at('S34b', 0));
  const pairO = on(f, at('S33', 4));
  const barX0 = 1080, barX1 = 1720, barY = 612;
  const runW = Math.max(10, (barX1 - barX0) * (EVAL_MS / SUM.differenceMedianMs));
  const lineO = on(f, at('S35', 0));
  const chw = 32 * 0.6;
  const ring = pick<Rect>(f, [
    [at('S34', 0), at('S34', 1), {x: 1180 - 20, y: bracketY - 10, w: 1620 - 1180 + 40, h: 146}],
    [at('S34b', 1), at('S35', 0), {x: RX.p1 - 6, y: RX.y - 6, w: RX.p2 + RX.w - RX.p1 + 12, h: P_H + 12}],
    [at('S35', 3), T.panel[1], {x: RX.p2 - 6, y: RX.y - 6, w: RX.w + 12, h: P_H + 12}],
  ]);
  const pr = pairSize(200, 330, 0);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: o}}>
      {/* SD5, as a column (split): stage 1 waiting (amber) until S35 b2, then the path runs */}
      {STAGES.map((n, i) => {
        const lit = f >= litAt(i);
        const isAmber = i === 0 && amber;
        return (
          <div key={n} style={{position: 'absolute', left: VX, top: vy(i), width: VW, height: VH, borderRadius: 16, boxSizing: 'border-box', opacity: on(f, a0 + 4 + i * 2),
            border: `4px solid ${isAmber ? LANE.wait : lit ? LANE.client : 'rgba(255,255,255,0.3)'}`, background: isAmber ? `${LANE.wait}2E` : lit ? `${LANE.client}2E` : 'rgba(255,255,255,0.03)',
            boxShadow: isAmber && amberPulse > 0 ? `0 0 ${30 * amberPulse}px ${10 * amberPulse}px ${LANE.wait}AA` : lit && i > 0 ? `0 0 ${24 * pulse(f, litAt(i))}px ${8 * pulse(f, litAt(i))}px ${LANE.client}99` : undefined,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 36, fontWeight: 700, color: lit || isAmber ? SYS.text : SYS.dim, whiteSpace: 'nowrap'}}>{n}</div>
        );
      })}
      <div style={{position: 'absolute', left: VX + VW + 24, top: vy(0) + VH / 2 - 21, fontFamily: FONT, fontSize: 34, fontWeight: 700, color: LANE.wait, opacity: on(f, a0 + 4) * (amber ? 1 : 1 - on(f, greenAt, 10))}}>waiting</div>
      {/* S35 b0: the head line without defer, and the gap where the word would be */}
      <div style={{position: 'absolute', inset: 0, opacity: lineO}}>
        <div style={{position: 'absolute', left: VX - 20, top: vy(6) + 40, fontFamily: MONO, fontSize: 32, color: SYS.text, whiteSpace: 'pre'}}>{HEAD_LINE[0]}{' '.repeat(7)}{HEAD_LINE[2]}</div>
        <div style={{position: 'absolute', left: VX - 20 + (HEAD_LINE[0].length + 1) * chw - 8, top: vy(6) + 32, width: 5 * chw + 16, height: 54, borderRadius: 10, border: `4px dashed ${LANE.error}`, boxSizing: 'border-box'}} />
      </div>
      {/* SD13: first paint, plain script vs defer (first-paint.json#summary) */}
      <div style={{position: 'absolute', left: RX.p1, top: RX.y - 64, fontFamily: FONT, fontSize: 36, fontWeight: 700, color: SYS.dim, opacity: on(f, a0 + 6)}}>first paint</div>
      <NumberPanel f={f} x={RX.p1} y={RX.y} w={RX.w} band rows={[{caption: 'plain script', value: String(SUM.blocking.firstPaintMedianMs), unit: 'ms', at: at('S33', 1), color: 'rgba(255,255,255,0.5)'}]} />
      <NumberPanel f={f} x={RX.p2} y={RX.y} w={RX.w} band rows={[{caption: 'defer', value: String(SUM.defer.firstPaintMedianMs), unit: 'ms', at: at('S33', 2), color: 'rgba(255,255,255,0.5)'}]} />
      <div style={{position: 'absolute', inset: 0, opacity: diffO}}>
        <div style={{position: 'absolute', left: RX.p1 + RX.w / 2, top: bracketY, width: RX.p2 - RX.p1, height: 20, boxSizing: 'border-box', borderLeft: '4px solid #FFFFFF', borderRight: '4px solid #FFFFFF', borderBottom: '4px solid #FFFFFF'}} />
        <div style={{position: 'absolute', left: (RX.p1 + RX.p2 + RX.w) / 2, top: bracketY + 30, transform: 'translateX(-50%)', display: 'flex', alignItems: 'baseline', gap: 14, whiteSpace: 'nowrap'}}>
          <span style={{fontFamily: FONT, fontSize: 72, fontWeight: 800, color: SYS.text}}>{SUM.differenceMedianMs}</span>
          <span style={{fontFamily: FONT, fontSize: 40, fontWeight: 600, color: SYS.dim}}>ms sooner</span>
        </div>
      </div>
      {/* S34: the script's size on the wire; the gap split into download and run (no ms on the bar) */}
      <Tag x={(RX.p1 + RX.p2 + RX.w) / 2} y={bracketY + 150} anchor="center" text={`deals.js · ${SCRIPT_KB} KB on the wire`} o={tagO} size={32} />
      <div style={{position: 'absolute', inset: 0, opacity: barO}}>
        <div style={{position: 'absolute', left: barX0, top: barY, width: barX1 - barX0 - runW, height: 34, borderRadius: '8px 0 0 8px', background: 'rgba(255,255,255,0.28)', border: '2px solid rgba(255,255,255,0.8)', boxSizing: 'border-box'}} />
        <div style={{position: 'absolute', left: barX1 - runW, top: barY, width: runW, height: 34, borderRadius: '0 8px 8px 0', background: LANE.client}} />
        <div style={{position: 'absolute', left: (barX0 + barX1 - runW) / 2, top: barY + 44, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.text}}>download</div>
        <div style={{position: 'absolute', left: barX1 - runW / 2, top: barY + 44, transform: 'translateX(-50%)', fontFamily: FONT, fontSize: 32, fontWeight: 700, color: SYS.text}}>run</div>
      </div>
      {/* S34b: the badge the script shows */}
      <div style={{position: 'absolute', left: 1400, top: 712, transform: 'translateX(-50%)', opacity: badgeO, padding: '6px 22px', borderRadius: 10, background: '#F4F1EA', color: '#1F2937', fontFamily: FONT, fontSize: 32, fontWeight: 600, whiteSpace: 'nowrap'}}>{BADGE}</div>
      {/* S33 b4: the two frames from the opening, small, under their own panels (plain script left, defer right) */}
      <PhonePair x={RX.p1 + RX.w / 2 - pr.one.w / 2} y={780} w={200} crop={330} gap={RX.p2 - RX.p1 - pr.one.w} o={pairO} />
      <FocusBox r={ring} />
    </div>
  );
};
void beatEnd; void phoneSize;
