import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chapters, interfaceText as ui } from '../src/content.mjs';
import { plates } from '../dist/plates.js';

const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const wrap = token => escape(token).replaceAll('_', '_<wbr>');
const icon = (id, cls = '') => `<svg class="icon ${cls}" aria-hidden="true" focusable="false"><use href="#${id}"/></svg>`;
const graphic = (id, viewBox, paths) => `<symbol id="${id}" viewBox="${viewBox}">${paths}</symbol>`;
const symbols =
  graphic('atlas-mark', '0 0 44 40', '<g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="m2 29 7-9 5 2 10-17 7 12 4-3 7 15"/><path d="m2 34 10-11 3 4 9-15 8 11 3-2 7 13"/><path d="m7 35 7-6 3 3 7-12 6 8 3-2 6 9"/></g>') +
  graphic('menu-mark', '0 0 22 22', '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M3 6h16M3 11h16M3 16h10"/></g>') +
  graphic('close-mark', '0 0 24 24', '<path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.5"/>') +
  graphic('register-mark', '0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.2"><circle cx="12" cy="12" r="6.5"/><path d="M12 1v7m0 8v7M1 12h7m8 0h7"/></g><circle cx="12" cy="12" r="1.3" fill="currentColor"/>') +
  graphic('compass-mark', '0 0 24 24', '<g fill="none" stroke="currentColor" stroke-width="1.15"><circle cx="12" cy="12" r="9"/><path d="m16 7-2.6 6.5L7 17l3.5-6.3z"/></g><path d="m10.5 10.7 5.5-3.7-2.6 6.5z" fill="currentColor"/>') +
  graphic('down-mark', '0 0 24 24', '<path d="M12 3v16m-6-6 6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>');

const eyebrow = (tag, mark = 'register-mark') => `<div class="eyebrow">${icon(mark)}<span>${wrap(tag)}</span></div>`;
function copy(chapter, mark) {
  return `<div class="chapter-copy">${eyebrow(chapter.label, mark)}<h2 id="${chapter.id}-heading" tabindex="-1">${wrap(chapter.heading)}</h2><p>${wrap(chapter.body)}</p></div>`;
}
const start = (chapter, cls) => `<section class="beat ${cls}" data-beat="${chapter.id}" id="${chapter.id}" aria-labelledby="${chapter.id}-heading">`;
const fieldPlate = type => `<div class="field-plate" data-plate="${type}">${plates[type]}</div>`;
function comparison(type, caption, first, second, midpoint) {
  return `<div class="compare-control"><div class="range-labels" aria-hidden="true"><span>${wrap(first)}</span><span>${wrap(second)}</span></div><input type="range" min="0" max="100" step="1" value="0" id="${type}-range" data-comparison="${type}" aria-label="${escape(caption)}" aria-valuetext="${escape(first)}" data-first="${escape(first)}" data-middle="${escape(midpoint)}" data-last="${escape(second)}"></div>`;
}
function still(file, label, description) {
  return `<figure><img loading="lazy" decoding="async" src="assets/${file}.webp" width="1774" height="887" alt="${escape(description)}"><figcaption>${wrap(label)}</figcaption></figure>`;
}
function buildScene(chapter) {
  switch (chapter.id) {
    case 'opening':
      return `${start(chapter, 'hero landscape-beat')}<div class="hero-landscape" role="img" aria-label="${ui.landscapeAlt}"></div><div class="hero-intro">${eyebrow(chapter.label)}<h1 id="opening-heading" tabindex="-1">${escape(chapter.heading)}</h1><p>${escape(chapter.body)}</p></div><div class="hero-foot"><a class="scroll-cue" href="#location"><span class="circle-icon">${icon('down-mark')}</span><span>${wrap(ui.scroll)}</span></a><div class="view-caption">${icon('compass-mark')}<span>${wrap(ui.caption)}</span></div></div></section>`;
    case 'location':
      return `${start(chapter, 'locator-beat')}<div class="paper-mask"></div><div class="layout locator-layout">${copy(chapter, 'compass-mark')}<figure class="locator-figure"><img src="assets/locator.svg" width="462" height="428" alt="${ui.locatorAlt}" decoding="async"><figcaption><i aria-hidden="true"></i>${wrap(ui.mapCaption)}</figcaption></figure></div></section>`;
    case 'seasons':
    case 'change': {
      const season = chapter.id === 'seasons';
      const control = season ? comparison('seasons', ui.seasonRange, ui.winter, ui.summer, ui.middleSeason) : comparison('change', ui.changeRange, ui.landscapeView, ui.studyView, ui.splitView);
      const pair = season ? still('landscape-winter', ui.winter, ui.winterAlt) + still('landscape', ui.summer, ui.summerAlt) : still('landscape', ui.landscapeView, ui.summerAlt) + still('landscape-study', ui.studyView, ui.studyAlt);
      return `${start(chapter, 'observation landscape-beat')}<div class="observation-inner"><div class="observation-text">${copy(chapter)}</div><div class="observation-control">${control}</div></div><div class="still-pair">${pair}</div></section>`;
    }
    case 'plants':
    case 'animals':
    case 'ecology':
    case 'community': {
      const type = { plants: 'plant', animals: 'animal', ecology: 'web', community: 'community' }[chapter.id];
      return `${start(chapter, 'specimen specimen-' + type)}<div class="layout sheet-layout">${copy(chapter)}${fieldPlate(type)}</div>${type === 'web' ? '<div class="bank-rim" aria-hidden="true"></div>' : ''}</section>`;
    }
    case 'ground':
      return `${start(chapter, 'ground-beat')}<div class="layout ground-copy">${copy(chapter)}</div>${fieldPlate('soil')}</section>`;
    case 'closing':
      return `${start(chapter, 'closing landscape-beat')}<div class="hero-landscape" role="img" aria-label="${ui.closingAlt}"></div><div class="closing-copy">${copy(chapter)}</div></section>`;
  }
}

const links = chapters.map(ch => `<li><a href="#${ch.id}" data-index-link="${ch.id}"${ch.id === 'opening' ? ' aria-current="location"' : ''}><span class="index-mark" aria-hidden="true"></span>${wrap(ch.heading)}</a></li>`).join('');
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#c6cfc4"><title>${escape(ui.title)}</title>
<link rel="icon" href="assets/atlas.svg" type="image/svg+xml"><link rel="preload" href="assets/landscape.webp" as="image" fetchpriority="high"><link rel="preload" href="assets/fonts/instrument-serif.woff2" as="font" type="font/woff2" crossorigin>
<noscript><style>.mast .index-trigger{display:none}</style></noscript><link rel="stylesheet" href="style.css"><link rel="stylesheet" href="plates.css"><script type="module" src="journey.js"></script></head>
<body><svg class="symbols" aria-hidden="true" focusable="false"><defs>${symbols}</defs></svg>
<a class="skip" href="#opening-heading">${wrap(ui.skip)}</a>
<div class="world" aria-hidden="true"><div class="world-camera"><img class="terrain" src="assets/landscape.webp" width="1774" height="887" alt="" fetchpriority="high"><img class="terrain near-bank" src="assets/landscape.webp" width="1774" height="887" alt=""><img class="terrain winter" data-src="assets/landscape-winter.webp" width="1774" height="887" alt=""><img class="terrain study" data-src="assets/landscape-study.webp" width="1774" height="887" alt=""></div></div>
<header class="mast"><div class="mast-inner"><a class="brand" href="#opening" aria-label="${escape(ui.home)}">${icon('atlas-mark', 'brand-icon')}<span>${wrap(ui.brand)}</span></a><button class="index-trigger" popovertarget="chapter-index" aria-controls="chapter-index">${icon('menu-mark')}<span>${wrap(ui.index)}</span></button><noscript><a class="index-trigger index-fallback" href="#static-index">${icon('menu-mark')}<span>${wrap(ui.index)}</span></a></noscript></div></header>
<nav class="index-panel" id="chapter-index" popover="auto" aria-label="${escape(ui.indexNav)}"><div class="index-title"><span>${wrap(ui.indexHeading)}</span><button popovertarget="chapter-index" popovertargetaction="hide" aria-label="${escape(ui.closeIndex)}">${icon('close-mark')}</button></div><ol>${links}</ol></nav>
<noscript><nav class="index-panel static-index" id="static-index" tabindex="-1" aria-label="${escape(ui.indexNav)}"><div class="index-title"><span>${wrap(ui.indexHeading)}</span><a href="#opening" aria-label="${escape(ui.closeIndex)}">${icon('close-mark')}</a></div><ol>${chapters.map(ch => `<li><a href="#${ch.id}">${wrap(ch.heading)}</a></li>`).join('')}</ol></nav></noscript>
<main>${chapters.map(buildScene).join('\n')}</main></body></html>`;
await writeFile(fileURLToPath(new URL('../dist/index.html', import.meta.url)), html);
