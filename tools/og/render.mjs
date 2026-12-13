// Renders tools/og/film.html frame by frame and encodes the share preview.
//   node tools/og/render.mjs [framesDir]
// Needs playwright (Chromium) and ffmpeg on the machine; neither is a project dependency.
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '../..');
const frames = path.resolve(process.argv[2] || path.join(os.tmpdir(), 'camino-og-frames'));
const outDir = path.join(root, 'public/og');
const FPS = 30;

(async () => {
  fs.rmSync(frames, { recursive: true, force: true });
  fs.mkdirSync(frames, { recursive: true });
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error('page error:', e.message));
  await page.goto('file://' + path.join(__dirname, 'film.html'));
  await page.evaluate(() => document.fonts.ready);
  const { dur, still } = await page.evaluate(() => ({ dur: window.DURATION, still: window.STILL_AT }));
  const n = Math.round(dur * FPS);
  for (let i = 0; i < n; i++) {
    await page.evaluate((t) => window.seek(t), i / FPS);
    await page.screenshot({ path: path.join(frames, String(i).padStart(4, '0') + '.png') });
  }
  await page.evaluate((t) => window.seek(t), still);
  await page.screenshot({ path: path.join(outDir, 'camino.jpg'), type: 'jpeg', quality: 88 });
  await browser.close();
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(frames, '%04d.png'),
    '-an', '-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-crf', '23',
    '-movflags', '+faststart', path.join(outDir, 'camino.mp4')], { stdio: 'inherit' });
  console.log(`${n} frames -> public/og/camino.mp4, still at ${still}s -> public/og/camino.jpg`);
})();
