import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chapters, fieldNotes, interfaceText as ui } from '../src/content.mjs';
import { plates } from '../dist/plates.js';
import { trailPlate } from '../dist/trail.js';

const esc = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const wrap = value => esc(value).replaceAll('_', '_<wbr>');
const icon = (id, cls = '') => `<svg class="icon ${cls}" aria-hidden="true" focusable="false"><use href="#${id}"/></svg>`;

const symbols = `<symbol id="hoof-mark" viewBox="0 0 40 40"><g fill="currentColor"><path d="M18.8 6.4c-3.7 1-10.7 11.2-10.3 17.4.2 4.1 2.7 6.2 5.6 5.4 3.3-.9 4.7-5.6 5.1-10.2.5-5.7 1.7-11.4-.4-12.6Z"/><path d="M24 5.4c-1.7 1.4.6 8.6.3 15.2-.2 5 1.2 7.8 4.3 7.7 3.6-.1 5.7-4.6 4.2-9.8C31.3 13 26.3 6.5 24 5.4Z"/><path d="M9.1 30.7c-1.8.1-4 2.6-3.6 4.5.4 1.6 2.6.9 4-.9 1-1.4 1.3-3.5-.4-3.6Zm20.3-1.1c1.5-.3 4.6 1.9 4.8 3.8.1 1.3-2.3 1.5-3.8.2-1.5-1.2-2.3-3.1-1-4Z"/></g></symbol>
<symbol id="menu-mark" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 5h18M3 12h18M3 19h12"/></g></symbol>
<symbol id="close-mark" viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19" fill="none" stroke="currentColor" stroke-width="1.4"/></symbol>
<symbol id="note-mark" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"><path d="M5 3.5h13a1 1 0 0 1 1 1v16H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 1-2zM4.5 17.5H19M8 4v13"/><path d="M11 8h5m-5 3h4"/></g></symbol>
<symbol id="down-mark" viewBox="0 0 24 24"><path d="M12 3v16m-6-6 6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></symbol>`;

const eyebrow = token => `<div class="eyebrow"><i aria-hidden="true"></i>${wrap(token)}</div>`;
function copy(chapter, level = 2) {
  return `<div class="chapter-copy">${eyebrow(chapter.label)}<h${level} id="${chapter.id}-heading" tabindex="-1">${wrap(chapter.heading)}</h${level}><p>${wrap(chapter.body)}</p></div>`;
}
const start = (chapter, cls) => `<section class="beat ${cls}" data-beat="${chapter.id}" id="${chapter.id}" aria-labelledby="${chapter.id}-heading">`;
const plate = type => `<div class="field-plate" data-plate="${type}">${plates[type]}</div>`;
function art(file, alt, cls = '', eager = false) {
  const [width, height] = file === 'story-willow-bird' ? [1152, 768] : [1774, 887];
  return `<img class="${cls}" src="assets/${file}.webp" width="${width}" height="${height}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
}
function note(id, extra = '') {
  const [label, body] = fieldNotes[id];
  return `<details class="field-note"><summary>${icon('note-mark')}<span>${wrap(label)}</span><i aria-hidden="true"></i></summary><div class="note-content">${body ? `<p>${wrap(body)}</p>` : ''}${extra}</div></details>`;
}

const seasonal = {
  id: 'seasons', first: 'story-snow', last: 'story-dawn',
  labelA: ui.thawStart, labelB: ui.thawEnd, middle: ui.middleSeason,
  altA: ui.thawStartAlt, altB: ui.thawEndAlt, control: ui.seasonRange
};
const crossing = {
  id: 'change', first: 'story-bank', last: 'story-crossing',
  labelA: ui.bank, labelB: ui.crossing, middle: ui.firstStep, middleFrame: 'story-first-step', altMiddle: ui.firstStepAlt,
  altA: ui.bankAlt, altB: ui.crossingAlt, control: ui.crossingRange
};
function comparison(chapter, sequence) {
  const {id, first, last, labelA, labelB, middle, altA, altB, control} = sequence;
  const middleFrame = sequence.middleFrame ? `<figure class="middle-frame">${art(sequence.middleFrame, sequence.altMiddle)}<figcaption>${wrap(middle)}</figcaption></figure>` : '';
  const imagePair = `<div class="picture-pair"><figure class="first-frame">${art(first, altA)}<figcaption>${wrap(labelA)}</figcaption></figure>${middleFrame}<figure class="last-frame">${art(last, altB)}<figcaption>${wrap(labelB)}</figcaption></figure></div>`;
  const range = `<div class="compare-control"><div class="range-labels" aria-hidden="true"><span>${wrap(labelA)}</span><span>${wrap(labelB)}</span></div><input type="range" min="0" max="100" step="1" value="0" id="${id}-range" data-comparison="${id}" aria-label="${esc(control)}" aria-valuetext="${esc(labelA)}" data-first="${esc(labelA)}" data-middle="${esc(middle)}" data-last="${esc(labelB)}"></div>`;
  const study = id === 'change' ? `<div class="study-pair"><figure>${art('story-bank', ui.bankAlt)}<figcaption>${wrap(ui.landscapeView)}</figcaption></figure><figure>${art('story-bank', ui.studyAlt, 'ink-study')}<figcaption>${wrap(ui.studyView)}</figcaption></figure></div>` : '';
  return `${start(chapter, 'scrub-chapter ' + (id === 'change' ? 'crossing' : 'seasonal'))}<div class="scrub-runway"><div class="scrub-stage">${imagePair}<div class="scrub-copy">${copy(chapter)}</div>${range}</div></div><div class="note-band"><div class="read-width">${note(id, study)}</div></div></section>`;
}
function scene(chapter) {
  switch (chapter.id) {
    case 'opening':
      return `${start(chapter, 'cover')}<figure class="cover-art">${art('story-dawn', ui.landscapeAlt, '', true)}</figure><div class="cover-title">${copy(chapter, 1)}</div><a class="scroll-cue" href="#location"><span class="circle-icon">${icon('down-mark')}</span>${wrap(ui.scroll)}</a></section>`;
    case 'location':
      return `${start(chapter,'trailhead')}<div class="trailhead-layout read-width"><div>${copy(chapter)}${note(chapter.id)}</div><figure class="locator-figure"><img src="assets/locator.svg" width="462" height="428" alt="${esc(ui.locatorAlt)}" loading="lazy" decoding="async"><figcaption>${wrap(ui.mapCaption)}</figcaption></figure></div></section>`;
    case 'seasons':
      return comparison(chapter, seasonal);
    case 'plants':
      return `${start(chapter,'track-chapter')}<div class="read-width">${copy(chapter)}</div>${trailPlate}<div class="read-width">${note(chapter.id, plate('plant'))}</div></section>`;
    case 'ecology':
      return `${start(chapter,'bird-chapter')}<div class="bird-layout read-width"><figure class="bird-art">${art('story-willow-bird', ui.birdAlt)}</figure><div>${copy(chapter)}${note(chapter.id, plate('web'))}</div></div></section>`;
    case 'animals':
      return `${start(chapter,'bank-chapter')}<div class="bank-copy read-width">${copy(chapter)}${note(chapter.id, plate('animal'))}</div><figure class="bank-spread">${art('story-bank', ui.bankAlt)}</figure></section>`;
    case 'ground':
      return `${start(chapter,'ground-chapter')}${plate('soil')}<div class="read-width">${copy(chapter)}</div></section>`;
    case 'community':
      return `${start(chapter,'river-community')}<div class="read-width community-layout">${copy(chapter)}${note(chapter.id, plate('community'))}</div></section>`;
    case 'change':
      return comparison(chapter, crossing);
    case 'closing':
      return `${start(chapter,'closing')}<figure class="reunion-art">${art('story-reunion', ui.closingAlt)}</figure><div class="closing-text">${icon('hoof-mark', 'end-mark')}${copy(chapter)}</div></section>`;
  }
}
const links = chapters.map(ch => `<li><a href="#${ch.id}" data-index-link="${ch.id}"${ch.id === 'opening' ? ' aria-current="location"' : ''}><span class="index-mark" aria-hidden="true"></span>${wrap(ch.heading)}</a></li>`).join('');
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#f3e3c3"><title>${esc(ui.title)}</title>
<link rel="icon" href="assets/hoof.svg" type="image/svg+xml"><link rel="preload" href="assets/story-dawn.webp" as="image" fetchpriority="high"><link rel="preload" href="assets/fonts/instrument-serif.woff2" as="font" type="font/woff2" crossorigin>
<noscript><style>.mast .index-trigger{display:none}</style></noscript><link rel="stylesheet" href="style.css"><link rel="stylesheet" href="plates.css"><link rel="stylesheet" href="trail.css"><script defer src="journey.js"></script></head>
<body><svg class="symbols" aria-hidden="true" focusable="false"><defs>${symbols}<filter id="study-lines" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" bias=".88" divisor="1" preserveAlpha="true"/></filter></defs></svg>
<a class="skip" href="#opening-heading">${wrap(ui.skip)}</a>
<header class="mast"><div class="mast-inner"><a class="brand" href="#opening" aria-label="${esc(ui.home)}">${icon('hoof-mark','brand-icon')}<span>${wrap(ui.brand)}</span></a><button class="index-trigger" popovertarget="chapter-index" aria-controls="chapter-index">${icon('menu-mark')}<span>${wrap(ui.index)}</span></button><noscript><a class="index-trigger index-fallback" href="#static-index">${icon('menu-mark')}<span>${wrap(ui.index)}</span></a></noscript></div></header>
<nav class="index-panel" id="chapter-index" popover="auto" aria-label="${esc(ui.indexNav)}"><div class="index-title"><span>${wrap(ui.indexHeading)}</span><button popovertarget="chapter-index" popovertargetaction="hide" aria-label="${esc(ui.closeIndex)}">${icon('close-mark')}</button></div><ol>${links}</ol></nav>
<noscript><nav class="index-panel static-index" id="static-index" tabindex="-1" aria-label="${esc(ui.indexNav)}"><div class="index-title"><span>${wrap(ui.indexHeading)}</span><a href="#opening" aria-label="${esc(ui.closeIndex)}">${icon('close-mark')}</a></div><ol>${chapters.map(ch => `<li><a href="#${ch.id}">${wrap(ch.heading)}</a></li>`).join('')}</ol></nav></noscript>
<main>${chapters.map(scene).join('\n')}</main></body></html>`;
await writeFile(fileURLToPath(new URL('../dist/index.html', import.meta.url)), html);
