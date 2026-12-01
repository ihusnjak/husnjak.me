// @ts-check
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// Real build metadata for the title block. Falls back to "dev" when git is unavailable
// (e.g. a source tarball), so the page never shows invented data.
function gitShortSha() {
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'dev';
  }
}

// The Content-Security-Policy in public/_headers forbids inline scripts and styles except by hash.
// Astro emits a few (island hydration, the astro-island style, our theme no-flash script) and their
// text changes with Astro upgrades, so the hashes are computed from the built pages and written
// into dist/_headers in place of the __SCRIPT_HASHES__ and __STYLE_HASHES__ placeholders.
function cspHashes() {
  return {
    name: 'csp-hashes',
    hooks: {
      /** @param {{ dir: URL }} ctx */
      'astro:build:done': ({ dir }) => {
        const root = fileURLToPath(dir);
        /** @type {Record<string, Set<string>>} */
        const found = { script: new Set(), style: new Set() };
        /** @param {string} d */
        const walk = (d) => {
          for (const entry of readdirSync(d, { withFileTypes: true })) {
            const path = `${d}/${entry.name}`;
            if (entry.isDirectory()) walk(path);
            else if (entry.name.endsWith('.html')) {
              const html = readFileSync(path, 'utf8');
              for (const tag of ['script', 'style']) {
                const inline = new RegExp(
                  `<${tag}(?![^>]*\\ssrc=)[^>]*>([\\s\\S]*?)</${tag}>`,
                  'g',
                );
                for (const m of html.matchAll(inline)) {
                  if (!m[1].trim()) continue;
                  found[tag].add(`'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
                }
              }
            }
          }
        };
        walk(root);
        const file = `${root}/_headers`;
        let text = readFileSync(file, 'utf8');
        for (const tag of ['script', 'style']) {
          const placeholder = `__${tag.toUpperCase()}_HASHES__`;
          if (!text.includes(placeholder)) throw new Error(`_headers has no ${placeholder}`);
          text = text.replaceAll(placeholder, [...found[tag]].sort().join(' '));
        }
        writeFileSync(file, text);
      },
    },
  };
}

// https://astro.build/config
export default defineConfig({
  site: 'https://husnjak.me',
  integrations: [react(), mdx(), sitemap(), cspHashes()],

  // Shiki would write style="" attributes on code blocks, which the CSP forbids. Plain <pre><code>
  // is styled by the typography tokens instead.
  markdown: { syntaxHighlight: false },

  // No inline <style> blocks: the CSP allows stylesheets from 'self' only.
  build: { inlineStylesheets: 'never' },

  vite: {
    plugins: [tailwindcss()],
    define: {
      __BUILD_SHA__: JSON.stringify(gitShortSha()),
      __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
    },
  },
});
