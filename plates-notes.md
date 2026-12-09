# Field plate production notes

These notes are for editors and are kept outside the public website directory.

| Plate | Artwork and editorial status |
| --- | --- |
| Plant | `dist/assets/willow-engraving.svg` is an original, hand-authored vector study of a willow-like sprig. Repeated leaf forms, buds, engraved veins and muted stippling illustrate the specimen treatment. Choose a documented local willow and review the drawing against a reference before assigning a species or adaptation. |
| Animal | `dist/assets/fauna-engraving.webp` is an original, AI-generated interpretive engraving, compressed at 1080 × 720 for the website. The refuge mammal list confirms the regional presence of caribou. Review anatomy, coat, season and antler form before assigning a specific age, sex, herd or adaptation. [Regional mammal list](https://www.fws.gov/node/266565) |
| Ecological connections | The diamond-shaped layout is a structural mockup. Its four anonymous nodes use distinct patterns. Its undirected lines demonstrate progressive reveal. Verify each organism, each relationship and its direction with regional sources before replacing the placeholders. If the final text is longer, use a stacked text key so associations stay clear at narrow widths. |
| Soil | `dist/assets/soil-section.svg` is an original conceptual drawing of a root-bearing upper section above frozen ground. Band heights, root depths and ice shapes are illustrative. A region-specific soil profile and review of the labels are required before describing a site. [National Park Service permafrost overview](https://www.nps.gov/gaar/learn/nature/permafrost.htm) |
| Community | The empty frame reserves space for an actual photograph, caption, credit and accessible description. Obtain the image, context, permissions and appropriate credit from its creator or community source. |

## Replacing the placeholders

Edit the figure markup in `dist/plates.js` and regenerate the HTML. Replace the figure alt and accessible names as well as the visible labels. A useful image description identifies the subject and the feature needed to follow the scene. For the ecological diagram, describe the relationships in the adjacent explanatory text. Aim for short callouts of two to six words, or place extended descriptions outside the image.

## Caribou engraving generation

The built-in ImageGen tool received the following prompt. The generated image contains no text and has no external photographic source.

> Use case: scientific-educational. Asset: museum natural-history engraving for an Arctic tundra field guide. One anatomically plausible adult Alaskan barren-ground caribou, side profile with its nose pointing LEFT, still and attentive on all four hooves, forelegs very slightly staggered, distinctive rangifer arcing branched antlers incl lower brow tine and long muzzle, thick winter neck mane, convincing musculature, dark muzzle. Mid-19th-century scientific copperplate etching, refined organic fine sepia-gray engraved hatching all over the fur, restrained silver ochre undertones, elegant thin contours, darker underside. Entire complete animal visible with natural broad body proportions. Eye-level, horizontal landscape sheet, center figure, margins 9% all around antlers nose tail and hoof. Only a few fine small hatches directly below the hooves. Clean uniform plain warm ivory nearly white background for printing. No scene, no labels, no writing, no border, no symbols, no other plates, no letters, no numbers, no shadow wash, no humans. Skilled naturalist detailed linework with real animal anatomy, serious archival wildlife illustration.

