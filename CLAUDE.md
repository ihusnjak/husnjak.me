# husnjak.me — personal portfolio

Static portfolio for an Infrastructure, DevOps & Security Engineer. Audience: recruiters and hiring managers. English only.

## Stack

- Astro 7 (static output, no adapter), TypeScript strict; one Cloudflare Pages Function, `functions/api/contact.ts`
- React islands only where client state is needed (ThemeToggle, MobileNav)
- Tailwind CSS v4 via @tailwindcss/vite (config in src/styles/global.css) + @tailwindcss/typography
- MDX, @astrojs/sitemap; fonts self-hosted via Fontsource (B612, Atkinson Hyperlegible Next)
- Node 24 via nvm (`nvm use`, see .nvmrc; Astro 7 needs >= 22.23.4), npm
- Deploy: Cloudflare Pages via GitHub Actions (not set up yet)

## Commands

- npm run dev / build / preview
- npm run check — astro check (types + content schemas), then the unit tests (`npm test`, Node's built-in runner on `src/**/*.test.ts`)
- npm run format — prettier --write .
- npm run visual — screenshots + layout assertions for every page at 375/768/1440/1920, both themes (headless Chrome in Docker, playwright-core as client; run `npm run build` first; also runs in CI)
- npm run og — regenerate public/og.png, the social preview image (headless Chrome in Docker; run after changing the name, role or tokens)
- npm run contrast — token pairs, then every built page in both themes (headless Chrome in Docker; run `npm run build` first)
- npm run todos — list open TODO(hus) placeholders

Non-interactive shells (e.g. Claude Code) don't load ~/.bashrc, so prefix commands with
`. ~/.nvm/nvm.sh && nvm use >/dev/null &&` or they will run the system Node 22.

Tools that use Node's built-in `fetch` (e.g. `npx astro add`, `create-astro`) ignore the proxy env vars.
Set `NODE_USE_ENV_PROXY=1` so they go through the allow-listed proxy. `create-astro` still fails its
own connectivity check, so write scaffold files by hand.

## Structure

- functions/api/contact.ts (Pages Function; logic and tests in src/lib/contact.ts) · src/pages/ routes · src/layouts/ · src/components/ (.astro) · src/components/react/ (islands)
- src/content.config.ts schemas: projects, posts (no routes yet), experience
- src/content/projects/*.md(x) · src/content/experience.yaml · src/config/site.ts · public/cv/

## Content rules

- Never invent facts about Ivan (bio, jobs, dates, metrics, skills, homelab details).
  Use `TODO(hus): <what's needed>` via <Todo>; at most one <RevisionCloud> per page.

## Design rules — "As-built" (engineering drawing sheet)

- Content reads as a normal CV first; drawing language stays subtle.
- Type: B612 (headings, nav, title block), Atkinson Hyperlegible Next (body). Sentence case; no ALL-CAPS or mono labels.
- Tokens in global.css: desk, sheet, graphite, blueline, muted, grid, frame, rule, redline (light = vellum, dark = cyanotype). The sheet is paper on a desk; it fits its content and its frame must stay continuous.
- blueline is the single accent (current page, section rules and markers, primary action). Red is only for TODO placeholders and must never be the loudest element. Show the name once (header wordmark is `husnjak.me`).
- Desktop: thin low-contrast frame + decorative zone refs (aria-hidden). Mobile: no frame/grid, title block stacked at bottom.
- Title block shows real git short SHA + build date (`__BUILD_SHA__` / `__BUILD_DATE__`), never fake data.
- No gradients, shadows, glassmorphism, emoji bullets, centered hero + cards, stock imagery, numbering on non-sequences.
- WCAG AA contrast in both themes, visible focus, labelled controls, reduced motion respected.
- Default to .astro; React only for client state. No third-party scripts, trackers or font CDNs. One exception: Cloudflare Turnstile on /contact/ only (the CSP in public/_headers allows `challenges.cloudflare.com` for that path alone).

## Layout and spacing

Reference: GOV.UK Design System spacing and Material 3 layout grid. Copy their discipline (one grid, one scale, no one-off values), not their look. All values are tokens in global.css; never hard-code a margin, padding, gap or width.

- One content grid. The sheet is `--sheet-max` (72rem) wide; side padding `--gutter` is 24px on phones, 48px from 768, 64px from 1440. Every block (header, hero text, photo, rules, Detail cards, footer) aligns to the same left and right edges. The hero photo's right edge is the content's right edge.
- Spacing only from the 8px scale: `--space-1..7` = 8/16/24/32/48/64/96 (Tailwind `s1..s7`, e.g. `mt-s6`). 64-96px between sections, 16-24px within a block. 1px hairlines are the only exception.
- Body text 60-75 characters per line (`--measure`, 68ch); blocks use the full content width, text does not.
- Breakpoints: 375 (phone, the base) / 768 / 1440 / 1920. One documented exception: the header switches to the full nav at 1024 (`lg`), because it does not fit beside the wordmark at 768.
- Detail cards span the content width, or a 2-column grid once there are 2+ projects.
- `npm run visual` screenshots every page at the 4 widths in both themes and fails on edge, scale and measure violations. Run it (after `npm run build`) before every layout PR.

## Git workflow

- Never commit to main. Feature branches (feat/…, fix/…, docs/…, chore/…), one PR per reviewable step.
- Small, focused commits, imperative messages. Run `npm run check && npm run build` before committing.
- Ask before any git push or PR creation.
- Before pushing to an existing branch, check with `gh pr view` whether its PR is still open. If it is merged or closed, branch from main and open a new PR instead.
- Every PR updates docs/PLAN.md in the same branch: tick finished items, add a short Notes line for anything that differed, and add new TODOs that came up.
- Never commit secrets (.env*, tokens, keys, Cloudflare credentials); deploy secrets live in GitHub Actions secrets only.

## Environment

- Internet only via an allow-listed proxy. On 403/TCP_DENIED stop and report the domain; never bypass.
- No sudo. Node via nvm in user space; ask before needing system packages.
