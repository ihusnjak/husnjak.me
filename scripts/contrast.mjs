// WCAG 2.x contrast check for the design tokens in src/styles/global.css.
// Usage: node scripts/contrast.mjs
// Exits 1 if any text pair is below 4.5:1 or any non-text pair is below 3:1.
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');

// Reads `--name: #hex;` declarations from the first `selector { ... }` block in the CSS.
function tokens(selector) {
  const block = css.match(new RegExp(`(?:^|\\n)${selector.replace('.', '\\.')}\\s*\\{([^}]*)\\}`));
  if (!block) throw new Error(`No ${selector} block found in global.css`);
  return Object.fromEntries(
    [...block[1].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map((m) => [m[1], m[2]]),
  );
}

const themes = { light: tokens(':root'), dark: tokens('.dark') };

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// [foreground, background, minimum ratio, what it is used for]
const pairs = [
  ['graphite', 'sheet', 4.5, 'body text'],
  ['blueline', 'sheet', 4.5, 'links, active nav'],
  ['muted', 'sheet', 4.5, 'secondary text, title block labels'],
  ['redline', 'sheet', 4.5, 'TODO text'],
  ['sheet', 'graphite', 4.5, 'pressed theme button text'],
  ['sheet', 'blueline', 4.5, 'text selection'],
  ['muted', 'desk', 4.5, 'footer text on the desk'],
  ['blueline', 'desk', 4.5, 'footer link on the desk'],
  ['grid', 'sheet', 3, 'non-text: dashed underline, bullets'],
  ['frame', 'sheet', 3, 'non-text: sheet frame, title block lines, toggle outline'],
  ['blueline', 'sheet', 3, 'non-text: focus ring, section rules'],
  ['sheet', 'desk', 1.25, 'the sheet must read as paper on the desk'],
  ['frame', 'desk', 1.5, 'the frame must stay visible against the desk'],
];

let failed = false;
for (const [name, t] of Object.entries(themes)) {
  console.log(`\n${name}`);
  for (const [fg, bg, min, use] of pairs) {
    const r = ratio(t[fg], t[bg]);
    const ok = r >= min;
    failed ||= !ok;
    const label = `${fg} on ${bg}`.padEnd(20);
    console.log(
      `  ${ok ? 'pass' : 'FAIL'} ${r.toFixed(2).padStart(5)}:1 (min ${min})  ${label} ${use}`,
    );
  }
}
process.exit(failed ? 1 : 0);
