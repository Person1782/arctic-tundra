/*
 * Optional authoring step. Site visitors only download one finished MP4.
 * Run with Node, Playwright/Chrome and FFmpeg. See README for prerequisites.
 */
import { createServer } from 'node:http';
import { readFile, mkdir, rename, rm } from 'node:fs/promises';
import { dirname, resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

const root = fileURLToPath(new URL('../', import.meta.url));
const sources = resolve(root, 'film');
const output = resolve(root, 'dist/assets');
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.FILM_PLAYWRIGHT || 'playwright');
const portrait = process.argv.includes('--portrait');
const variant = portrait ? 'portrait' : 'wide';
const width = portrait ? 720 : 1280;
const height = portrait ? 1120 : 720;
const fps = 30;

const mime = {'.js':'text/javascript', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg+xml'};
const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname === '/') {
    response.setHeader('Content-Type','text/html');
    response.end(`<!doctype html><meta charset="utf-8"><canvas width="${width}" height="${height}"></canvas>`);
    return;
  }
  const path = resolve(sources, '.' + decodeURIComponent(url.pathname));
  if (!path.startsWith(sources + sep)) { response.writeHead(404).end(); return; }
  try {
    const file = await readFile(path);
    response.writeHead(200, {'Content-Type':mime[extname(path)] || 'application/octet-stream'}).end(file);
  } catch { response.writeHead(404).end(); }
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
let browser;
let encoder;
const temp = resolve(output, `.tundra-${variant}-${process.pid}.mp4`);
const movie = resolve(output, `tundra-${variant}.mp4`);
try {
  await mkdir(dirname(temp), {recursive:true});
  browser = await chromium.launch({channel:'chrome',headless:true});
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:' + server.address().port);
  const duration = await page.evaluate(async portrait => {
    const {createFilm,DURATION} = await import('/director.js');
    const canvas = document.querySelector('canvas');
    const draw = await createFilm(canvas, {portrait});
    window.renderFrame = time => {
      draw(time);
      return canvas.toDataURL('image/jpeg', .95).split(',')[1];
    };
    return DURATION;
  }, portrait);
  encoder = spawn('ffmpeg', ['-v','error','-y','-framerate',String(fps),'-f','image2pipe','-c:v','mjpeg','-i','pipe:0',
    '-an','-c:v','libx264','-preset','medium','-crf','24','-pix_fmt','yuv420p','-g','24','-keyint_min','24',
    '-sc_threshold','0','-movflags','+faststart',temp], {stdio:['pipe','ignore','inherit']});
  const finished = once(encoder, 'close');
  const frames = Math.round(duration * fps);
  for (let frame = 0; frame < frames; frame++) {
    const jpeg = await page.evaluate(time => window.renderFrame(time), frame / fps);
    if (!encoder.stdin.write(Buffer.from(jpeg,'base64'))) await once(encoder.stdin,'drain');
    if (frame % (fps * 10) === 0) console.log(`${variant}: frame ${frame} of ${frames}`);
  }
  encoder.stdin.end();
  if ((await finished)[0] !== 0) throw new Error('FFmpeg failed to encode the film.');
  await rename(temp, movie);
  const poster = spawn('ffmpeg', ['-v','error','-y','-i',movie,'-frames:v','1','-c:v','libwebp','-quality','89',
    resolve(output,`tundra-${variant}-poster.webp`)], {stdio:'inherit'});
  if ((await once(poster,'close'))[0] !== 0) throw new Error('Poster export failed.');
  console.log(`Rendered ${movie} with ${frames} frames.`);
} finally {
  encoder?.kill();
  await browser?.close();
  server.close();
  await rm(temp,{force:true});
}
