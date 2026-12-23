import React from 'react';
import {
  AbsoluteFill,
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
// Fonts are stored in public/fonts so rendering never depends on the internet.
const FACES: [string, string, string][] = [
  ...['300', '400', '500', '600', '700', '800'].map((w): [string, string, string] => ['Inter', w, `Inter-${w}.woff2`]),
  ...['400', '500', '700'].map((w): [string, string, string] => ['JetBrains Mono', w, `JetBrainsMono-${w}.woff2`]),
];
const fontHandle = delayRender('Loading local fonts');
Promise.all(
  FACES.map(([family, weight, file]) =>
    new FontFace(family, `url(${staticFile(`fonts/${file}`)}) format('woff2')`, {weight, style: 'normal'}).load(),
  ),
)
  .then((faces) => {
    faces.forEach((f) => document.fonts.add(f));
    continueRender(fontHandle);
  })
  .catch((e) => cancelRender(e));

export const FONT = "'Inter', system-ui, sans-serif";
export const MONO = "'JetBrains Mono', ui-monospace, monospace";
export const W = 1920;
export const H = 1080;

export const C = {
  bg: '#05060A',
  text: '#F4F6FB',
  dim: '#8B93A7',
  faint: '#4A5163',
  line: 'rgba(255,255,255,0.09)',
  blue: '#4F8CFF',
  violet: '#8B5CF6',
  cyan: '#22D3EE',
  green: '#34D399',
  amber: '#FBBF24',
  commit: '#EC4899', // the commit flash (STANDARDS colour meanings keep amber for pending)
  rose: '#FB7185',
  red: '#EF4444', // error or discarded (STANDARDS §4)
  grey: '#6B7280', // skipped or inactive (STANDARDS §4)
  react: '#61DAFB',
};

/** Per-scene time warp: [realSeconds, designSeconds] points written by audio/build_audio.py, so each
 *  caption/animation beat lands exactly when its line is spoken. */
export type Warp = number[][];
export const TimeScale = React.createContext<Warp>([[0, 0], [1, 1]]);
export const warpFrame = (frame: number, w: Warp, fps: number) => {
  const t = frame / fps;
  for (let i = 1; i < w.length; i++) {
    if (t <= w[i][0] || i === w.length - 1) {
      const [r0, d0] = w[i - 1];
      const [r1, d1] = w[i];
      return (d0 + ((t - r0) * (d1 - d0)) / Math.max(1e-6, r1 - r0)) * fps;
    }
  }
  return frame;
};
/** Scene-local "design" frame, warped to follow the narration */
export const useFrame = () => warpFrame(useCurrentFrame(), React.useContext(TimeScale), useVideoConfig().fps);

export const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const EASE = Easing.bezier(0.22, 1, 0.36, 1); // expo-out feel

/** Smooth 0→1 between frames */
export const useT = (start: number, end: number, easing = EASE) => {
  const f = useFrame();
  return interpolate(f, [start, end], [0, 1], {...CL, easing});
};

/** Soft spring 0→1 starting at `delay` */
export const useIn = (delay: number, dur = 26) => {
  const f = useFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping: 200}, durationInFrames: dur});
};

/** Bouncier spring for pops */
export const usePop = (delay: number) => {
  const f = useFrame();
  const {fps} = useVideoConfig();
  return spring({frame: f - delay, fps, config: {damping: 14, stiffness: 160, mass: 0.7}});
};

/* ------------------------------------------------------------------ */
/* Text                                                                 */
/* ------------------------------------------------------------------ */

/** Word-by-word blur reveal — the signature "premium" text move */
export const Reveal: React.FC<{
  text: string;
  delay?: number;
  stagger?: number;
  style?: React.CSSProperties;
  wordStyle?: (i: number, w: string) => React.CSSProperties | undefined;
}> = ({text, delay = 0, stagger = 4, style, wordStyle}) => {
  const words = text.split(' ');
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', ...style}}>
      {words.map((w, i) => (
        <Word key={i} delay={delay + i * stagger} extra={wordStyle?.(i, w)}>
          {w}
          {i < words.length - 1 ? ' ' : ''}
        </Word>
      ))}
    </div>
  );
};

const Word: React.FC<{delay: number; children: React.ReactNode; extra?: React.CSSProperties}> = ({
  delay,
  children,
  extra,
}) => {
  const p = useIn(delay, 30);
  return (
    <span
      style={{
        display: 'inline-block',
        opacity: p,
        filter: `blur(${(1 - p) * 14}px)`,
        transform: `translateY(${(1 - p) * 28}px)`,
        whiteSpace: 'pre',
        ...extra,
      }}
    >
      {children}
    </span>
  );
};

export const FadeIn: React.FC<{
  delay?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  y?: number;
  blur?: boolean;
}> = ({delay = 0, children, style, y = 24, blur = true}) => {
  const p = useIn(delay);
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${(1 - p) * y}px)`,
        filter: blur ? `blur(${(1 - p) * 10}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Section heading: small numbered kicker + large title */
export const Heading: React.FC<{num: string; kicker: string; title: string; accent?: string; highlight?: string[]}> = ({
  num,
  kicker,
  title,
  accent = C.blue,
  highlight = [],
}) => {
  const k = useIn(0);
  const line = useT(4, 34);
  return (
    <div style={{position: 'absolute', top: 78, width: '100%', textAlign: 'center'}}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 18,
          opacity: k,
          fontSize: 20,
          fontWeight: 600,
          letterSpacing: 6,
          color: C.dim,
        }}
      >
        <div style={{width: 60 * line, height: 1, background: `linear-gradient(90deg, transparent, ${accent})`}} />
        <span style={{color: accent, fontFamily: MONO, letterSpacing: 2}}>{num}</span>
        <span>{kicker}</span>
        <div style={{width: 60 * line, height: 1, background: `linear-gradient(90deg, ${accent}, transparent)`}} />
      </div>
      <Reveal
        text={title}
        delay={6}
        stagger={3}
        style={{marginTop: 18, fontSize: 66, fontWeight: 650 as any, letterSpacing: -1.8, color: C.text}}
        wordStyle={(_, w) =>
          highlight.some((h) => w.includes(h))
            ? {
                background: `linear-gradient(120deg, #fff 0%, ${accent} 90%)`,
                WebkitBackgroundClip: 'text',
                color: 'transparent',
              }
            : undefined
        }
      />
    </div>
  );
};

/** Lower-third narration line */
export const Caption: React.FC<{from: number; to: number; text: string; accent?: string}> = ({
  from,
  to,
  text,
  accent = C.blue,
}) => {
  const f = useFrame();
  if (f < from - 1 || f > to + 1) return null;
  const out = interpolate(f, [to - 12, to], [1, 0], CL);
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 64,
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        opacity: out,
        filter: `blur(${(1 - out) * 8}px)`,
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
        <div
          style={{
            width: 4,
            height: 34,
            borderRadius: 2,
            background: accent,
            boxShadow: `0 0 18px ${accent}`,
            opacity: interpolate(f, [from, from + 10], [0, 1], CL),
          }}
        />
        <Reveal text={text} delay={from} stagger={2} style={{fontSize: 34, fontWeight: 400, color: '#D5DAE6', letterSpacing: -0.3}} />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Surfaces                                                             */
/* ------------------------------------------------------------------ */

export const glass = (accent = '#ffffff', strength = 1): React.CSSProperties => ({
  background: `linear-gradient(160deg, rgba(255,255,255,${0.06 * strength}) 0%, rgba(255,255,255,0.015) 60%), rgba(10,12,18,0.72)`,
  border: '1px solid rgba(255,255,255,0.10)',
  boxShadow: `inset 0 1px 0 rgba(255,255,255,0.10), 0 30px 80px -20px rgba(0,0,0,0.8), 0 0 80px -30px ${accent}`,
  backdropFilter: 'blur(14px)',
  borderRadius: 22,
});

/** Glass card positioned by its centre */
export const Card: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  delay?: number;
  accent?: string;
  pop?: boolean;
  children?: React.ReactNode;
  style?: React.CSSProperties;
  glow?: number;
}> = ({x, y, w, h, delay = 0, accent = '#ffffff', pop, children, style, glow = 1}) => {
  const a = useIn(delay, 30);
  const b = usePop(delay);
  const p = pop ? b : a;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        ...glass(accent + Math.round(0x55 * glow).toString(16).padStart(2, '0')),
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: C.text,
        opacity: Math.min(1, a * 1.2),
        transform: `scale(${0.85 + 0.15 * p}) translateY(${(1 - a) * 20}px)`,
        filter: `blur(${(1 - a) * 8}px)`,
        ...style,
      }}
    >
      {/* accent hairline on top edge */}
      <div
        style={{
          position: 'absolute',
          top: -1,
          left: '18%',
          right: '18%',
          height: 1,
          background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
          opacity: 0.9,
        }}
      />
      {children}
    </div>
  );
};

export const Chip: React.FC<{children: React.ReactNode; accent?: string; delay?: number; style?: React.CSSProperties; mono?: boolean}> = ({
  children,
  accent = C.blue,
  delay = 0,
  style,
  mono,
}) => {
  const p = useIn(delay);
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${(1 - p) * 12}px)`,
        padding: '10px 20px',
        borderRadius: 999,
        fontSize: 22,
        fontWeight: 500,
        color: '#E6E9F2',
        background: `${accent}14`,
        border: `1px solid ${accent}40`,
        fontFamily: mono ? MONO : FONT,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Diagram primitives (SVG)                                             */
/* ------------------------------------------------------------------ */

export const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
    {children}
  </svg>
);

/** A connector that draws itself, then carries a travelling light beam */
export const Connector: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  delay?: number;
  dur?: number;
  color?: string;
  head?: boolean;
  beam?: boolean;
  beamEvery?: number;
  dashed?: boolean;
  width?: number;
}> = ({x1, y1, x2, y2, delay = 0, dur = 20, color = C.blue, head = true, beam = true, beamEvery = 70, dashed, width = 2}) => {
  const f = useFrame();
  const p = useT(delay, delay + dur);
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hs = 12;
  const head1 = `${ex},${ey} ${ex - hs * Math.cos(ang - 0.5)},${ey - hs * Math.sin(ang - 0.5)} ${ex - hs * Math.cos(ang + 0.5)},${ey - hs * Math.sin(ang + 0.5)}`;
  // beam
  const local = f - (delay + dur);
  const bt = local > 0 ? (local % beamEvery) / (beamEvery * 0.55) : -1;
  const show = beam && bt >= 0 && bt <= 1;
  const len = Math.hypot(x2 - x1, y2 - y1);
  const bl = Math.min(140, len * 0.45);
  const bx = x1 + (x2 - x1) * bt;
  const by = y1 + (y2 - y1) * bt;
  const id = `g${Math.round(x1)}${Math.round(y1)}${Math.round(x2)}${Math.round(y2)}`;
  return (
    <g opacity={p > 0 ? 1 : 0}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={bx - Math.cos(ang) * bl} y1={by - Math.sin(ang) * bl} x2={bx} y2={by}>
          <stop offset="0" stopColor={color} stopOpacity="0" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="1" />
        </linearGradient>
      </defs>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeOpacity={0.45} strokeWidth={width} strokeDasharray={dashed ? '6 8' : undefined} strokeLinecap="round" />
      {show && (
        <line
          x1={Math.max(Math.min(bx - Math.cos(ang) * bl, Math.max(x1, x2)), Math.min(x1, x2))}
          y1={Math.max(Math.min(by - Math.sin(ang) * bl, Math.max(y1, y2)), Math.min(y1, y2))}
          x2={bx}
          y2={by}
          stroke={`url(#${id})`}
          strokeWidth={width + 1.5}
          strokeLinecap="round"
          style={{filter: `drop-shadow(0 0 6px ${color})`}}
        />
      )}
      {head && p > 0.05 && <polygon points={head1} fill={color} opacity={0.9} />}
    </g>
  );
};

/** A glowing packet that travels from A to B within [start, start+dur] */
export const Packet: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  start: number;
  dur: number;
  color?: string;
  size?: number;
  label?: string;
}> = ({x1, y1, x2, y2, start, dur, color = C.blue, size = 16, label}) => {
  const f = useFrame();
  if (f < start || f > start + dur) return null;
  const t = interpolate(f, [start, start + dur], [0, 1], {easing: Easing.inOut(Easing.cubic)});
  const o = interpolate(f, [start, start + 4, start + dur - 4, start + dur], [0, 1, 1, 0]);
  const x = x1 + (x2 - x1) * t;
  const y = y1 + (y2 - y1) * t;
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: o}}>
      <div
        style={{
          position: 'absolute',
          left: -size / 2,
          top: -size / 2,
          width: size,
          height: size,
          borderRadius: size,
          background: '#fff',
          boxShadow: `0 0 12px 3px ${color}, 0 0 40px 10px ${color}88`,
        }}
      />
      {label && (
        <div
          style={{
            position: 'absolute',
            top: -size / 2 - 44,
            transform: 'translateX(-50%)',
            whiteSpace: 'nowrap',
            fontFamily: MONO,
            fontSize: 18,
            color: '#fff',
            padding: '5px 12px',
            borderRadius: 8,
            background: `${color}2A`,
            border: `1px solid ${color}66`,
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};

export const roundRectPath = (x: number, y: number, w: number, h: number, r: number) =>
  `M ${x + r} ${y} H ${x + w - r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} V ${y + h - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} H ${x + r} A ${r} ${r} 0 0 1 ${x} ${y + h - r} V ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`;

/* ------------------------------------------------------------------ */
/* Icons (line, 24-grid)                                                */
/* ------------------------------------------------------------------ */

const ICONS: Record<string, React.ReactNode> = {
  route: (
    <>
      <circle cx="6" cy="19" r="2.5" />
      <circle cx="18" cy="5" r="2.5" />
      <path d="M8.5 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.5" />
    </>
  ),
  bolt: <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  sync: (
    <>
      <path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" />
      <path d="M4 4v4h4" />
      <path d="M4 13a8 8 0 0 0 14.3 4.9L20 16" />
      <path d="M20 20v-4h-4" />
    </>
  ),
  api: (
    <>
      <path d="m8 7-5 5 5 5" />
      <path d="m16 7 5 5-5 5" />
      <path d="m14 4-4 16" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <circle cx="9" cy="10" r="2" />
      <path d="m21 16-5-5-9 9" />
    </>
  ),
  box: (
    <>
      <path d="M21 8 12 3 3 8v8l9 5 9-5V8z" />
      <path d="m3 8 9 5 9-5" />
      <path d="M12 13v8" />
    </>
  ),
  server: (
    <>
      <rect x="3" y="3" width="18" height="8" rx="2" />
      <rect x="3" y="13" width="18" height="8" rx="2" />
      <path d="M7 7h.01M7 17h.01" />
    </>
  ),
  monitor: (
    <>
      <rect x="2" y="3" width="20" height="14" rx="2.5" />
      <path d="M8 21h8M12 17v4" />
    </>
  ),
  db: (
    <>
      <ellipse cx="12" cy="5" rx="8" ry="3" />
      <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
      <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
    </>
  ),
  folder: <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z" />,
  file: (
    <>
      <path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z" />
      <path d="M14 3v5h5" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  palette: (
    <>
      <path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-1.3-1-1.6-1-2.7 0-.9.8-1.7 1.7-1.7H16a5 5 0 0 0 5-5C21 6.3 17 3 12 3z" />
      <circle cx="7.5" cy="11" r="1" />
      <circle cx="10" cy="7" r="1" />
      <circle cx="15" cy="7.5" r="1" />
    </>
  ),
  code: (
    <>
      <path d="m8 8-4 4 4 4M16 8l4 4-4 4" />
    </>
  ),
  atom: (
    <>
      <circle cx="12" cy="12" r="1.6" />
      <ellipse cx="12" cy="12" rx="10" ry="4" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" />
    </>
  ),
  rocket: (
    <>
      <path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.8-.8.8-2.1 0-2.9-.8-.8-2.2-.8-3 0z" />
      <path d="M12 15 9 12a22 22 0 0 1 2-4A13 13 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2z" />
      <path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  // Added for React V02 (SVG instead of emoji, so frames match on the Linux render machine).
  thumb: (
    <>
      <path d="M7 10v12" />
      <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
    </>
  ),
  cart: (
    <>
      <circle cx="8" cy="21" r="1" />
      <circle cx="19" cy="21" r="1" />
      <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
    </>
  ),
  camera: (
    <>
      <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  home: (
    <>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
      <path d="M10 21v-6h4v6" />
    </>
  ),
  chat: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z" />,
  warn: (
    <>
      <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
      <path d="M12 9v4M12 17h.01" />
    </>
  ),
  js: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M10 9v6a2 2 0 0 1-3.5 1.3M17 9.5a2 2 0 0 0-3 .5c0 2.5 3.5 1.5 3.5 4a2 2 0 0 1-3.5 1" />
    </>
  ),
};

export const Icon: React.FC<{name: keyof typeof ICONS | string; size?: number; color?: string; stroke?: number}> = ({
  name,
  size = 32,
  color = C.text,
  stroke = 1.7,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    {ICONS[name]}
  </svg>
);

/** Icon inside a soft tinted tile */
export const IconTile: React.FC<{name: string; accent: string; size?: number}> = ({name, accent, size = 64}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.28,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: `linear-gradient(145deg, ${accent}33, ${accent}0D)`,
      border: `1px solid ${accent}55`,
      boxShadow: `0 0 30px -6px ${accent}88`,
    }}
  >
    <Icon name={name} size={size * 0.52} color={accent} />
  </div>
);

/* ------------------------------------------------------------------ */
/* Scene wrapper & background                                           */
/* ------------------------------------------------------------------ */

export const Scene: React.FC<{dur: number; children: React.ReactNode}> = ({dur, children}) => {
  const f = useCurrentFrame();
  const inP = interpolate(f, [0, 16], [0, 1], {...CL, easing: EASE});
  const outP = interpolate(f, [dur - 14, dur], [0, 1], {...CL, easing: Easing.in(Easing.cubic)});
  const drift = interpolate(f, [0, dur], [1.0, 1.025]);
  return (
    <AbsoluteFill
      style={{
        opacity: inP * (1 - outP),
        filter: `blur(${(1 - inP) * 12 + outP * 14}px)`,
        transform: `scale(${drift * (0.97 + 0.03 * inP) * (1 + outP * 0.04)})`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const Background: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const blob = (x: number, y: number, r: number, color: string, o: number): React.CSSProperties => ({
    position: 'absolute',
    left: x - r,
    top: y - r,
    width: r * 2,
    height: r * 2,
    borderRadius: '50%',
    background: `radial-gradient(circle, ${color} 0%, transparent 65%)`,
    opacity: o,
    filter: 'blur(40px)',
  });
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      {/* aurora */}
      <div style={blob(400 + Math.sin(t * 0.3) * 160, 180 + Math.cos(t * 0.25) * 80, 700, '#2B3FFF', 0.22)} />
      <div style={blob(1550 + Math.cos(t * 0.27) * 180, 860 + Math.sin(t * 0.3) * 90, 720, '#7C3AED', 0.2)} />
      <div style={blob(1200 + Math.sin(t * 0.2) * 220, 120, 520, '#06B6D4', 0.1)} />
      {/* grid */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)`,
          backgroundSize: '80px 80px',
          backgroundPosition: `${-f * 0.15}px ${-f * 0.25}px`,
          WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 50%, black 20%, transparent 85%)',
        }}
      />
      {/* film grain */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'overlay'}}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 8} />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      {/* vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.75) 100%)'}} />
    </AbsoluteFill>
  );
};
