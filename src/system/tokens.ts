/**
 * System series kit: colours and sizes (production/FORMAT-SYSTEM.md §2 "Sizes", §3 "Colours").
 * No size here is below 26 px (lint item 19 greps this folder for literal font sizes).
 */
export {FONT, MONO} from '../theme';

/** STANDARDS §4 colour meanings only (D9: no new colour). Each is always paired with a word or a shape. */
export const LANE = {
  server: '#4F8CFF', // blue = server
  client: '#34D399', // green = client
  stream: '#8B5CF6', // purple = streaming
  wait: '#FBBF24', // amber = waiting / in flight
  commit: '#EC4899', // pink = committed (reached the page)
  error: '#EF4444', // red = error or discarded
  idle: '#6B7280', // grey = inactive
};

export const SYS = {
  desk: '#0B0D12',
  panel: '#141821',
  text: '#F3F5F9',
  dim: '#9AA3B5',
  partName: 44, // diagram part names (≥ 34)
  partSub: 30, // secondary text inside a diagram (≥ 26, ≤ 3 words)
  chip: 32, // a tag riding on a dot or a part (part text, ≥ 26)
  number: 96, // number-panel numbers (≥ 56)
  numberUnit: 44,
  caption: 34, // captions on panels (≥ 32)
  label: 34, // the one label (bottom strip)
};

/** The one focus on a diagram part: a 6 px white outline with a soft glow (FORMAT §3). */
export const FOCUS_RING = '0 0 0 6px #FFFFFF, 0 0 34px 10px rgba(255,255,255,0.35)';
/** The same focus on a light capture (E02 G7 r1): a 2 px dark keyline inside the 6 px white outline, so it shows on cream. Added; FOCUS_RING is unchanged. */
export const FOCUS_RING_LIGHT = '0 0 0 2px #0B0D12, 0 0 0 8px #FFFFFF, 0 0 0 10px #0B0D12, 0 0 34px 10px rgba(255,255,255,0.35)';
/** The kit's soft band on a capture, code or terminal row: neutral white (blue would read as "server", STANDARDS §4). */
export const BAND = {bg: 'rgba(255,255,255,0.10)', bar: '#FFFFFF', edge: 'inset 0 0 0 3px rgba(255,255,255,0.85)'};
export const SAFE_BOTTOM = 990; // y 1000–1080 is the label strip
