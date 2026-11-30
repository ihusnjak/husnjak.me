// @ts-check
import { execSync } from 'node:child_process';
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

// https://astro.build/config
export default defineConfig({
  site: 'https://husnjak.me',
  integrations: [react(), mdx(), sitemap()],

  vite: {
    plugins: [tailwindcss()],
    define: {
      __BUILD_SHA__: JSON.stringify(gitShortSha()),
      __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
    },
  },
});
