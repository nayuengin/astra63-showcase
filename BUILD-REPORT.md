# Playground — Eight interactive works

## Acceptance criteria set before implementation

Each piece has to work by itself, with a mouse and on a 390 × 844 touch screen. Its first frame must have a distinct silhouette, type treatment and palette. An interaction must change the work visibly and be repeatable. The review standard is the craft of a juried interactive exhibition. The verdicts are self-assessments.

1. **After the Storm** — A sea story in four passages. The sails, distant sky, near waves and words must travel at different depths. The turn from danger to daylight must follow the reader's scroll in either direction. The mast and story must both be legible in portrait.
2. **Flux** — A WebGL study of particle motion. Thousands of individual lights must read as a single luminous, sculptural current. A finger must be able to disturb the flow, release it and move between three distinct states without a cut.
3. **Type Press** — A live typographic poster. Black ink, red paper and a single word should fill the composition. A change to the word or the distortion must be reflected directly in the type, including at the narrowest width.
4. **Bunny Dash** — A miniature pixel arcade. The rabbit, collectibles and obstacles must be unambiguous against a moving landscape. Start, jump, score, collision and instant replay must work with a key or a tap.
5. **Resonance** — A music visualizer. A silent opening must offer a clear sound choice. During playback, the low end and upper frequencies must drive different parts of the image. The transport must agree with the music.
6. **Alloy** — A navigable Three.js gallery. Highlights must describe the curvature of the exhibited solids. Rotation and translation must both be visible, including by touch, with a reliable way back to the opening composition.
7. **Chronoflora** — A clock grown from linework. Hours, minutes and seconds must drive an evolving botanical drawing. The local time must remain readable, and changing cities must keep analog and digital time in step.
8. **Lueur** — An invented fragrance house. Directional light and glass must give a flat screen the weight of a product photograph. A restrained editorial hierarchy must carry from the opening composition into the scent notes, with no dead ends in navigation.

**Index** — The collection should read as a designed print edition. Eight visually distinct covers must lead directly to their works. Navigation and titles must survive both aspect ratios.

## Browser review

A round means capturing a version, inspecting it and deciding whether to change it. Extra frames, diagnostic retries on unchanged code and the final regression run do not count as new design rounds. The linked pairs show the accepted composition in Chromium at **1440 × 900** and **390 × 844**. They are scaled down for this log. “Pass” records my assessment against the criteria above. There was no awards submission or jury evaluation.

| Work and experience | Rounds | Observations and final decision |
| --- | ---: | --- |
| [01 · After the Storm](proof/01.webp) — Follow a brass compass through a storm at sea. | 2 | R1 found that the narrow viewport blurred the rigging. R2 corrected the texture scale, raised the contrast of the chapter markers and adjusted the moon and framing. All four passages were captured. **Pass** |
| [02 · Flux](proof/02.webp) — Draw a ribbon of light into a sphere or a double helix. | 3 | R1 caught clipped arcs and a faint center. R2 improved the framing and light, but the helix looked like a solid tube. R3 separated the two currents. Drag, all three forms and pause worked. **Pass** |
| [03 · Type Press](proof/03.webp) — Typeset and bend a word on three colors of paper. | 2 | R1 exposed excessive compression at high wave settings. A local server interruption also prevented the mobile font load. R2 tightened the wave limits, made startup independent of font success and verified direct file loading, text editing, paper and motion controls. **Pass** |
| [04 · Bunny Dash](proof/04.webp) — Jump hedgehogs and collect carrots in a scrolling meadow. | 3 | R1 found a blank meadow before the first animation tick. R2 painted immediately and corrected the scrolling scenery. Portrait resize still cleared the canvas in the frozen test. R3 checked the first displayed frames after resize, keyboard and tap jumps, pickup bonus, collision, best score and restart. **Pass** |
| [05 · Resonance](proof/05.webp) — Follow bass, harmony and percussion in moving bands of light. | 2 | R1 left very little clearance around the ring and transport. R2 separated them and checked silent entry, both sound choices, live frequency data, seeking, pause, mute and resume. **Pass** |
| [06 · Alloy](proof/06.webp) — Rotate, move and zoom in on three reflective solids. | 2 | R1 put the object too low in portrait and lost the shadow behind it. R2 moved the camera and shadow, and replaced the four-faced exhibit with a twelve-faced one for more reflections. Mouse and touch drags, reset and object changes were exercised. **Pass** |
| [07 · Chronoflora](proof/07.webp) — A botanical clock in seven time settings and three inks. | 3 | R1 failed to draw due to stray markup in the script, confirmed on diagnostic retry. R2 displayed the correct time after a city change, though the hands blended into the petals. R3 strengthened hand outlines and rebalanced the portrait layout. **Pass** |
| [08 · Lueur](proof/08.webp) — Discover three perfumes, their ingredients and stories. | 2 | R1 showed uneven portrait spacing and a desktop link too close to the tabletop. R2 centered and enlarged the bottle on mobile and lowered the horizon on desktop. Scent changes, note navigation and collection links worked. **Pass** |
| [Index · Playground](proof/00.webp) — Browse covers or switch to a list. | 2 | R1 nearly cut off the last captions at 1440 × 900. R2 adjusted spacing and title tracking. All eight covers loaded and switched layouts. **Pass** |

## Production notes

- The earlier sailing animation in this workspace supplied the illustrated ship, water and weather for the first work. The reader now controls the passage between scenes. Other visuals use browser drawing, inline vector graphics, typography, mathematical surfaces and shaders. The index covers are captures of the works.
- **Image generation spend — ¥0.** No generation requests were made. There are no transactions to log.
- The site consists of static files. Open `index.html` or any work's `index.html` with the relative folder structure intact. Three.js r160 and the fonts are bundled with their licenses. No network service is needed to view the collection.
- **Afterglow** is an original, one-minute stereo composition at 120 BPM. `work05/score.js` synthesizes the instruments from oscillators and seeded noise. The playback graph measures the signal before the mute gain. The film uses the same composition. No external samples or recordings were used.

## Film

[Playground · promo.mp4](promo.mp4) opens on the gallery. The eight chapters start at 00:02, 00:09, 00:16, 00:23, 00:30, 00:37, 00:44 and 00:51. Each has a title and a short description of its interaction. A two-second end card closes the film.

- **Picture** — 60.000 seconds, 1920 × 1080, H.264, 24 fps, 1,440 frames, 4:2:0.
- **Sound** — Afterglow, stereo AAC, 44.1 kHz. The embedded player starts muted on request and pauses when closed.
- **Capture** — Playwright opened the finished pages on a loopback HTTP server. The sequence includes scrolling, pointer gestures, typing, palette changes, keyboard jumps, audio seeking, city changes and scent selection. Each site contributed 168 frames. The opening adds 48 gallery frames and the closing adds 48 title frames.
- **Timing** — Software rendering was slower than real time. Browser animation callbacks were stepped for capture. The clock advances at 1.9× in its shot. The interactive clock uses live time. The visualizer was re-cued to the corresponding point in the master before each frame.
- **Editorial checks** — After a recording interruption the sea sequence resumed at the next frame. A first edit blended adjacent frames and doubled the moving text. The final edit uses browser frames for all 24 samples per second. Four caption bars were deepened to cover partial interface labels. The audio master was adjusted after an AAC peak check.

## Reproduction and scope

The optional scripts in `tools/` use Node, Playwright Core, local Chromium, FFmpeg and ffprobe. Set `PLAYWRIGHT_CORE` to a local installation if the package is outside Node's module search path. Set `CHROME` to the Chromium executable when needed. The default HTTP origin is `http://127.0.0.1:4173/` and can be changed with `BASE`.

```sh
# Run a static server in the repository root for the HTTP checks and capture.
python3 -B -m http.server 4173 --bind 127.0.0.1
```

```sh
# In a second shell, from the same directory
FILE=1 node tools/shoot.cjs 0 1 2 3 4 5 6 7 8
node tools/capture.cjs 0 1 2 3 4 5 6 7 8
node tools/titles.cjs
bash tools/edit.sh
```

The capture and editing commands regenerate the film. Intermediate files stay in `.studio/`. The game varies the distance between obstacles, so a new recording can differ from this one.

## Verification and limitations

- `FILE=1 node tools/shoot.cjs 0 1 2 3 4 5 6 7 8` finished with exit code 0. All 18 page and viewport combinations passed with zero page or console errors. The script checks overflow and exercises the controls listed above. `node tools/shoot.cjs 0` repeated the gallery and reel checks over loopback HTTP with exit code 0 on both viewports, including muted playback, picture dimensions, duration and pause on close.
- `node --check` and a syntax and link scan passed. The scan covered 9 HTML documents, 10 authored site scripts and 43 local file references in HTML. A separate static review of site behavior, navigation, input and audio defaults found no release-blocking issues.
- `ffprobe` verified matching 60.000-second streams and 1,440 picture frames. `ffmpeg -v error -xerror -i promo.mp4 -map 0:v -map 0:a -f null -` decoded the complete film with exit code 0. Loudness measured −15.8 LUFS integrated, with a true peak of −1.9 dBTP. I checked the opening, all eight captions and the closing card in the encoded film.
- Browser checks used Chromium with software WebGL and emulated touch. Physical phones, Safari and Firefox were not tested. The sea, particle and sculpture experiences need WebGL 2 for motion. Their static covers remain visible without it. Real device frame rates depend on graphics hardware.
