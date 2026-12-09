# A caribou calf at the river

A wordless, illustrated Arctic tundra story. At dawn a calf follows its mother across a thawing valley. Smaller hoofprints follow larger ones through the willow. A ptarmigan watches the calf pass. At the river the mother waits on the far bank. The calf hesitates, tests the water with one hoof, wades across, and reunites with her at sunset.

Seven original gouache-style illustrations, a hand-drawn hoofprint sequence, and a soil cutaway carry the action. The valley and the animals’ journey are fictional. The setting draws on the northern Brooks Range foothills in Alaska. All visitor-facing text and accessibility labels are intentionally editorial placeholders.

## Run it locally

Open `dist/index.html` in a current browser, or run the local server from this directory.

```sh
npm start
```

The server uses Python 3 and serves [the local website](http://127.0.0.1:4173/). There are no package dependencies to install. To change the port, run `python3 -m http.server 4188 --bind 127.0.0.1 --directory dist`. After editing chapter text, templates, or plate markup, rebuild and validate the static page.

```sh
npm run build
python3 scripts/check-content.py
```

## Reading and interaction

| Passage | On screen |
| --- | --- |
| Departure | The calf looks up at its mother at dawn. The following map locates the broad setting. |
| Thaw | Native scroll or a keyboard-operable range blends two registered pictures of the same pair and river bend. |
| Willow trail | Small hoofprints appear behind the mother's larger ones. The calf reaches the edge of the trail. The willow study opens on request. |
| Wildlife encounter | A close view of the ptarmigan frames the passing calf’s legs. A field note contains an editable ecological diagram. |
| Near bank | A full-width illustration establishes the distance between the calf and its mother. A caribou engraving opens from the adjacent note. |
| Underfoot | The illustration’s ground edge becomes a root-bearing soil cross-section. |
| Shared river | A quiet space reserves room for a community account and an appropriately credited contemporary image. |
| The ford | Three distinct poses hold as the reader scrolls or moves the range: the calf waits, dips a hoof, and wades. An optional environmental study compares the riverbank illustration with an aligned ink rendering. |
| Reunion | The calf touches muzzles with its mother as a small herd moves across the far ridge. |

A scroll-linked change follows scroll position in either direction. A sticky spread remains in view briefly while its frames advance. Opening a field note triggers a short fade. A manual range adjustment holds until its sequence leaves view. With reduced motion or JavaScript disabled, both thaw states and all three crossing frames appear as individually captioned illustrations. Each field note is a native HTML disclosure, accessible with Enter or Space. The chapter index also supports keyboard navigation. Desktop and portrait compositions use different framing to keep the animals’ actions visible.

## Editing and publication

- Chapter passages, navigation text, range values, descriptions and headings live in `src/content.mjs`. Short headings (2–7 words), two-to-six-word annotations, and passages of roughly 35–65 words fit the reading columns. The cover subtitle should be one short line.
- `scripts/build.mjs` emits the semantic HTML. `dist/trail.js` and `dist/plates.js` supply the inline vector art, tracking key, and field-note markup. The regional map has embedded labels in `dist/assets/locator.svg`.
- `dist/journey.js` links native scrolling to the illustrations, respects reader-controlled comparisons, and restores chapter focus. The site loads its own art and fonts locally.
- Before classroom use, replace every editorial placeholder, including accessible descriptions. Verify regional plant and animal details, the ecological relationships, and soil labels. The soil layers have no numerical depths. The two riverbank treatments show the same invented scene.
- The contemporary community frame needs a verified image, context, permission, and credit. The supplied school rubric also calls for researched climate evidence, feedback-loop diagrams, scenario comparisons, solutions and MLA citations.

The [opening and ptarmigan notes](story-opening-art.md) and [ford sequence notes](story-sequence-art.md) record the built-in ImageGen prompts and files. [Field-plate notes](plates-notes.md) cover the supporting figures. [Source notes](source-notes.md) cover the sourced locator, typography and licenses.

## Verification

Chromium checks cover the desktop spread, 390px and 320px portrait views, 640px landscape rotation, all ten story anchors, keyboard navigation, disclosure controls, forward and reverse scroll, both ranges, independent viewing of the three ford poses, reduced motion and disabled JavaScript. The placeholder check covers visitor-facing text, image descriptions, SVG labels, local file references and fragment targets. Physical-device, screen-reader, Safari and Firefox testing remain open.
