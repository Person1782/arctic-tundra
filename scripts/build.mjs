import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chapters, research, film, interfaceText as ui } from '../src/content.mjs';
import { renderResearch } from '../src/research-view.mjs';
import { plates } from '../dist/plates.js';

const bibliography = JSON.parse(await readFile(new URL('../src/works-cited.json', import.meta.url), 'utf8'));
const esc = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const wrap = value => esc(value).replaceAll('_', '_<wbr>');
const icon = (id, cls = '') => `<svg class="icon ${cls}" aria-hidden="true" focusable="false"><use href="#${id}"/></svg>`;

const symbols = `<symbol id="hoof-mark" viewBox="0 0 40 40"><g fill="currentColor"><path d="M18.8 6.4c-3.7 1-10.7 11.2-10.3 17.4.2 4.1 2.7 6.2 5.6 5.4 3.3-.9 4.7-5.6 5.1-10.2.5-5.7 1.7-11.4-.4-12.6Z"/><path d="M24 5.4c-1.7 1.4.6 8.6.3 15.2-.2 5 1.2 7.8 4.3 7.7 3.6-.1 5.7-4.6 4.2-9.8C31.3 13 26.3 6.5 24 5.4Z"/><path d="M9.1 30.7c-1.8.1-4 2.6-3.6 4.5.4 1.6 2.6.9 4-.9 1-1.4 1.3-3.5-.4-3.6Zm20.3-1.1c1.5-.3 4.6 1.9 4.8 3.8.1 1.3-2.3 1.5-3.8.2-1.5-1.2-2.3-3.1-1-4Z"/></g></symbol>
<symbol id="menu-mark" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M3 5h18M3 12h18M3 19h12"/></g></symbol>
<symbol id="close-mark" viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19" fill="none" stroke="currentColor" stroke-width="1.4"/></symbol>
<symbol id="note-mark" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"><path d="M5 3.5h13a1 1 0 0 1 1 1v16H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 1-2zM4.5 17.5H19M8 4v13"/><path d="M11 8h5m-5 3h4"/></g></symbol>
<symbol id="down-mark" viewBox="0 0 24 24"><path d="M12 3v16m-6-6 6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></symbol>`;

const transportIcons = '<symbol id="play-mark" viewBox="0 0 24 24"><path d="m7 4 13 8-13 8z" fill="currentColor"/></symbol><symbol id="pause-mark" viewBox="0 0 24 24"><path d="M6 4h4v16H6zm8 0h4v16h-4z" fill="currentColor"/></symbol><symbol id="replay-mark" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 11a8 8 0 1 1 3.3 7.6M3.5 5.6v6h6"/></g></symbol>';
const plate = type => `<div class="field-plate" data-plate="${type}">${plates[type]}</div>`;
const figure = (file, width, height, alt, label = '') => `<figure><img src="assets/${file}" width="${width}" height="${height}" alt="${esc(alt)}" loading="lazy" decoding="async">${label ? `<figcaption>${wrap(label)}</figcaption>` : ''}</figure>`;
const noteArt = {
  location: figure('locator.svg',462,428,ui.locatorAlt,ui.mapCaption),
  seasons: `<div class="note-pair">${figure('story-snow.webp',1774,887,ui.thawStartAlt,ui.thawStart)}${figure('story-dawn.webp',1774,887,ui.thawEndAlt,ui.thawEnd)}</div>`,
  plants: plate('plant'),
  ecology: plate('web'),
  animals: plate('animal'),
  ground: plate('soil'),
  community: plate('community'),
  change: `<div class="note-pair">${figure('story-bank.webp',1774,887,ui.bankAlt,ui.landscapeView)}<div class="study">${figure('story-bank.webp',1774,887,ui.studyAlt,ui.studyView)}</div></div>`
};
const noteRows = chapters.filter(ch=>noteArt[ch.id]).map(ch=>{
  const paragraphs = ch.question.blocks.filter(block => block.type === 'p');
  const paragraph = ch.id === 'ground' ? paragraphs.at(-1) : paragraphs[0];
  return `<details class="field-note" data-note="${ch.id}"><summary>${icon('note-mark')}<span>${esc(ch.heading)}</span><i aria-hidden="true"></i></summary><div class="note-content"><p>${esc(paragraph?.text ?? ch.question.prompt)}</p>${noteArt[ch.id]}<a class="note-source" href="${ch.research}">${esc(ch.sectionTitle)}</a></div></details>`;
}).join('');
const cueRows = chapters.map((ch,i)=>`<li><a href="${film.wide}#t=${film.starts[i]}" data-cue="${ch.id}" data-research="${ch.research}" data-start="${film.starts[i]}" data-label="${esc(ch.label)}" data-heading="${esc(ch.heading)}" data-body="${esc(ch.body)}"${i===0?' aria-current="location"':''}><i aria-hidden="true"></i>${wrap(ch.heading)}</a></li>`).join('');
const opening = chapters[0];
const close = (target,label) => `<button class="close-panel" popovertarget="${target}" popovertargetaction="hide" aria-label="${esc(label)}">${icon('close-mark')}</button>`;
const ticks = film.starts.slice(1).map(t=>`<i style="left:${t/film.duration*100}%" aria-hidden="true"></i>`).join('');
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#f3ead6"><title>${esc(ui.title)}</title>
<link rel="icon" href="assets/hoof.svg" type="image/svg+xml"><link rel="preload" href="assets/fonts/instrument-serif.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="plates.css"><link rel="stylesheet" href="research.css"><script defer src="journey.js"></script></head>
<body><svg class="symbols" aria-hidden="true" focusable="false"><defs>${symbols}${transportIcons}<filter id="study-lines" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" bias=".88" divisor="1" preserveAlpha="true"/></filter></defs></svg>
<a class="skip" href="#film">${wrap(ui.skip)}</a>
<main><section id="opening" class="film-run" data-duration="${film.duration}"><article class="cinema" aria-label="${esc(film.title)}">
<header class="mast"><a href="#opening" class="brand" aria-label="${esc(ui.home)}">${icon('hoof-mark')}<span>${wrap(ui.brand)}</span></a><div class="mast-tools"><a class="research-entry" href="#research">Research</a><button class="index-trigger" popovertarget="chapter-index" aria-controls="chapter-index">${icon('menu-mark')}<span>${wrap(ui.index)}</span></button></div></header>
<div class="picture-window"><video id="film" width="1280" height="720" controls playsinline muted preload="metadata" poster="assets/tundra-wide-poster.webp" tabindex="0" aria-label="${esc(film.description)}"><source media="(max-aspect-ratio: 4/5)" src="${film.portrait}" type="video/mp4"><source src="${film.wide}" type="video/mp4"><track kind="chapters" src="assets/tundra-chapters.vtt" srclang="en" label="${esc(film.chapters)}"><a href="${film.wide}">${wrap(film.fullFile)}</a></video>
<div class="cue-card" data-opening="true"><div class="cue-label"><i aria-hidden="true"></i><a class="cue-research" href="${opening.research}"><span>${wrap(opening.label)}</span></a></div><h1 class="cue-heading">${wrap(opening.heading)}</h1><p class="cue-body">${wrap(opening.body)}</p></div>
<div class="media-error" hidden><span>${wrap(film.unavailable)}</span><button type="button">${wrap(film.retry)}</button></div></div>
<footer class="transport"><div class="playback" hidden><button class="play-toggle" type="button" data-play="${esc(film.play)}" data-pause="${esc(film.pause)}" data-replay="${esc(film.replay)}" aria-label="${esc(film.play)}"><svg class="icon" aria-hidden="true"><use href="#play-mark"/></svg></button><div class="seek-bar"><div class="markers" aria-hidden="true">${ticks}</div><input id="film-position" type="range" min="0" max="${film.duration}" step="0.05" value="0" aria-label="${esc(film.timeline)}" aria-valuetext="${esc(opening.label)}"></div></div>
<button class="notes-trigger" aria-label="${esc(film.notes)}" popovertarget="film-notes" aria-controls="film-notes">${icon('note-mark')}</button></footer></article></section>
<nav class="panel chapter-panel" id="chapter-index" popover="auto" aria-label="${esc(ui.indexNav)}"><div class="panel-heading"><span>${wrap(ui.indexHeading)}</span>${close('chapter-index',ui.closeIndex)}</div><ol>${cueRows}</ol><div class="index-research"><a href="#research">Research</a><a href="#works-cited">Works Cited</a></div></nav>
<aside class="panel notes-panel" id="film-notes" popover="auto" aria-label="${esc(film.noteHeading)}"><div class="panel-heading"><span>${wrap(film.noteHeading)}</span>${close('film-notes',film.closeNotes)}</div>${noteRows}</aside>
${renderResearch(research, bibliography, esc)}</main>
</body></html>`;
const timecode = seconds => '00:00:' + seconds.toFixed(3).padStart(6,'0');
const chapterTrack = 'WEBVTT\n\n'+chapters.map((chapter,index)=>`${timecode(film.starts[index])} --> ${timecode(film.starts[index+1] ?? film.duration)}\n${chapter.heading}\n`).join('\n');
await writeFile(fileURLToPath(new URL('../dist/index.html',import.meta.url)),html);
await writeFile(fileURLToPath(new URL('../dist/assets/tundra-chapters.vtt',import.meta.url)),chapterTrack);
