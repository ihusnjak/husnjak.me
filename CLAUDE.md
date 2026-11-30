# husnjak.me — personal portfolio

Static portfolio for an Infrastructure, DevOps & Security Engineer. Audience: recruiters and hiring managers. English only.

## Stack

- Astro 7 (static output, no adapter), TypeScript strict
- React islands only where client state is needed (ThemeToggle, MobileNav)
- Tailwind CSS v4 via @tailwindcss/vite (config in src/styles/global.css) + @tailwindcss/typography
- MDX, @astrojs/sitemap; fonts self-hosted via Fontsource (B612, Atkinson Hyperlegible Next)
- Node 24 via nvm (`nvm use`, see .nvmrc; Astro 7 needs >= 22.23.4), npm
- Deploy: Cloudflare Pages via GitHub Actions (not set up yet)

## Commands

- npm run dev / build / preview
- npm run check — astro check (types + content schemas), then the unit tests (`npm test`, Node's built-in runner on `src/**/*.test.ts`)
- npm run format — prettier --write .
- npm run contrast — token pairs, then every built page in both themes (headless Chrome in Docker; run `npm run build` first)
- npm run todos — list open TODO(hus) placeholders

Non-interactive shells (e.g. Claude Code) don't load ~/.bashrc, so prefix commands with
`. ~/.nvm/nvm.sh && nvm use >/dev/null &&` or they will run the system Node 22.

Tools that use Node's built-in `fetch` (e.g. `npx astro add`, `create-astro`) ignore the proxy env vars.
Set `NODE_USE_ENV_PROXY=1` so they go through the allow-listed proxy. `create-astro` still fails its
own connectivity check, so write scaffold files by hand.

## Structure

- src/pages/ routes · src/layouts/ · src/components/ (.astro) · src/components/react/ (islands)
- src/content.config.ts schemas: projects, posts (no routes yet), experience
- src/content/projects/*.md(x) · src/content/experience.yaml · src/config/site.ts · public/cv/

## Content rules

- Never invent facts about Ivan (bio, jobs, dates, metrics, skills, homelab details).
  Use `TODO(hus): <what's needed>` via <Todo>; at most one <RevisionCloud> per page.

## Design rules — "As-built" (engineering drawing sheet)

- Content reads as a normal CV first; drawing language stays subtle.
- Type: B612 (headings, nav, title block), Atkinson Hyperlegible Next (body). Sentence case; no ALL-CAPS or mono labels.
- Tokens in global.css: desk, sheet, graphite, blueline, muted, grid, frame, rule, redline (light = drafting film, dark = cyanotype). The sheet is paper on a desk; it fits its content and its frame must stay continuous.
- blueline is the single accent (current page, section rules and markers, primary action). Red is only for TODO placeholders and must never be the loudest element. Show the name once (header wordmark is `husnjak.me`).
- Desktop: thin low-contrast frame + decorative zone refs (aria-hidden). Mobile: no frame/grid, title block stacked at bottom.
- Title block shows real git short SHA + build date (`__BUILD_SHA__` / `__BUILD_DATE__`), never fake data.
- No gradients, shadows, glassmorphism, emoji bullets, centered hero + cards, stock imagery, numbering on non-sequences.
- WCAG AA contrast in both themes, visible focus, labelled controls, reduced motion respected.
- Default to .astro; React only for client state. No third-party scripts, trackers or font CDNs.

## Git workflow

- Never commit to main. Feature branches (feat/…, fix/…, docs/…, chore/…), one PR per reviewable step.
- Small, focused commits, imperative messages. Run `npm run check && npm run build` before committing.
- Ask before any git push or PR creation.
- Every PR updates docs/PLAN.md in the same branch: tick finished items, add a short Notes line for anything that differed, and add new TODOs that came up.
- Never commit secrets (.env*, tokens, keys, Cloudflare credentials); deploy secrets live in GitHub Actions secrets only.

## Environment

- Internet only via an allow-listed proxy. On 403/TCP_DENIED stop and report the domain; never bypass.
- No sudo. Node via nvm in user space; ask before needing system packages.
