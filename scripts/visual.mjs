// Visual layout check: screenshots of every built page at 4 widths in both themes, plus assertions
// that the main blocks share the same left and right content edges, spacing stays on the 8px
// scale, and body text keeps a readable measure. Rules: "Layout and spacing" in CLAUDE.md.
//
// Usage: npm run visual   (builds dist/ if missing; needs Docker for headless Chrome)
// Screenshots go to screenshots/ (git-ignored). Exits 1 if any assertion fails.
// Playwright is used as a client only (playwright-core, no browser download): it connects over
// the DevTools protocol to the same headless Chrome container that contrast-pages.mjs uses.
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const shots = join(root, 'screenshots');
const IMAGE = 'zenika/alpine-chrome:latest';
const CONTAINER = 'visual-chrome';
const CDP_PORT = 9223;
const SERVER_PORT = 4412;
const widths = [375, 768, 1440, 1920];
const themes = ['light', 'dark'];
const SCALE = [0, 8, 16, 24, 32, 48, 64, 96]; // px; 1-2px hairlines are exempt
const TOL = 1; // sub-pixel tolerance for edge comparisons
const MAX_CH = 75;

if (!existsSync(join(dist, 'index.html'))) {
  console.log('dist/ not found, running npm run build first');
  execFileSync('npm', ['run', 'build'], { cwd: root, stdio: 'inherit' });
}
mkdirSync(shots, { recursive: true });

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
  '.png': 'image/png',
  '.pdf': 'application/pdf',
};
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(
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
async function waitForChrome() {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`)).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('headless Chrome did not start (is Docker running?)');
}

// Runs inside the page: social tags on every page, Person JSON-LD on the home page only.
function headProblems(isHome) {
  const problems = [];
  const meta = (sel) => document.head.querySelector(sel)?.getAttribute('content');
  const image = 'https://husnjak.me/og.png';
  if (meta('meta[property="og:image"]') !== image)
    problems.push('og:image missing or not absolute');
  if (meta('meta[property="og:image:width"]') !== '1200') problems.push('og:image:width != 1200');
  if (meta('meta[property="og:image:height"]') !== '630') problems.push('og:image:height != 630');
  if (!meta('meta[property="og:image:alt"]')) problems.push('og:image:alt missing');
  if (meta('meta[name="twitter:card"]') !== 'summary_large_image')
    problems.push('twitter:card is not summary_large_image');
  if (meta('meta[name="twitter:image"]') !== image) problems.push('twitter:image missing');
  const ld = [...document.querySelectorAll('script[type="application/ld+json"]')];
  if (ld.length !== (isHome ? 1 : 0))
    problems.push(`${ld.length} JSON-LD block(s), expected ${isHome ? 1 : 0}`);
  for (const el of ld) {
    try {
      const data = JSON.parse(el.textContent);
      if (data['@type'] !== 'Person') problems.push('JSON-LD is not a Person');
      if (/@[a-z0-9-]+\.|mailto|"email"|"telephone"/i.test(el.textContent))
        problems.push('JSON-LD contains an email or phone field');
    } catch {
      problems.push('JSON-LD does not parse');
    }
  }
  return problems;
}

// Runs inside the page. Returns a list of problems (strings).
function inPage({ width, scale, tol, maxCh }) {
  const problems = [];
  const r = (el) => el.getBoundingClientRect();
  const main = document.querySelector('main');
  const mr = r(main);
  const ms = getComputedStyle(main);
  const left = mr.left + parseFloat(ms.paddingLeft);
  const right = mr.right - parseFloat(ms.paddingRight);
  const name = (el) =>
    el.tagName.toLowerCase() +
    (el.className && typeof el.className === 'string'
      ? '.' + el.className.trim().split(/\s+/)[0]
      : '');
  const near = (a, b) => Math.abs(a - b) <= tol;

  if (document.documentElement.scrollWidth > window.innerWidth + tol) {
    problems.push(
      `horizontal overflow: scrollWidth ${document.documentElement.scrollWidth} > ${window.innerWidth}`,
    );
  }

  // 1. Every top-level block in the page content starts on the left edge.
  const wrapper = main.firstElementChild;
  const blocks = wrapper ? [...wrapper.children] : [];
  for (const el of blocks) {
    const b = r(el);
    if (!near(b.left, left))
      problems.push(`${name(el)} left ${b.left.toFixed(1)} != content left ${left.toFixed(1)}`);
    if (b.right > right + tol)
      problems.push(
        `${name(el)} right ${b.right.toFixed(1)} past content right ${right.toFixed(1)}`,
      );
  }
  // 2. Full-width blocks (section rules, cards) end exactly on the right edge.
  for (const el of main.querySelectorAll('.section, .detail, .detail-body, .titleblock')) {
    if (el.classList.contains('titleblock')) continue;
    const b = r(el);
    if (el.closest('.prose')) continue;
    if (!near(b.right, right) && el.classList.contains('section'))
      problems.push(`${name(el)} right ${b.right.toFixed(1)} != content right ${right.toFixed(1)}`);
    if (!near(b.right, right) && el.classList.contains('detail') && !el.closest('ul'))
      problems.push(`${name(el)} right ${b.right.toFixed(1)} != content right ${right.toFixed(1)}`);
  }
  // 3. The portrait's right edge is the content's right edge (two-column desktop layout).
  const portrait = main.querySelector('.portrait');
  if (portrait && width >= 768) {
    const pr = r(portrait).right;
    if (!near(pr, right))
      problems.push(`portrait right ${pr.toFixed(1)} != content right ${right.toFixed(1)}`);
  }
  // 4. Header and footer use the same edges.
  const header = document.querySelector('header');
  const brand = header.querySelector('a');
  if (!near(r(brand).left, left))
    problems.push(`header wordmark left ${r(brand).left.toFixed(1)} != ${left.toFixed(1)}`);
  const headerRight = [...header.querySelectorAll('button, .theme-group')]
    .filter((e) => r(e).width > 0)
    .map((e) => r(e).right);
  if (headerRight.length && !near(Math.max(...headerRight), right))
    problems.push(
      `header right control ${Math.max(...headerRight).toFixed(1)} != ${right.toFixed(1)}`,
    );
  const footer = document.querySelector('footer');
  const fl = r(footer.firstElementChild).left;
  const fr = r(footer.lastElementChild).right;
  if (!near(fl, left)) problems.push(`footer left ${fl.toFixed(1)} != ${left.toFixed(1)}`);
  if (width >= 768 && !near(fr, right))
    problems.push(`footer right ${fr.toFixed(1)} != ${right.toFixed(1)}`);
  // 5. Title block stays inside the sheet.
  const tb = document.querySelector('.titleblock');
  const sheet = main.parentElement;
  if (tb && r(tb).right > r(sheet).right + tol)
    problems.push('title block sticks out of the sheet');

  // 6. Measure: no text block is wider than ~75 characters.
  const probe = document.createElement('span');
  probe.style.cssText = 'position:absolute;visibility:hidden;width:1ch';
  for (const p of main.querySelectorAll('p, li, dd')) {
    if (p.querySelector('p, li')) continue;
    const text = p.textContent.trim();
    if (text.length < 80) continue;
    p.appendChild(probe);
    const ch = probe.getBoundingClientRect().width;
    p.removeChild(probe);
    const cs = getComputedStyle(p);
    const inner = r(p).width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const chars = inner / ch;
    if (chars > maxCh)
      problems.push(
        `${name(p)} is ${chars.toFixed(0)} characters wide (max ${maxCh}): "${text.slice(0, 30)}…"`,
      );
  }

  // 7. Spacing: margins, paddings and gaps outside prose content sit on the 8px scale.
  const ok = (v) => {
    const n = parseFloat(v);
    return Number.isNaN(n) || n <= 2 || scale.some((s) => Math.abs(n - s) < 0.5);
  };
  const props = ['marginTop', 'marginBottom', 'paddingTop', 'paddingBottom', 'rowGap', 'columnGap'];
  const seen = new Set();
  for (const el of document.querySelectorAll('header *, main *, footer *, header, main, footer')) {
    if (
      el.closest('.prose, svg, .portrait-frame, .revision-cloud, [aria-hidden="true"]') ||
      el.closest('svg')
    )
      continue;
    const cs = getComputedStyle(el);
    for (const p of props) {
      const v = cs[p];
      if (v === 'normal' || v === 'auto' || ok(v)) continue;
      const key = `${name(el)} ${p} ${v}`;
      if (!seen.has(key)) {
        seen.add(key);
        problems.push(`off-scale ${p}: ${v} on ${name(el)}`);
      }
    }
  }
  return problems;
}

let failures = 0;
let shotsTaken = 0;
try {
  await waitForChrome();
  const browser = await chromium.connectOverCDP(`http://127.0.0.1:${CDP_PORT}`);
  // One context for the run, but a fresh tab per screenshot: resizing a tab after a very tall capture made later captures fail.
  const context = browser.contexts()[0] ?? (await browser.newContext());
  for (const theme of themes) {
    for (const width of widths) {
      console.log(`\n${theme}, ${width}px`);
      for (const path of pages) {
        const page = await context.newPage();
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
        await page.goto(`http://127.0.0.1:${SERVER_PORT}${path}`, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        const dark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
        const problems = await page.evaluate(inPage, {
          width,
          scale: SCALE,
          tol: TOL,
          maxCh: MAX_CH,
        });
        if (theme === 'light' && width === 1440)
          problems.push(...(await page.evaluate(headProblems, path === '/')));
        if (dark !== (theme === 'dark')) problems.push(`theme did not switch to ${theme}`);
        const slug =
          path === '/' ? 'home' : path.replace(/^\/|\/$|\.html$/g, '').replace(/\//g, '-');
        // This Chrome can't capture beyond the viewport, so grow the viewport to the page height.
        const height = await page.evaluate(() => document.documentElement.scrollHeight);
        await page.setViewportSize({ width, height });
        const file = join(shots, `${slug}-${width}-${theme}.png`);
        try {
          await page.screenshot({ path: file });
        } catch {
          // Chrome sometimes drops a capture right after a resize: wait for a frame and retry.
          await page.bringToFront();
          await page.waitForTimeout(500);
          await page.screenshot({ path: file });
        }
        await page.close();
        shotsTaken++;
        if (problems.length) {
          failures += problems.length;
          console.log(`  FAIL ${path}`);
          for (const p of problems) console.log(`    - ${p}`);
        } else console.log(`  ok   ${path}`);
      }
    }
  }
  await browser.close();
} finally {
  stopChrome();
  server.close();
}
console.log(`\n${shotsTaken} screenshots in screenshots/, ${failures} problem(s)`);
process.exit(failures ? 1 : 0);
