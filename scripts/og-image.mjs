// Generates public/og.png (1200x630 social preview) in the "As-built" drawing-sheet style.
// Usage: npm run og   (needs Docker for headless Chrome; playwright-core is only the client)
// Colours are the light (vellum) tokens from src/styles/global.css; fonts are the self-hosted
// Fontsource files. Text comes from src/config/site.ts. Commit the resulting PNG.
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { site } from '../src/config/site.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = `${root}public/og.png`;
const IMAGE = 'zenika/alpine-chrome:latest';
const CONTAINER = 'og-chrome';
const CDP_PORT = 9224;
const SERVER_PORT = 4413;
const MAX_BYTES = 150 * 1024;

const fonts = {
  '/b612-700.woff2': '@fontsource/b612/files/b612-latin-700-normal.woff2',
  '/b612-400.woff2': '@fontsource/b612/files/b612-latin-400-normal.woff2',
  '/atkinson.woff2':
    '@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2',
};

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:B612;font-weight:700;src:url(/b612-700.woff2)}
@font-face{font-family:B612;font-weight:400;src:url(/b612-400.woff2)}
@font-face{font-family:Atkinson;font-weight:200 800;src:url(/atkinson.woff2)}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#c9c2b4;position:relative;overflow:hidden}
.sheet{position:absolute;inset:40px;background:#eeebe3;border:2px solid #6f7c75}
.zone{position:absolute;font:400 16px B612;color:#767c80}
.main{position:absolute;left:80px;top:150px;right:80px}
h1{font:700 100px/1.05 B612;color:#1f2328}
.rule{width:96px;height:4px;background:#1a4b8c;margin:32px 0}
p{font:400 40px/1.3 Atkinson;color:#454b50;max-width:900px}
.tb{position:absolute;right:-2px;bottom:-2px;border:2px solid #6f7c75;padding:16px 32px;
  font:700 32px B612;color:#1f2328;background:#eeebe3}
</style></head><body><div class="sheet">
<span class="zone" style="left:80px;top:16px">A</span><span class="zone" style="left:560px;top:16px">B</span>
<span class="zone" style="left:1040px;top:16px">C</span>
<div class="main"><h1>${site.name}</h1><div class="rule"></div><p>${site.role.replace('&', '&amp;')}</p></div>
<div class="tb">${site.domain}</div></div></body></html>`;

const server = createServer((req, res) => {
  const font = fonts[req.url];
  if (font) {
    res.setHeader('content-type', 'font/woff2');
    return res.end(readFileSync(`${root}node_modules/${font}`));
  }
  res.setHeader('content-type', 'text/html');
  res.end(html);
});
await new Promise((ok) => server.listen(SERVER_PORT, '127.0.0.1', ok));

const stop = () => {
  try {
    execFileSync('docker', ['rm', '-f', CONTAINER], { stdio: 'ignore' });
  } catch {}
};
stop();
spawn(
  'docker',
  [
    'run',
    '-d',
    '--rm',
    '--network',
    'host',
    '--shm-size=1g',
    '--name',
    CONTAINER,
    IMAGE,
    '--no-sandbox',
    '--disable-gpu',
    `--remote-debugging-port=${CDP_PORT}`,
    'about:blank',
  ],
  { stdio: 'ignore' },
);

try {
  for (let i = 0; ; i++) {
    try {
      if ((await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`)).ok) break;
    } catch {}
    if (i > 60) throw new Error('headless Chrome did not start (is Docker running?)');
    await new Promise((r) => setTimeout(r, 500));
  }
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${CDP_PORT}`);
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.goto(`http://127.0.0.1:${SERVER_PORT}/`);
  await page.evaluate(() => document.fonts.ready);
  writeFileSync(out, await page.screenshot({ type: 'png' }));
  await browser.close();
} finally {
  stop();
  server.close();
}

const png = readFileSync(out);
const [w, h] = [png.readUInt32BE(16), png.readUInt32BE(20)];
if (w !== 1200 || h !== 630) throw new Error(`og.png is ${w}x${h}, expected 1200x630`);
if (statSync(out).size > MAX_BYTES)
  throw new Error(`og.png is ${statSync(out).size} bytes, max ${MAX_BYTES}`);
console.log(`wrote public/og.png (${w}x${h}, ${statSync(out).size} bytes)`);
