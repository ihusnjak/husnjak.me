// Rendered-page WCAG contrast check: every visible text node on every built page, in both themes
// and at a desktop and a phone width, against the colour that is really behind it.
// This catches what the token check cannot, such as library styles (the typography plugin) that
// override our tokens and leave text unreadable in one theme.
//
// Usage: node scripts/contrast-pages.mjs   (builds dist/ if missing; needs Docker for headless Chrome)
// Exits 1 if any text is below 4.5:1 (3:1 for large text).
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const IMAGE = 'zenika/alpine-chrome:latest';
const CONTAINER = 'contrast-chrome';
const CDP_PORT = 9222;
const SERVER_PORT = 4411;
const themes = ['light', 'dark'];
const viewports = [
  { name: 'desktop', width: 1280, height: 900 },
  { name: 'phone', width: 375, height: 800 },
];

if (!existsSync(join(dist, 'index.html'))) {
  console.log('dist/ not found, running npm run build first');
  execFileSync('npm', ['run', 'build'], { cwd: root, stdio: 'inherit' });
}

// Every built page: dist/**/index.html (the 404 page too).
function pagesIn(dir, base = '') {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return pagesIn(full, `${base}/${name}`);
    if (name === 'index.html') return [base || '/'];
    if (name === '404.html') return ['/404.html'];
    return [];
  });
}
const pages = pagesIn(dist).map((p) => (p === '/' || p.endsWith('.html') ? p : `${p}/`));

// Static server for dist/.
const types = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.pdf': 'application/pdf',
};
const server = createServer((req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(
    /^(\.\.[/\\])+/,
    '',
  );
  let file = join(dist, path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) file = join(dist, '404.html');
  res.setHeader('content-type', types[extname(file)] ?? 'application/octet-stream');
  res.end(readFileSync(file));
});
await new Promise((ok) => server.listen(SERVER_PORT, '127.0.0.1', ok));

// Headless Chrome in Docker on the host network, controlled over the DevTools protocol.
function stopChrome() {
  try {
    execFileSync('docker', ['rm', '-f', CONTAINER], { stdio: 'ignore' });
  } catch {}
}
stopChrome();
spawn(
  'docker',
  [
    'run',
    '-d',
    '--rm',
    '--network',
    'host',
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

async function waitForChrome() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`);
      if (r.ok) return (await r.json()).webSocketDebuggerUrl;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('headless Chrome did not start (is Docker running?)');
}

// The code that runs inside the page: returns the failing text nodes.
function inPage() {
  // Any CSS colour (rgb, oklch, color-mix, ...) to [r, g, b, alpha], by letting a canvas resolve it.
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const parse = (s) => {
    ctx.fillStyle = '#010203';
    ctx.fillStyle = s;
    const first = ctx.fillStyle;
    ctx.fillStyle = '#040506';
    ctx.fillStyle = s;
    if (first !== ctx.fillStyle) return null; // not a colour the canvas understands
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillRect(0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2], d[3] / 255];
  };
  const over = (fg, bg) => {
    const a = fg[3];
    return [
      fg[0] * a + bg[0] * (1 - a),
      fg[1] * a + bg[1] * (1 - a),
      fg[2] * a + bg[2] * (1 - a),
      1,
    ];
  };
  const lum = ([r, g, b]) => {
    const [R, G, B] = [r, g, b].map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * R + 0.7152 * G + 0.0722 * B;
  };
  const ratio = (a, b) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const hex = (c) =>
    '#' +
    c
      .slice(0, 3)
      .map((v) => Math.round(v).toString(16).padStart(2, '0'))
      .join('');

  // Colour behind an element: its ancestors' backgrounds, composited from the page down.
  const backdrop = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const c = parse(getComputedStyle(e).backgroundColor);
      if (c && c[3] > 0) layers.push(c);
      if (c && c[3] === 1) break;
    }
    return layers.reduceRight((acc, c) => over(c, acc), [255, 255, 255, 1]);
  };
  const opacityOf = (el) => {
    let o = 1;
    for (let e = el; e; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
    return o;
  };
  const hidden = (el) => {
    if (el.closest('[aria-hidden="true"], noscript, script, style, [hidden]')) return true;
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden') return true;
    }
    return false;
  };

  const failures = [];
  let checked = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.nodeValue.replace(/\s+/g, ' ').trim();
    const el = n.parentElement;
    if (!text || !el || hidden(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const rect = range.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) continue; // visually hidden (sr-only)
    const cs = getComputedStyle(el);
    const isSvg = el instanceof SVGElement;
    const fgRaw = parse(isSvg ? cs.fill : cs.color);
    if (!fgRaw) {
      failures.push({
        text: text.slice(0, 40),
        why: `unparsed colour ${isSvg ? cs.fill : cs.color}`,
      });
      continue;
    }
    let bg = backdrop(isSvg ? el.ownerSVGElement.parentElement : el);
    if (isSvg) {
      // Filled shapes in the same drawing that sit behind this text, in document order.
      const cx = rect.x + rect.width / 2;
      const cy = rect.y + rect.height / 2;
      for (const shape of el.ownerSVGElement.querySelectorAll('rect')) {
        if (!(shape.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
        const r = shape.getBoundingClientRect();
        if (cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) continue;
        const f = parse(getComputedStyle(shape).fill);
        if (f)
          bg = over([f[0], f[1], f[2], f[3] * Number(getComputedStyle(shape).fillOpacity)], bg);
      }
    }
    const fg = over([fgRaw[0], fgRaw[1], fgRaw[2], fgRaw[3] * opacityOf(el)], bg);
    const size =
      parseFloat(cs.fontSize) * (isSvg ? rect.height / (parseFloat(cs.fontSize) * 1.2) : 1);
    const bold = Number(cs.fontWeight) >= 700;
    const large = size >= 24 || (size >= 18.66 && bold);
    const min = large ? 3 : 4.5;
    checked++;
    const r = ratio(fg, bg);
    if (r < min) {
      failures.push({
        text: text.slice(0, 40),
        tag:
          el.tagName.toLowerCase() +
          (el.className && typeof el.className === 'string'
            ? '.' + el.className.split(' ')[0]
            : ''),
        ratio: Number(r.toFixed(2)),
        min,
        fg: hex(fg),
        bg: hex(bg),
      });
    }
  }
  return { checked, failures };
}

let failed = false;
let ws;
try {
  ws = new WebSocket(await waitForChrome());
  await new Promise((ok, no) => {
    ws.onopen = ok;
    ws.onerror = no;
  });
  let id = 0;
  const pending = new Map();
  const waiters = [];
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) {
      const { ok, no } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? no(new Error(JSON.stringify(msg.error))) : ok(msg.result);
    } else if (msg.method) {
      for (const w of waiters)
        if (w.method === msg.method && w.sessionId === msg.sessionId) w.ok(msg.params);
    }
  };
  const send = (method, params = {}, sessionId) =>
    new Promise((ok, no) => {
      const i = ++id;
      pending.set(i, { ok, no });
      ws.send(JSON.stringify({ id: i, method, params, sessionId }));
    });
  const once = (method, sessionId) => new Promise((ok) => waiters.push({ method, sessionId, ok }));

  let total = 0;
  for (const theme of themes) {
    for (const vp of viewports) {
      console.log(`\n${theme}, ${vp.name} (${vp.width}px)`);
      for (const page of pages) {
        const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
        const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
        await send('Page.enable', {}, sessionId);
        await send(
          'Emulation.setDeviceMetricsOverride',
          { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: false },
          sessionId,
        );
        await send(
          'Emulation.setEmulatedMedia',
          {
            features: [
              { name: 'prefers-color-scheme', value: theme },
              { name: 'prefers-reduced-motion', value: 'reduce' },
            ],
          },
          sessionId,
        );
        const loaded = once('Page.loadEventFired', sessionId);
        await send('Page.navigate', { url: `http://127.0.0.1:${SERVER_PORT}${page}` }, sessionId);
        await loaded;
        await send(
          'Runtime.evaluate',
          { expression: 'document.fonts.ready.then(() => true)', awaitPromise: true },
          sessionId,
        );
        const themed = await send(
          'Runtime.evaluate',
          {
            expression: `document.documentElement.classList.contains('dark')`,
            returnByValue: true,
          },
          sessionId,
        );
        const { result } = await send(
          'Runtime.evaluate',
          { expression: `(${inPage.toString()})()`, returnByValue: true },
          sessionId,
        );
        await send('Target.closeTarget', { targetId });
        const { checked, failures } = result.value;
        total += checked;
        const wrongTheme = themed.result.value !== (theme === 'dark');
        if (wrongTheme) failures.push({ text: '(page)', why: `theme did not switch to ${theme}` });
        failed ||= failures.length > 0;
        console.log(
          `  ${failures.length ? 'FAIL' : 'pass'} ${page.padEnd(22)} ${checked} text nodes`,
        );
        for (const f of failures) {
          console.log(
            f.why
              ? `       ${f.text}: ${f.why}`
              : `       ${f.ratio}:1 (min ${f.min}) ${f.fg} on ${f.bg}  <${f.tag}> "${f.text}"`,
          );
        }
      }
    }
  }
  console.log(
    `\n${total} text nodes checked across ${pages.length} pages, ${themes.length} themes, ${viewports.length} widths`,
  );
} catch (err) {
  console.error(err.message);
  failed = true;
} finally {
  ws?.close();
  stopChrome();
  server.close();
}
process.exit(failed ? 1 : 0);
