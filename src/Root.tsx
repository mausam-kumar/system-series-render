import React from 'react';
import {Composition} from 'remotion';
import {P01, P01_TOTAL} from './lessons/P01/P01';
import {E01, E01_TOTAL} from './lessons/E01/E01';
import {E02, E02_TOTAL} from './lessons/E02/E02';
import {E03, E03_TOTAL} from './lessons/E03/E03';
import {E04, E04_TOTAL} from './lessons/E04/E04';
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
    {/* P01: the System series pilot, "ETag and 304" (lessons/P01) */}
    <Composition id="P01" component={P01} durationInFrames={P01_TOTAL} fps={30} width={1920} height={1080} />
    {/* E01: "What frontend system design is, and the five-step answer" (lessons/E01) */}
    <Composition id="E01" component={E01} durationInFrames={E01_TOTAL} fps={30} width={1920} height={1080} />
    {/* E02: "Your first answer: a star-rating widget" (lessons/E02) */}
    <Composition id="E02" component={E02} durationInFrames={E02_TOTAL} fps={30} width={1920} height={1080} />
    {/* E03: "From a URL to pixels" (lessons/E03) */}
    <Composition id="E03" component={E03} durationInFrames={E03_TOTAL} fps={30} width={1920} height={1080} />
    {/* E04: "Why pages stutter: layout, paint and the event loop" (lessons/E04) */}
    <Composition id="E04" component={E04} durationInFrames={E04_TOTAL} fps={30} width={1920} height={1080} />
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
