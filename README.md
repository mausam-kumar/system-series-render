# System series — video renderer

Remotion 4 project that renders the videos of an English Frontend System Design series (1920×1080, 30 fps).
Only the picture is rendered here. The voice track is added afterwards, outside this repo.

## Cloud render (GitHub Actions)
Actions → **render** → Run workflow → pick the composition (e.g. `P01`) and the number of parts.
The frames are split into parts that render in parallel; a final job joins them into
`<ID>-video-only.mp4` (artifact).

Fonts: Inter and JetBrains Mono (SIL Open Font License 1.1).
