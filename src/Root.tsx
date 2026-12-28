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
  </>
);
