# Arctic tundra field atlas

A ten-chapter, placeholder-only scrollytelling website set in an imagined river valley in the northern foothills of Alaska’s Brooks Range. One landscape supplies the opening, seasonal transition, field-study margin, cutaway surface, environmental line study, and closing.

## Run locally

From this directory, run the following command, then visit [the local preview](http://127.0.0.1:4173/).

```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

The finished site is already in `dist/`. No package installation is required. After editing chapter content or figure markup, use Node.js and Python 3 to regenerate and check it.

```sh
node scripts/build.mjs
python3 scripts/check-content.py
```

## Edit the experience

| File | Role |
| --- | --- |
| `src/content.mjs` | Chapter text, interface labels, image descriptions, and spoken comparison values |
| `dist/plates.js` | Specimen captions, accessible figure descriptions, diagram nodes, layer labels, and the community image slot |
| `dist/assets/locator.svg` | Map geometry and the map’s embedded labels |
| `scripts/build.mjs` | Produces semantic HTML with the complete story already present |
| `dist/journey.js` | Scroll progress, manual comparison controls, motion preferences, navigation focus, and asset fallbacks |
| `dist/style.css`, `dist/plates.css` | Typography, responsive composition, motion, and plate treatments |

Use short titles of about 2–7 words and captions or callouts of 2–6 words. The reading column allows roughly 40–70 words per passage. The hero subtitle works best on one short line. Replace each meaningful accessible description with text that explains what the reader needs to perceive. Decorative images have empty alt attributes by design. The placeholder checker expects a placeholder-only prototype and will report completed editorial copy once that phase begins.

## Journey and interaction

Native scrolling sets each visual state. Scrolling back restores the earlier state. A sticky composition stays in view while the document continues moving. A scroll-linked change tracks position directly. A triggered animation plays once when an annotation enters view. Static plates and reading passages hold still.

| Transition | Continuity and focal change | Narrow-screen and reduced-motion treatment |
| --- | --- | --- |
| Opening to locator | The near bank shifts against the ridge. The map enters over the sky on a sheet that fades out along its lower edge. | The portrait crop follows the bend. The map sits below the text. Reduced motion keeps the opening steady. |
| Locator to seasons | The sheet clears to the same valley in winter. The fixed ridge and river geometry anchor the thaw. | The range supports touch and arrow keys. Reduced motion presents two labeled stills. |
| Seasons to plants | The summer bank stays visible in the margin of the botanical plate. An engraved sprig takes visual focus. | Single-column text leads into the drawing. The label is always readable. |
| Plants to animals | The page edge and terrain remain in place while the illustration changes from twig to caribou. | The plates keep their reading order. Annotation fades are omitted with reduced motion. |
| Animals to ecology | The observation marker remains at the margin. Anonymous nodes and progressive lines demonstrate the diagram structure. | The diagram fits the page. All edges are drawn in the static version. |
| Ecology to soil | The paper clears to the landscape. The near ground meets the clipped top of the root-bearing soil illustration and rises with the document. | The cutaway occupies the full width. Direct labels remain visible in every motion mode. |
| Soil to community | The cutaway passes upward. Daylight returns in the shared margin beside the reserved editorial image space. | The credit and caption sit below the image slot. The plate holds still. |
| Community to environmental change | The sheet clears to the original bend. A moving boundary reveals an aligned pen-and-wash study. | The range supports touch and keyboard adjustment. The static version shows both views with captions. |
| Environmental change to closing | The line study withdraws. The viewpoint settles back to its opening scale and focal point. | The original portrait crop returns. Reduced motion shows the closing as a still. |

The native ranges follow scroll progress until adjusted by the reader. Manual adjustments hold for as long as the chapter remains in view. Leaving the chapter resets that override. The chapter index supports keyboard selection and Escape. With JavaScript disabled, a separate native fragment index provides direct navigation and the comparisons appear as stills. The site has no external runtime dependencies. The opening image and its display font are preloaded. Seasonal variants, illustrations and captions lower in the story can load later.

## Editorial work before classroom use

- Replace chapter copy, labels, credits, image descriptions and other accessible text. The locator marks a broad region. The landscape is conceptual.
- Verify the willow identification, caribou depiction, ecological connections, seasonal interpretation and soil profile with appropriate regional sources. The food web currently demonstrates structure. The layer illustration has no depth scale.
- Supply a contemporary community image with permission, context, caption and credit. Source any measured environmental comparison separately. The current line study depicts the geometry of the opening artwork.
- The supplied class PDF describes a researched presentation. Its title-page details, climate science, attribution evidence, two feedback-loop diagrams, scenario comparison, solutions and MLA references still require editorial work for a submission. The website currently implements the approved placeholder-only design.

The [artwork notes](artwork-notes.md) record the built-in ImageGen prompts and landscape files. The [field plate notes](plates-notes.md) identify the artwork, scientific limits and replacement tasks. The [source notes](source-notes.md) record map provenance, font sources and included licenses.

## Verification

Tested locally in Chromium at 1440 × 900, 1360 × 850, 390 × 844, 320 × 640, and a 640 × 320 rotation. Checks covered ten chapter targets, normal and reverse scrolling, keyboard opening and dismissal of the index, focus after chapter jumps, range endpoints, changing motion preferences while the page is open, disabled JavaScript, absent landscape and locator assets, and horizontal overflow. The static content check covers page text, accessible labels, embedded SVG text, local asset paths and fragment targets.

Physical devices, Safari, Firefox, assistive screen-reader speech, and sustained frame rates on low-end hardware have not been tested. Scientific and cultural publication review remain open.
