# Arctic Tundra

A single scrolling website for the Period 6 climate change project by Rishab Manas, Harit Kenia, Reyansh Singh, and Siddharth Velayutham. The page contains all eight research sections, both feedback-loop diagrams, the Alaska field map, and the Works Cited.

[Open the website](https://arctic-tundra-research-atlas.hcl-sandbox-2667.chatgpt.site)

## Open offline

Extract [Arctic Tundra - Period 6.zip](Arctic%20Tundra%20-%20Period%206.zip) and open `index.html`. In a checkout, open `dist/index.html` directly or run `npm start` and visit http://127.0.0.1:4173/.

## Edit

The group's research is in `data/research.json`. The page generator reads that file together with `data/citations.json` and `data/photos.json`. Run `npm run build` with Python 3 installed to regenerate the HTML. `dist/atlas.css` and `dist/atlas.js` control the glass navigation and scroll-linked photographs. The enlarged photo view is in `dist/viewer.css` and `dist/viewer.js`.

[Earlier caribou film version](https://github.com/Person1782/arctic-tundra/tree/f3604aeee44e39b5ebec4281985994900f156454)
