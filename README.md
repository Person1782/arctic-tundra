# A caribou calf at the river

A silent, 40-second animated film follows a mother caribou and her calf across an imagined valley in the northern foothills of Alaska’s Brooks Range. The camera travels with them from departure to reunion. A ptarmigan flushes from the willow, the mother crosses ahead, and the calf lowers its head, tests the water and wades through the ford.

The story runs on a single video timeline. Ten chapter cues link the footage to the group’s research. The Research link opens the full eight-section paper, including both original feedback-loop diagrams and the final Works Cited. Each shot’s linked label opens the relevant passage. The map, soil cutaway, ecological diagram, community imagery slot and other field notes open on request. They pause the film and preserve its position.

## Watch it

From this directory, run `npm start` with Node.js and open [the local site](http://127.0.0.1:4173/). No package installation is required. To use a different port, run `npm start -- --port 4188`. The built-in preview server supports byte ranges so the browser can request a specific part of an MP4.

The finished files in `dist/assets/` are also playable directly. `tundra-wide.mp4` is 1280 × 720 and `tundra-portrait.mp4` is 720 × 1120. The landscape file is 7.46 MB and the portrait file is 5.89 MB. Both use H.264 at 30 frames per second and contain the same 1,200-frame action. The portrait camera follows its own path to keep the animals visible on a phone.

- Play or pause the film, or drag the timeline. Native scrolling seeks forward or backward through the same shot.
- The chapter index seeks to each passage. A URL ending in `#change`, for example, opens the ford at 26 seconds.
- Playback starts silently when the browser allows it. With reduced motion enabled, the film waits for Play and scroll scrubbing is disabled. JavaScript-free playback uses the browser’s native video controls and chapter media links.
- The browser requests one framing for the current orientation. Rotating across the portrait boundary switches to the other framing at the same film time. On a server that sends the full file for a range request, the enhanced player can cache that file in memory for seeking.

## Edit the story

| File | Purpose |
| --- | --- |
| `src/content.mjs` | Chapter cues, their research links and accessible control labels |
| `src/research.json` | Transcription of the supplied research PDF, including list order, original URLs and diagram positions |
| `src/works-cited.json` | Bibliographic metadata for those original URLs |
| `src/research-view.mjs`, `dist/research.css` | Static research article, contents, responsive layout and MLA Works Cited |
| `scripts/build.mjs` | Generates the HTML player, optional notebook and WebVTT chapter track |
| `dist/journey.js` | Synchronizes media time, play state, chapter navigation, native scrolling and the slider |
| `dist/style.css` | Frames the film, its typography, controls and optional notebook on desktop and mobile |
| `dist/plates.js`, `dist/plates.css` | Editable scientific figures, labels, captions and community image slot |

Run `npm run build` after editing chapter text, cue times or figure markup. Run `python3 scripts/check-content.py` to check authored on-screen and accessible text, chapter-track labels, media paths, and fragment targets. The checker compares the rendered research with the transcription and checks figure order, source URLs and Works Cited. When updating the paper, preserve the authors’ wording, punctuation and original URLs.

## Re-render the animation

The maintained film source lives in `film/`. The renderer evaluates the scene at each frame’s exact time. It builds the walk cycle from joint motion, positions the hooves on the ground, and times the ripples to their water contacts. The two cameras observe the same action. No animation libraries or authoring tools are downloaded during website playback.

- `film/caribou.js` draws the articulated calf and mother, including their weight shifts, reaching motion, breathing and ear movement.
- `film/environment.js` draws the layered landscape, current, vegetation, snow and changing light. The [background artwork notes](film/art/README.md) include the generated painting prompts.
- `film/director.js` sets the camera paths, character movement, bird flight and meeting point.
- `scripts/render-film.mjs` renders the frames through Chromium Canvas, encodes each MP4, and extracts its matching first-frame poster.

Rendering requires Node.js, Playwright, Google Chrome and FFmpeg with libx264 and libwebp. Install Playwright in a separate authoring environment or make its module available through `FILM_PLAYWRIGHT`. Run each command from this directory.

```sh
node scripts/render-film.mjs --wide
node scripts/render-film.mjs --portrait
npm run build
python3 scripts/check-content.py
```

## Editorial work and verification

The landscape, timing and animal encounter are fictional. Review regional species details, ecological relationships and the conceptual soil profile before using them as scientific examples. Replace community imagery with a verified, credited asset and replace accessibility placeholders before classroom publication. The paper and its two feedback diagrams are reproduced from the group’s submitted PDF. Works Cited adds bibliographic metadata to its 24 URLs. [Cartographic and font sources](source-notes.md) · [Field-plate notes](plates-notes.md)

The two encoded films were decoded and checked for their expected dimensions, duration, frame rate and distinct frames. Chromium testing covered desktop and phone playback, changing orientation, forward and reverse scrolling, keyboard seeks, chapter deep links, field-note controls, reduced motion, disabled JavaScript and the retry state. JavaScript-free chapter links rely on the host serving valid byte ranges. Physical-device, assistive screen-reader, Safari and Firefox tests remain open.
