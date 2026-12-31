import React from 'react';
import {Composition} from 'remotion';
import {N01, N01_TOTAL} from './lessons/N01/N01';
import {N02, N02_TOTAL} from './lessons/N02/N02';
import {N03, N03_TOTAL} from './lessons/N03/N03';
import {N04, N04_TOTAL} from './lessons/N04/N04';
import {N05, N05_TOTAL} from './lessons/N05/N05';
import {N03A, N03A_TOTAL} from './lessons/N03A/N03A';
import {N03B, N03B_TOTAL} from './lessons/N03B/N03B';
// One <Composition> per lesson is added here (src/lessons/<ID>/<ID>.tsx, timing from src/lessons/<ID>/timing.json).
export const RemotionRoot: React.FC = () => (
  <>
    {/* N01: "What is Frontend System Design?" (lessons/N01) */}
    <Composition id="N01" component={N01} durationInFrames={N01_TOTAL} fps={30} width={1920} height={1080} />
    {/* N02: "The Critical Rendering Path" (lessons/N02) */}
    <Composition id="N02" component={N02} durationInFrames={N02_TOTAL} fps={30} width={1920} height={1080} />
    {/* N03: "The Main Thread and Long Tasks" (lessons/N03) */}
    <Composition id="N03" component={N03} durationInFrames={N03_TOTAL} fps={30} width={1920} height={1080} />
    {/* N04: "CSR vs SSR" (lessons/N04) */}
    <Composition id="N04" component={N04} durationInFrames={N04_TOTAL} fps={30} width={1920} height={1080} />
    {/* N05: "Pages Built Ahead of Time" (lessons/N05) */}
    <Composition id="N05" component={N05} durationInFrames={N05_TOTAL} fps={30} width={1920} height={1080} />
    {/* N03A: "Why Your Click Waits" (lessons/N03A) */}
    <Composition id="N03A" component={N03A} durationInFrames={N03A_TOTAL} fps={30} width={1920} height={1080} />
    {/* N03B: "Fixing a Slow Search Box" (lessons/N03B) */}
    <Composition id="N03B" component={N03B} durationInFrames={N03B_TOTAL} fps={30} width={1920} height={1080} />
  </>
);
