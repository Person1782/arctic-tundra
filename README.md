# Arctic Tundra

A single scrolling website for the Period 6 climate change project by Rishab Manas, Harit Kenia, Reyansh Singh, and Siddharth Velayutham. The page contains all eight research sections, both feedback-loop diagrams, the Alaska field map, and the Works Cited.

[Open the website](https://arctic-tundra-research-atlas.hcl-sandbox-2667.chatgpt.site)

Open the stack of photographs on the cover to enter the field gallery. Drag a photograph or swipe horizontally on a trackpad to rotate the gallery. The arrow keys work when the gallery has focus. Ordinary vertical scrolling continues into the research.

## Open offline

Extract [Arctic Tundra - Period 6.zip](Arctic%20Tundra%20-%20Period%206.zip) and open `index.html`. In a checkout, open `dist/index.html` directly or run `npm start` and visit http://127.0.0.1:4173/.

## Edit

The group's research is in `data/research.json`. The page generator reads that file together with `data/citations.json` and `data/photos.json`. Run `npm run build` with Python 3 installed to regenerate the HTML. The gallery selection is in `carousel.py`, with input and animation in `dist/carousel.js`. The chapter decks and panoramas use `dist/chapter-motion.js` and `dist/chapter-motion.css`.

[Earlier caribou film version](https://github.com/Person1782/arctic-tundra/tree/f3604aeee44e39b5ebec4281985994900f156454)
