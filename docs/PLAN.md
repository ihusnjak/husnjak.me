# husnjak.me — plan and status

Personal portfolio for Ivan Husnjak (infrastructure / DevOps engineer). Static Astro 7 site with React islands, Tailwind v4 and TypeScript, English only, deployed later to Cloudflare Pages via GitHub Actions.
Audience: recruiters and hiring managers for infra, DevOps and integration roles, including remote.

Tone: calm, technical and precise, like good engineering documentation. Not a startup landing page.

## Status

- [x] **PR1** — scaffold, tooling, Node via nvm (merged, #1)
- [ ] **PR2** — design system on the Home page (**in review**, `feat/design-system`)
- [ ] **PR3** — remaining pages with placeholders (`feat/pages`)
- [ ] **PR4** — homelab case study (`feat/homelab-case-study`)

## Ground rules (all PRs)

- **Never invent facts about Ivan.** Every bio line, job, date, metric, skill claim and homelab detail is a visible placeholder `TODO(hus): <what's needed>` until he supplies it. `npm run todos` lists the open ones.
- Each PR is on its own feature branch off up-to-date `main`. Small commits; each passes `npm run check` and `npm run build`.
- Stop after each PR for review. Ask before every `git push` and `gh pr create`. The next PR starts only after the previous one is merged.
- Never commit secrets (`.env*`, tokens, keys, Cloudflare credentials).

## Design direction: "As-built"

An engineering drawing sheet, the as-built documentation an infra engineer produces. **Content reads as a normal CV first.** The drawing language is a quiet frame around it, never something to decode.

**Type**

- B612 (400/700) for headings, nav and the title block. Atkinson Hyperlegible Next (variable) for body: 18px, line-height 1.6, measure at most 72ch.
- Scale about 1.25 (18 / 22.5 / 28 / 35 / 44). Sentence case. No ALL-CAPS or mono labels; mono only for real code.

**Palette** (checked by `npm run contrast`, which reads the tokens from `src/styles/global.css`)

| token      | light (drafting film) | dark (cyanotype) | use                                 |
| ---------- | --------------------- | ---------------- | ----------------------------------- |
| `sheet`    | `#EEF0EE`             | `#0E1B2C`        | background                          |
| `graphite` | `#23272A`             | `#DCE6F0`        | text                                |
| `blueline` | `#1F4E8C`             | `#8FB8E8`        | links, focus ring, active nav       |
| `muted`    | `#555C62`             | `#9DB0C6`        | secondary text (AA)                 |
| `grid`     | `#7A8187`             | `#5E7590`        | non-text only: rules, borders (3:1) |
| `frame`    | `#C5CAC8`             | `#243A55`        | decorative frame lines              |
| `redline`  | `#C8102E`             | `#FF7A7A`        | TODO markers and the revision cloud |

**Layout**

- Left-aligned single column. Desktop: thin low-contrast frame with decorative zone references (`aria-hidden`). Mobile (below `md`): no frame or zone marks; the title block stacks at the bottom.
- Top nav is plain text links; the current page has `aria-current` and is bold, blue and underlined. On mobile it becomes the `MobileNav` disclosure.
- Experience reads as a normal CV timeline; a small revision letter (A = oldest) in the margin is the only drawing nod.

**Signature: title block.** Page title, "Drawn by Ivan Husnjak", sheet n of 5, rev = real git short SHA, date = real build date, injected at build time (`__BUILD_SHA__`, `__BUILD_DATE__`).

**Placeholders.** `Todo` is the quiet default (dashed `redline` underline plus the literal text). `RevisionCloud` is a scalloped outline, **at most one per page**, on the most important open TODO. Both carry text, so meaning never depends on colour alone.

**Motion.** One moment: the title block wipes in on first load. Skipped under `prefers-reduced-motion`. Otherwise only state feedback.

**Avoided on purpose:** gradients, shadows, glassmorphism, card kits, cream backgrounds, ALL-CAPS eyebrows, numbering on non-sequences, an arrow on every link, stock imagery, emoji bullets, a centred hero with three cards.

## Stack

- Astro 7 (static, no adapter), TypeScript strict, `@/*` alias to `src/*`
- `@astrojs/react` for the two islands (ThemeToggle, MobileNav)
- Tailwind v4 via `@tailwindcss/vite` (CSS-first config in `src/styles/global.css`) and `@tailwindcss/typography` (mapped to the tokens as `.prose-sheet`)
- `@astrojs/mdx`, `@astrojs/sitemap` (`site: https://husnjak.me`)
- Fonts self-hosted via Fontsource. No third-party scripts, trackers or font CDNs.
- Node 24 via nvm (`.nvmrc`; Astro 7 needs 22.23.4 or newer), npm
- Prettier with the astro and tailwind plugins

## Structure (end state)

```
.nvmrc  CLAUDE.md  astro.config.mjs  tsconfig.json  package.json  .prettierrc
docs/PLAN.md
scripts/contrast.mjs
public/  favicon.svg  robots.txt  cv/   (Ivan adds the CV PDF)
src/
  env.d.ts                      # __BUILD_SHA__, __BUILD_DATE__
  content.config.ts             # projects, posts, experience        (PR3)
  content/projects/homelab.mdx                                       (PR4)
  content/posts/                # collection only, no routes in v1
  content/experience.yaml       # TODO(hus) entries until real data
  config/site.ts                # name, role, nav (position = sheet number)
  layouts/BaseLayout.astro
  components/  BaseHead Header Footer SheetFrame TitleBlock RevisionCloud Todo
               (PR3: ProjectCard TimelineItem)
  components/react/  ThemeToggle.tsx MobileNav.tsx
  pages/  index about experience projects/index projects/[slug] contact 404
  styles/global.css
```

## Content collections (PR3, `src/content.config.ts`, Zod from `astro/zod`)

- **projects**: `glob({ base: './src/content/projects', pattern: '**/[^_]*.{md,mdx}' })`. Fields: `title`, `summary`, `date`, `tags[]`, `stack[]`, `cover?` (`image()` plus required `coverAlt`), `repo?`, `featured`, `order?`, `draft`.
- **posts**: same glob pattern. Fields: `title`, `description`, `pubDate`, `updatedDate?`, `tags[]`, `draft`.
- **experience**: `file('./src/content/experience.yaml')`. Fields: `id`, `role`, `company`, `location?`, `remote?`, `start`, `end?`, `highlights[]`, `tech[]`.

## PR1 — scaffold, tooling, Node via nvm (merged, #1)

- [x] Node 24 via nvm (user space, no sudo); `.nvmrc`; `CLAUDE.md`
- [x] Minimal Astro 7 project; React, Tailwind, MDX and sitemap integrations; `site` set
- [x] Dev tooling: `astro check`, Prettier, typography plugin, `@/*` alias, `engines`, scripts `check` / `format` / `todos`

**Notes (differed from the plan)**

- `create-astro` aborts in this VM ("Unable to connect to the internet": its connectivity check ignores the proxy), so the minimal template was written by hand.
- `npx astro add` needs `NODE_USE_ENV_PROXY=1` so Node's built-in `fetch` uses the proxy. Documented in `CLAUDE.md` and set in `~/.claude/settings.json`.
- Non-interactive shells don't load `~/.bashrc`, so commands need `. ~/.nvm/nvm.sh && nvm use` first or they run the system Node 22.
- Prettier rewrote `__BUILD_SHA__` in `CLAUDE.md` as bold text; fixed with backticks.
- `npm audit` reports 2 moderate findings via `postcss-selector-parser` inside `@tailwindcss/typography` (build-time only, parses our own CSS). `npm audit fix --force` would downgrade the plugin, so it is left as is.

## PR2 — design system on the Home page (in review)

- [x] Fonts, tokens, `@custom-variant dark`, base styles, focus rings, typography mapping, reduced-motion rule
- [x] Build-time `__BUILD_SHA__` / `__BUILD_DATE__` injection
- [x] `BaseHead` (meta, OG, canonical, anti-flash theme script), `BaseLayout` (skip link, landmarks), `Header`, `Footer`, `SheetFrame`, `TitleBlock`
- [x] React `ThemeToggle` (light / dark / system, persisted) and `MobileNav` (disclosure, Esc closes, focus returns)
- [x] `Todo` and `RevisionCloud`
- [x] Home page only, all copy `TODO(hus)`, one revision cloud
- [x] Verified: check, build, contrast table (both themes), keyboard tab order, no theme flash, 375px layout, real SHA and date in the title block
- [ ] Review and merge

**Notes (differed from the plan)**

- **New `muted` token.** The plan used `grid` for muted text, but `#7A8187` is only 3.45:1 on the light sheet (AA text needs 4.5:1). `grid` is now limited to non-text uses; `muted` carries secondary text.
- **Nav links 404 until PR3.** The nav lists all five pages, but only Home exists in PR2.
- The title block wipes in (a `clip-path` reveal) instead of drawing individual lines.
- `Todo.astro` is marked `prettier-ignore` so Prettier doesn't add whitespace inside the underlined span.
- Verified with headless Chrome from a Docker Hub image (screenshots plus a DevTools-protocol script for the toggle, mobile menu and tab order). The scripts are not in the repo. Lighthouse and a real phone are not done yet.

## PR3 — remaining pages with placeholders (`feat/pages`)

- [ ] `content.config.ts` with all three collections; `experience.yaml` with 1-2 entries made entirely of `TODO(hus)` fields; `site.ts` gets TODO contact fields
- [ ] About, Experience (CV-style timeline with margin revision letters, "Download CV" link to `/cv/<filename>.pdf` with a TODO note until the PDF exists), Projects index and `[slug]`, Contact (mailto and LinkedIn, TODO until supplied), 404 ("Sheet not found", with links back)
- [ ] Placeholder project entry, marked `draft`, replaced in PR4
- [ ] Verify: check and build, every route returns 200 in `preview`, sitemap present, at most one revision cloud per page, `npm run todos` lists the open placeholders

**Notes:** none yet. Fixes the nav 404s from PR2.

## PR4 — homelab case study (`feat/homelab-case-study`)

- [ ] `src/content/projects/homelab.mdx` with sections: Context and goals, Architecture (diagram placeholder), Network and segmentation, Virtualisation, Automation, Security, Decisions and trade-offs, Lessons, What's next. **Every section body is `TODO(hus)`.**
- [ ] Small MDX components as needed: `Callout`, `Figure` (astro:assets image and caption, styled as a drawing detail), `Spec` (key/value table)
- [ ] Featured on Home and first on Projects
- [ ] Verify: check and build, renders in both themes, prose readable on mobile

**Notes:** none yet.

## Verification (every PR)

- `npm run check` and `npm run build` clean; `npx prettier --check .`; `npm run contrast`.
- From PR2 on: `npm run preview` and curl each route for 200; manual keyboard, theme and 375px check.
- Once Chrome is available: Lighthouse, target 95 or more in every category.

## Inputs Ivan supplies (any time)

Bio text, experience entries, CV PDF, LinkedIn URL, public contact email, homelab case-study content and diagrams.

## Later (not v1)

GitHub Actions deploy to Cloudflare Pages (secrets only in GitHub Actions), blog routes for the `posts` collection, contact form.
