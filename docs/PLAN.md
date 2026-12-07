# husnjak.me — plan and status

Personal portfolio for Ivan Husnjak (Infrastructure, DevOps & Security Engineer). Static Astro 7 site with React islands, Tailwind v4 and TypeScript, English only, deployed to Cloudflare Pages, which builds from GitHub itself (no deploy workflow).
Audience: recruiters and hiring managers for infra, DevOps and integration roles, including remote.

Tone: calm, technical and precise, like good engineering documentation. Not a startup landing page.

## Status

- [x] **PR1** — scaffold, tooling, Node via nvm (merged, #1)
- [x] **PR2** — design system on the Home page (merged, #2)
- [x] **PR3** — remaining pages with placeholders (merged, #4)
- [x] **PR4** — homelab case study (merged, #5)
- [x] **CV content** — experience, education, courses, About skills (merged, #6)
- [ ] **Content** — remaining `TODO(hus)` items (see Phase: content)
- [ ] **Deploy** — live on `husnjak.me`; only the live-site check is left (see Phase: deploy)

## Ground rules (all PRs)

- **Never invent facts about Ivan.** Every bio line, job, date, metric, skill claim and homelab detail is a visible placeholder `TODO(hus): <what's needed>` until he supplies it. `npm run todos` lists the open ones.
- Each PR is on its own feature branch off up-to-date `main`. Small commits; each passes `npm run check` and `npm run build`.
- Stop after each PR for review. Ask before every `git push` and `gh pr create`. The next PR starts only after the previous one is merged.
- Never commit secrets (`.env*`, tokens, keys, Cloudflare credentials). Deploys need none in GitHub: Cloudflare Pages builds from the repo itself.

## Design direction: "As-built"

An engineering drawing sheet, the as-built documentation an infra engineer produces. **Content reads as a normal CV first.** The drawing language is a quiet frame around it, never something to decode.

**Type**

- B612 (400/700) for headings, nav and the title block. Atkinson Hyperlegible Next (variable) for body: 18px, line-height 1.6, measure at most 72ch.
- Scale about 1.25 (18 / 22.5 / 28 / 35 / 44). Sentence case. No ALL-CAPS or mono labels; mono only for real code.

**Palette** (checked by `npm run contrast`: first the token pairs read from `src/styles/global.css`, then every text node of every built page against its real background, in both themes at 1280 and 375px)

The page is a sheet of paper (`sheet`) lying on a desk (`desk`). `blueline` is the single accent: current page, section key rules and markers, primary action, "Detail" tabs.

| token      | light (vellum) | dark (cyanotype) | use                                                       |
| ---------- | -------------- | ---------------- | --------------------------------------------------------- |
| `desk`     | `#C9C2B4`      | `#050C16`        | page background behind the sheet; footer sits on it       |
| `sheet`    | `#EEEBE3`      | `#14283F`        | the paper                                                 |
| `graphite` | `#1F2328`      | `#DCE6F0`        | text                                                      |
| `blueline` | `#1A4B8C`      | `#8FB8E8`        | accent: links, focus ring, rules, markers, primary action |
| `muted`    | `#454B50`      | `#A3B5CA`        | secondary text (AA, also on the desk)                     |
| `grid`     | `#767C80`      | `#6B84A3`        | non-text: dashed underline, bullets (3:1)                 |
| `frame`    | `#6F7C75`      | `#6F8CB0`        | sheet frame, title block lines, toggle outline (3:1)      |
| `rule`     | `#D2CDC0`      | `#34506F`        | quiet hairlines inside the sheet (decorative)             |
| `redline`  | `#C8102E`      | `#FF7A7A`        | TODO markers and the revision cloud                       |

**Layout**

- Left-aligned single column. The sheet **fits its content** (no fixed height) and closes with a continuous border right after the title block. Desktop: framed sheet on the desk, with decorative zone references (`aria-hidden`). Mobile (below `md`): no side frame or zone marks; the title block stacks at the bottom.
- The name appears once: the header shows a small `husnjak.me` wordmark and the hero carries "Ivan Husnjak" (`text-hero`, 44 to 68px fluid).
- Sections start with a 2px blue key rule and a small square marker on the heading. A project is shown as a drawing "detail": a blue tab showing the project category ("Infrastructure", "Security") on an outlined box (`DetailCallout`).
- Top nav is plain text links; the current page has `aria-current` and is bold, blue and underlined. On mobile it becomes the `MobileNav` disclosure.
- Experience reads as a normal CV timeline, newest first, with no drawing marks (the margin revision letters were removed, see "Remove revision letters").

**Signature: title block.** Page title, "Drawn by Ivan Husnjak", sheet n of 5, rev = real git short SHA, date = real build date, injected at build time (`__BUILD_SHA__`, `__BUILD_DATE__`).

**Placeholders.** `Todo` is the quiet default (dashed `redline` underline plus the literal text). `RevisionCloud` is a scalloped outline, **at most one per page**, on the most important open TODO. Both carry text, so meaning never depends on colour alone.

**Motion.** One moment: the title block wipes in on first load. Skipped under `prefers-reduced-motion`. Otherwise only state feedback.

**Avoided on purpose:** gradients, shadows, glassmorphism, card kits, saturated cream or yellow backgrounds, ALL-CAPS eyebrows, numbering on non-sequences, an arrow on every link, stock imagery, emoji bullets, a centred hero with three cards.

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
scripts/contrast.mjs  scripts/contrast-pages.mjs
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

## PR2 — design system on the Home page (merged, #2)

- [x] Fonts, tokens, `@custom-variant dark`, base styles, focus rings, typography mapping, reduced-motion rule
- [x] Build-time `__BUILD_SHA__` / `__BUILD_DATE__` injection
- [x] `BaseHead` (meta, OG, canonical, anti-flash theme script), `BaseLayout` (skip link, landmarks), `Header`, `Footer`, `SheetFrame`, `TitleBlock`
- [x] React `ThemeToggle` (light / dark / system, persisted) and `MobileNav` (disclosure, Esc closes, focus returns)
- [x] `Todo` and `RevisionCloud`
- [x] Home page only, all copy `TODO(hus)`, one revision cloud
- [x] Verified: check, build, contrast table (both themes), keyboard tab order, no theme flash, 375px layout, real SHA and date in the title block
- [x] Review round 1 (design feedback): sheet fits content with a continuous frame, desk tone, one blue accent, name once, compact toggle, "Selected work" as a detail callout
- [x] Merged (squash) as #2

**Notes (differed from the plan)**

- **New `muted` token.** The plan used `grid` for muted text, but `#7A8187` is only 3.45:1 on the light sheet (AA text needs 4.5:1). `grid` is now limited to non-text uses; `muted` carries secondary text.
- **Nav links 404 until PR3.** The nav lists all five pages, but only Home exists in PR2.
- The title block wipes in (a `clip-path` reveal) instead of drawing individual lines.
- **Review round 1 changed the design after the first push:** the original full-viewport frame, grey-on-grey tones, duplicated name and default-looking toggle were replaced (see Layout and Palette above). New tokens `desk` and `rule`; frame and line contrast raised. The title block's right and bottom edges are now the frame's own border, because overlapping it with a -1px margin broke the border.
- The compact toggle buttons are 24.4px tall to meet WCAG 2.2 target size (2.5.8).
- Self-critique against the frontend-design skill: no AI-default tells found (no cream/serif/terracotta, no acid accent, no card kit, gradients, shadows or ALL-CAPS eyebrows). Open points: several blue elements compete (role line, CTA, rule, marker, tab); the dark theme (navy plus pale blue) is the closest to a generic dev dark mode.
- `Todo.astro` is marked `prettier-ignore` so Prettier doesn't add whitespace inside the underlined span.
- Verified with headless Chrome from a Docker Hub image (screenshots plus a DevTools-protocol script for the toggle, mobile menu and tab order). The scripts are not in the repo. Lighthouse and a real phone are not done yet.

## PR3 — remaining pages with placeholders (merged, #4)

- [x] `content.config.ts` with all three collections; `experience.yaml` with 2 entries made entirely of `TODO(hus)` fields; `site.ts` gets a `contact` object (email, LinkedIn and CV are `null` until supplied)
- [x] About, Experience (CV-style timeline, originally with margin revision letters, CV download shown as a TODO until the PDF exists), Projects index and `[slug]`, Contact, 404 ("Sheet not found", with links back)
- [x] Placeholder project entry (`homelab.md`), marked `draft`, replaced in PR4
- [x] Verified: check and build, prettier, contrast; in `preview` all five nav routes return 200 and `/nope/` returns the 404 page; sitemap lists the five pages; exactly one revision cloud per page; `npm run todos` lists the open placeholders
- [x] Merged (squash) as #4

**Notes (differed from the plan)**

- Role line on Home now uses `muted`, not blue.
- **Drafts are dev-only.** `projects/index` and `[slug]` include drafts only when `import.meta.env.DEV`. The placeholder is a draft, so in the built site Projects shows an empty-state TODO and `/projects/homelab/` is a 404, including the Home "Read the case study" link, until PR4 publishes the real case study. The `[slug]` route itself was verified by building once with `draft: false` (200, title and TODOs render) and then restoring the flag.
- Content strings are plain `string` fields (including dates), because they hold `TODO(hus): ...` text until real data arrives. New `Field.astro` renders a string starting with `TODO(hus):` as `<Todo>`. Tighten the date fields to real dates in a later PR.
- The CV "download" is not a dead link: with `contact.cv` unset the page shows a TODO that says what to do. `contact.github` is derived from the repo owner (`github.com/ihusnjak`).
- `astro check` prints a harmless warning: no files in `src/content/posts` (the collection has no entries by design).
- Astro 7 `astro preview` runs as a background daemon (stop with `astro preview stop`) and listens on IPv6 `[::1]` only: curl `http://localhost:PORT`, not `127.0.0.1`. Only one `astro dev` can run per project.
- A dev server started in your own terminal does not see new content collections until it restarts; restart it to view the new routes.

## PR4 — homelab case study (merged, #5)

- [x] `src/content/projects/homelab.mdx` replaces the placeholder: Context and goals, Architecture, Network and segmentation, Virtualisation, Automation, Security, Decisions and trade-offs, Lessons, What's next. Drafted from Ivan's Claude Docs doc, public-safe only; open questions stay `TODO(hus)`
- [x] `Figure` component (outlined box plus caption) and an inline SVG topology diagram (`src/components/diagrams/HomelabTopology.astro`), theme-aware, no addresses or VLAN numbers
- [x] Home card shows the real summary from the collection; the case study is featured and first on Projects
- [x] Merged (squash) as #5

**Notes**

- **Public-safe rule.** Excluded: IPs, MACs, VM/CT IDs, node and service hostnames (only `huslab.dev` may appear), usernames, emails, account and zone IDs, token names, DDNS names, router backup names, the change log, customer names. Re-check before every edit of the page.
- Hardware, motivation, automation and the Home Assistant / backup-server same-node limitation were supplied by Ivan; the lessons follow directly from the fixes recorded in his doc and are for him to review.
- Automation section now lists what runs automatically plus a Next line (Ansible and Terraform); wording that read as an apology in the trade-offs and lessons was reworded as decisions.
- Still `TODO(hus)`: project date only (the other open items were answered later, see Case study update).
- `Callout` and `Spec` MDX components from the original plan were not needed and are not built.
- The topology diagram is drawn on a narrow 300-unit grid so labels render at 12px or more on phones (about 12.8px at 360px wide). The SVG never shrinks below 280px; narrower screens scroll inside the `Figure` frame. `Figure` takes an optional `maxWidth`.

## CV content (merged, #6, `feat/cv-content`)

- [x] **Experience:** five positions, no customer names. Eviden title is "Security Engineer & Integration Team Lead"; the audio work is for MCX. Highlights run: team lead, Buildroot and FFmpeg for MCX, high availability, then the rest, with the KVM-on-a-partner's-4G-core line after virtualization (no partner or product names).
- [x] **Education and courses:** two new collections sharing one credential schema, shown as sections on the Experience page (TVZ degree, electrical engineering technician, CCNA program, MATHOS bootcamp).
- [x] **About:** skills grouped as in the CV (bio and focus came later, see Phase: content). Bio, focus and "what I'm looking for" are two options each in a code comment, not rendered; the `TODO(hus)` placeholders stay visible until Ivan picks.
- [x] **Ordering and tests:** experience, education and courses are sorted newest first by start date in `src/lib/chronology.ts`, not by file order. `npm run check` now also runs `node --test` on `src/**/*.test.ts` (originally 8 tests; the letter test was dropped later).
- [x] **Plain zero in body text** (`--font-sans` only).
- [x] Merged (squash) as #6

**Notes**

- **Privacy.** No phone number or personal email in any file. The CV source (`cv-source.md`) stays outside the repo.
- `yaml` is a new dev dependency, used only by the tests to read the real content files.
- **Plain zero.** Atkinson Hyperlegible Next has only a slashed zero and no feature to turn it off (`font-feature-settings` and `font-variant-numeric` do nothing), so the digit 0 is borrowed from B612 at 90% size. Headings and code keep their own zero.
- Dates stay plain strings ("Feb 2023") so a `TODO(hus)` placeholder can still sit in the field; the sort treats a placeholder as no date.

## Phase: content — remaining `TODO(hus)` items

Only Ivan can supply these. `npm run todos` lists the open ones. Each is a small `content/…` PR (or one PR for all of them).

- [x] **Bio.** Three paragraphs on About, in Ivan's own words (#10). The drafted options are removed.
- [x] **Focus and "what I'm looking for".** "What I work on" is a five-item list; the looking-for line is the last bio paragraph, so that section is gone (#10).
- [x] **Public contact email.** `contact.email` is `{ user: 'ivan', domain: 'husnjak.me' }`; `EmailLink` assembles the link in the browser so the full address is never in the HTML. Email Routing is now set up (deploy phase, step 4), so the address works.
- [x] **CV PDF without the phone number.** `public/cv/ivan-husnjak-cv.pdf` is a web version (two pages, LibreOffice export): header is location, site and LinkedIn only. Checked before committing: extracted text, link annotations, metadata and raw bytes have no phone number or email. `contact.cv` is set and the Experience page links it (the TODO branch is gone). Re-run that check on every new export.
- [x] **LinkedIn URL** (`contact.linkedin`).
- [ ] **Homelab project date** (`date` in `homelab.mdx`). The only `TODO(hus)` left in the case study. The lessons, including the new Zigbee one, are drafted from Ivan's notes and still need his review.
- [x] Footer replaced with a standard one: © year + Email, LinkedIn, GitHub, CV links.
- [ ] Tighten the date fields to real dates once no placeholder is left.

## Phase: deploy

Steps 1 to 4 are done. Order was: DNS, then the Pages project and domain, then the required check.

1. [x] **`husnjak.me` DNS on Cloudflare.** The zone is active and the custom domain resolves to Pages.
2. [x] **CI check** (`.github/workflows/ci.yml`, on pull requests and pushes to `main`): Node from `.nvmrc`, `npm ci`, `npm run check` (types and tests), `npm run build`, `prettier --check`. Permissions `contents: read`, actions pinned to major versions. Still to do by Ivan: set it as a **required status check** on `main` in the branch protection rules, so a failing PR can't be merged.
3. [x] **Cloudflare Pages builds from GitHub** (project `husnjak-me`, connected in the Cloudflare dashboard): build command `npm run build`, output `dist`, `NODE_VERSION=24`. No `deploy.yml`, no Wrangler, and no Cloudflare token or account ID in GitHub. Custom domain `husnjak.me` is attached, and `www` redirects to it.
4. [x] **Email routing** (Cloudflare Email Routing): `ivan@husnjak.me` forwards to Ivan's own mailbox. `contact.email` already holds the address.
5. [ ] **Check the live site:** HTTPS, the 404 page, sitemap and `robots.txt` on the real domain, title-block SHA matches the deployed commit, Lighthouse once Chrome is available.
6. [x] **Cache headers:** `public/_headers` sets `max-age=0, must-revalidate` on everything and `immutable` for `/_astro/*`. Cloudflare Pages joins headers from all matching rules, so the `/_astro/*` rule detaches the catch-all value with `! Cache-Control`. Verify with `curl -I` on the preview URL after the PR builds.

**Open points**

- Nothing here needs Cloudflare access from the VM: Cloudflare pulls from GitHub, so the proxy allow-list needs no Cloudflare domains.
- The Cloudflare dashboard steps (zone, nameservers, Pages project, Email Routing) are done by Ivan; Claude writes the CI workflow only.

## Dark-mode prose fix and page contrast check (`fix/dark-prose`)

- [x] The case study's headings, body, bold and list markers were nearly invisible in dark mode (about 1.2:1 and 1.5:1). Cause: the typography plugin sets its gray `--tw-prose-*` defaults on `.prose` in the **utilities** layer, so our mapping inside `@layer components` lost regardless of selector specificity. The mapping is now unlayered (it beats every layer) and covers all `--tw-prose-*` variables, including the `-invert-` ones.
- [x] `scripts/contrast-pages.mjs` (run by `npm run contrast`): serves `dist/`, drives headless Chrome (Docker) over the DevTools protocol, and checks every visible text node on every built page in light and dark at 1280 and 375px. 1806 nodes pass. With the old CSS it fails on the case study (1.19:1 and 1.45:1 in dark).
- [x] `contact.email` set to `ivan@husnjak.me` (parts only).

**Notes**

- The first attempt (a more specific selector, `.prose.prose-sheet`) did not work because of the layer order. The comment in `global.css` explains why the block must stay outside `@layer`.
- The page check needs Docker, so it is not part of `npm run check`. Not added to the first CI workflow (kept minimal); add it later if wanted (the runner has Docker).
- SVG text (the topology diagram) is checked against the filled shapes behind it; text in `aria-hidden` elements (zone references) is skipped. Non-text contrast (frame lines) is only checked at token level.

## Softer light theme (`fix/light-theme`)

- [x] The near-white sheet was too bright. Light tokens retuned to a warm vellum: `sheet` `#EEEBE3`, `desk` `#C9C2B4` (the sheet still reads as paper: 1.49:1 against the desk), `graphite` `#1F2328` (13.3:1 on the sheet), `muted` `#454B50`, `grid` `#767C80`, `frame` `#6F7C75`, `rule` `#D2CDC0`. `blueline` (`#1A4B8C`) and `redline` (`#C8102E`) are unchanged and still pass on the new sheet (7.3:1 and 4.9:1) and `blueline` on the desk (4.9:1). Dark tokens are untouched.
- [x] `npm run contrast`: all token pairs pass in both themes, and all 1806 rendered text nodes across 7 pages, 2 themes and 2 widths pass.

**Notes**

- **Why the desk is only a little darker.** `muted` and `blueline` also sit on the desk (footer), so the desk can't go much darker without failing AA there. At `#C9C2B4` they have 5.0:1 and 4.9:1.
- Headings use the same `graphite` as body text; there is no separate darker heading token.
- "Cream backgrounds" was on the avoided list. The vellum is a grey-beige, not a saturated cream, and it was requested explicitly; the list now says "saturated cream or yellow".
- The redline TODO text is 3.3:1 on the desk, but it never appears there (only on the sheet).

## Case study update (`docs/case-study-workloads`)

- [x] **Workloads** section replaces the "what runs on the cluster" TODO: Jellyfin, Home Assistant in a VM, and Zigbee (USB coordinator passed through, which pins the VM to one node and restricts its HA rule to it).
- [x] New `HomelabZigbee.astro` diagram (coordinator at the centre, three temperature and humidity sensors and one presence sensor), in a `Figure`. Generic labels only ("Living room", "Bedroom", "Office", "Presence"); no names of people or rooms of children. Theme tokens only, so it follows both themes; same 300-unit grid as the topology diagram, labels 13px (about 12px at the 280px minimum width).
- [x] New lesson: "A Zigbee dongle that pinned a VM" (a NIC hang fenced the node, the VM failed over to a node without the dongle, every Zigbee device went offline; fixed by pinning plus a NIC offload workaround).
- [x] Removed: the "Upload speed" limit, the TODO about checking the wording of each "why" (approved), the roadmap TODO and the GitHub-token roadmap bullet.
- [x] "What I would do differently": "Start it years earlier. And keep the router passwords somewhere more reliable than my memory." (as supplied, under its own heading in Lessons).
- [x] `npm run contrast` passes with the new text and diagram (1878 text nodes).

**Notes**

- The Virtualisation section said no affinity rule is strict; it now names the Home Assistant VM as the one exception, to match the new pinning.
- The lesson's wording ("hardware passed through to a VM ties it to one host...") is my summary of the facts supplied; Ivan should read it.
- The public-safe rule still applies: no hostnames, addresses, device names or room names beyond the generic ones above. The roadmap now has three items (second backup copy, agent VM in the weekly backup, tighter allow-list).

## Layout pass (`feat/layout-pass`)

- [x] Layout rules written into CLAUDE.md ("Layout and spacing"); tokens in global.css (`--space-1..7`, `--gutter`, `--sheet-max`, `--measure`, breakpoints); every margin, padding, gap and width in components and pages uses them.
- [x] `npm run visual` (playwright-core over CDP to the Docker Chrome): 56 screenshots plus edge, 8px-scale, measure and overflow assertions; runs in CI after the build.
- [x] Hero: text left, photo right on the content's right edge; bio now follows the role line instead of the photo's height. Portrait loses its "Detail" tab (thin frame stays).
- Notes: gutter is 48px at 768 and 64px from 1440, not 64 everywhere, because the header overflowed at 768. The header also keeps the Menu button until 1024 (`lg`, the one extra breakpoint). `contrast-pages.mjs` still has its own copy of the server/Chrome helpers; sharing them is a later cleanup. Chrome in Docker needs `--shm-size=1g` or tall full-page captures fail.
- [ ] TODO(hus): review the new layout on a real phone and a 1920 monitor.

## Agent VM project and 2-column Home (`feat/ai-agent-vm-project`)

- [x] **Project entry** `src/content/projects/ai-agent-vm.mdx` ("An AI coding agent in an isolated VM"): goal, isolation, workflow, results, lessons, my role, next. Sources: Ivan's Claude Docs doc (agent VM, project 1, live setup), this plan, git history, the agent's permission lists. Public-safe: no addresses, VLAN numbers, IDs, hostnames (only `husnjak.me`), usernames or tokens, and no dates anywhere on the page.
- [x] **Diagram** `src/components/diagrams/AgentWorkflow.astro` in a `Figure`: the network path (firewall, egress proxy, allowed domains, everything else blocked and logged) beside the change path (push, PR, CI, review, merge, Cloudflare Pages, husnjak.me). Same 300-unit grid and tokens as the homelab diagrams; checked at 375px in both themes.
- [x] **Home** shows the featured projects in the same 2-column grid as Projects. `sortProjects()` (`src/lib/projects.ts`, tested) is the one sort for both pages: featured first, then `order`.
- [x] **Card tabs show the category** instead of "Detail N". New required `category` field in the projects schema (Homelab: Infrastructure, agent VM: Security), so every new project has to pick one.
- [x] `npm run check`, `build`, `visual` (64 screenshots, 0 problems) and `contrast` (2480 text nodes) pass.

**Notes**

- **The card grid was capped at the reading measure.** The `main ul` rule limited every list to 68ch, so the Projects cards used about two thirds of the width. Card grids now carry `.card-grid` and are exempt, so they end on the content's right edge. `DetailCallout` fills its grid cell, so neighbouring cards share a bottom edge.
- `date` is optional in the projects schema; the agent VM entry has none. Homelab keeps its `TODO(hus)` date.
- "20 merged PRs" on the page is a fixed number (the count before this PR), not computed.
- The lessons on the merged-PR push and the cache headers are my wording of facts from the doc and this plan; Ivan to read them.
- Still open in Ivan's Claude Docs doc, not in this repo: the "GitHub fine-grained token" item under "Still to do" is now done (token exists, this repo only).

## README, Wazuh bullet and CV refresh (`docs/readme-wazuh`)

- [x] **README rewritten** as a project README: summary and link, what it is, stack, build and deploy (Cloudflare Pages builds from `main`, PR previews, CI as a required check, protected `main`), how it is developed (link to the agent VM case study), local development, design rules (points to `CLAUDE.md`) and a content note (code reusable; text, photo and CV all rights reserved). It said "deployed with GitHub Actions", which was wrong: Cloudflare Pages builds from GitHub itself. No internal addresses, hostnames or usernames.
- [x] **Experience:** Eviden entry gets the Wazuh bullet after the Zabbix and ELK one.
- [x] The "I review every draft before it is published." wording was already on `main` from #21; nothing to change.
- [x] **CV PDF** added in the follow-up branch `docs/license-cv` (see below).

**Notes**

- The `LICENSE` file was missing; added in the follow-up (see below).

## MIT licence and CV refresh (`docs/license-cv`)

- [x] **Updated CV PDF** (`public/cv/ivan-husnjak-cv.pdf`, now with the Wazuh bullet). Ivan checked it for a phone number and personal email himself; the agent did not re-run the text, link, metadata and byte check on this export.
- [x] **MIT `LICENSE`** (Copyright 2026 Ivan Husnjak). The README says the licence covers the code only; the text, photo and CV are all rights reserved.
- [x] **README "About"** replaces "What this is", in Ivan's wording.

**Notes**

- `package.json` has no `license` field; the repo is not published to npm, so it is left out.

## Remove revision letters (`fix/remove-revision-letters`)

- [x] Margin letters (A to E) removed from the Experience entries; the dates already show the order. `TimelineItem` loses its `letter` prop and margin column; `revisionLetter()` and its test are deleted as dead code. Education and courses never had letters.
- [x] Newest-first sort and its tests kept (the unit tests now total 11; the page-uses-the-sort guard no longer checks for letters).
- [x] The faint A to D zone letters in the page margins are unchanged.

## Security headers and security.txt (`chore/security-headers`)

- [x] **Headers on `/*`** in `public/_headers` (the cache rules are unchanged): `Strict-Transport-Security` (`max-age=63072000; includeSubDomains`, no preload), `Content-Security-Policy`, `Permissions-Policy` (accelerometer, autoplay, camera, display-capture, geolocation, gyroscope, magnetometer, microphone, midi, payment and usb denied), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
- [x] **CSP:** `default-src 'self'; script-src 'self' <hashes>; style-src 'self' <hashes>; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`. No `unsafe-inline`. Astro's own inline scripts (island hydration) and inline style (`astro-island`), plus the theme no-flash script, are allowed by sha256 hash. The hashes change with Astro upgrades, so the `cspHashes` integration in `astro.config.mjs` computes them from the built pages and fills the two placeholders in `dist/_headers`. `build.inlineStylesheets: 'never'` keeps Astro from inlining CSS.
- [x] **Inline `style=` attributes removed** (the CSP blocks them): the zone tick marks in `SheetFrame` use literal Tailwind classes, and `Figure` takes a `narrow` flag (24rem) instead of a `maxWidth` string; the two MDX case studies were updated.
- [x] **`public/.well-known/security.txt`** (RFC 9116): Contact `mailto:ivan@husnjak.me`, Expires 2027-11-30, Preferred-Languages en and hr, Canonical URL.
- [x] **Verified in headless Chrome** (a throw-away script served `dist` with the `/*` headers, not in the repo): all 8 pages at 375 and 1440px, no CSP violations and no console errors; the theme buttons switch and the choice survives a reload; the mobile menu opens; the email link is built. A deliberate inline script and style attribute were blocked, so the check can see violations.

**Notes**

- Cloudflare Pages applies `_headers` only on the real deployment, so check the response headers (`curl -I`) and the browser console on the preview URL after the PR builds.
- `interest-cohort` was left out of Permissions-Policy: Chrome warns that it is no longer a known feature.
- Anything new that needs an inline script or style (a third-party widget, a `style=` attribute) will be blocked. That is the intent; add a file or a class instead.
- `Expires` in `security.txt` is one year ahead and must be renewed by 2027-11-30.

## Security headers in the write-ups (`docs/security-headers-results`)

- [x] **AI agent VM case study:** new last bullet under Results with the security headers line, in Ivan's wording (A+ on securityheaders.com, strict CSP with build-time hashes, HSTS, Permissions-Policy, security.txt).
- [x] **README:** one sentence added to "How it's built and deployed".

**Notes**

- The A+ grade is Ivan's own result from securityheaders.com; the agent VM cannot reach that site and did not check it.

## Working notes (for a fresh session)

- Load nvm in every command (non-interactive shells skip `~/.bashrc`): `. ~/.nvm/nvm.sh && nvm use >/dev/null && ...`. Set `NODE_USE_ENV_PROXY=1` for tools using Node's `fetch` (already in `~/.claude/settings.json`).
- `gh pr edit` fails with a GraphQL "Projects (classic)" error. Edit descriptions with `gh api -X PATCH repos/ihusnjak/husnjak.me/pulls/<n> -F body=@file.md`.
- Visual checks without a local browser: build, serve `dist` with `python3 -I -m http.server --directory <copy> --bind 127.0.0.1`, then screenshot with `docker run --rm --network host -v /tmp/shots:/out zenika/alpine-chrome:latest --no-sandbox --disable-gpu --hide-scrollbars --force-prefers-reduced-motion --window-size=W,H --screenshot=/out/x.png URL`. Dark mode: serve a copy of `dist` with `matchMedia('(prefers-color-scheme: dark)').matches` replaced by `true` in the inline theme script. Behaviour checks: same image with `--remote-debugging-port=9222` driven from Node over CDP (global `WebSocket`). The scripts lived in `/tmp` and are not in the repo.
- Don't use `pkill -f` or `pgrep -f` with a pattern that appears in your own command line; it kills the shell. Kill by PID.
- Squash merges leave local branches "not fully merged", so `git branch -d` refuses them. After checking the PR is merged on GitHub, Ivan deletes them with `git branch -D`; Claude must not.
- Process: one PR per step, ask before every push, stop after each PR for review, never invent facts about Ivan (`TODO(hus)`).

## Verification (every PR)

- `npm run check` and `npm run build` clean; `npx prettier --check .`; `npm run contrast` (needs Docker for headless Chrome; builds `dist/` if missing, so rebuild first after changing styles).
- From PR2 on: `npm run preview` and curl each route for 200; manual keyboard, theme and 375px check.
- Once Chrome is available: Lighthouse, target 95 or more in every category.

## Inputs Ivan supplies (any time)

CV PDF (no phone number), LinkedIn URL, public contact email, homelab project date and open case-study answers. The experience entries are done (#6).

## Later (not v1)

Blog routes for the `posts` collection, contact form.

## Supply chain skills and CV (`docs/supply-chain-cv`)

- [x] **Updated CV PDF** (`public/cv/ivan-husnjak-cv.pdf`), committed as exported by Ivan.
- [x] **Experience:** Eviden entry gets a bullet after the Wazuh one: SBOMs with Syft, Dependency-Track, SonarQube.
- [x] **About skills:** new "Software supply chain" group (Anchore Syft in Docker, OWASP Dependency-Track, SonarQube).

**Notes**

- Wording is Ivan's; the agent did not re-check the PDF text.

## Contact form (`feat/contact-form`)

- [x] **Form on /contact/:** name, email, message and a hidden honeypot. Intro text, the form, a one-line privacy note, then the existing email, LinkedIn and GitHub entries under "Other ways". Labels, `aria-describedby` and `aria-invalid` errors, a `role="status"` message, focus moves to the first bad field or to the result. Styled only with existing tokens (new `.form` and `.btn-primary` rules, `--turnstile-height`).
- [x] **`functions/api/contact.ts`** (Pages Function) is a thin wrapper; the logic is in `src/lib/contact.ts`: validation (name 1-100, email up to 254 and a strict address pattern, message 10-5000, no control characters), 16 KB body limit, honeypot, Turnstile `siteverify`, then the send. Responses are generic JSON; only Cloudflare error codes are logged. Nothing is stored.
- [x] **Email:** Pages Functions cannot use the `send_email` binding, so the function calls the Email Service REST API (`POST /accounts/{CF_ACCOUNT_ID}/email/sending/send`). From `ivan@husnjak.me` ("husnjak.me contact form"), to the `CONTACT_TO` secret, `reply_to` is the visitor's validated address.
- [x] **CSP:** a `/contact/*` rule in `public/_headers` replaces the catch-all CSP with the same policy plus `https://challenges.cloudflare.com` in `script-src` and `frame-src`. No `unsafe-inline`; `connect-src` stays `'self'` (falls back to `default-src`). `cspHashes` now fills the placeholders on every line.
- [x] **Tests:** 11 new unit tests in `src/lib/contact.test.ts` (validation boundaries, header injection, and the whole handler with a mocked `fetch`: honeypot, 400, 403, 502, 500, 405, 413, exact email payload). The Turnstile test secrets are Cloudflare's official ones.
- [ ] **Dashboard setup and live test (Ivan):** see the checklist below. Until the secrets and the sending domain exist, the form shows the generic failure message.

**Dashboard checklist**

1. **Turnstile** (done): the widget's hostnames must include `husnjak.me` and the project's `pages.dev` hostname, so previews work. Site key is in `src/config/site.ts` (public); the secret `TURNSTILE_SECRET_KEY` is in Pages for Production and Preview.
2. **Sending domain:** Compute > Email Service > Email Sending > Onboard Domain > `husnjak.me`. It adds records on `cf-bounce.husnjak.me` (MX, SPF, DKIM) and proposes a DMARC record. With `p=reject` and strict alignment, DKIM passes aligned (`d=husnjak.me`, From `ivan@husnjak.me`); SPF does not align under `aspf=s` (the envelope sender is `cf-bounce.husnjak.me`), which is fine because DMARC needs only one. Keep **exactly one** `_dmarc` TXT record: keep your own and do not add a second. Root SPF for Email Routing is untouched. Check with `dig TXT cf-bounce.husnjak.me`, `dig TXT cf-bounce._domainkey.husnjak.me`, `dig MX cf-bounce.husnjak.me`.
3. **Destination:** your Gmail address is _Verified_ under Email Routing > Destination addresses.
4. **API token:** Profile > API Tokens > Create custom token. Permission: Account > **Email Sending: Edit**. Account resources: include only this account. No other permissions. Optional expiry.
5. **Pages > Settings > Variables and Secrets**, for **Production and Preview**: `TURNSTILE_SECRET_KEY` (secret), `EMAIL_API_TOKEN` (secret), `CF_ACCOUNT_ID` (plain text), `CONTACT_TO` (secret, your Gmail address). Redeploy afterwards. No bindings are needed.
6. **Rate limiting rule:** Security > Security rules > Create rule > Rate limiting. Expression `http.request.uri.path eq "/api/contact" and http.request.method eq "POST"`, characteristic IP. The Free plan allows one rule with a 10 second period and a 10 second block: 5 requests per 10 seconds. "5 per 10 minutes" needs the Business plan (Pro: periods up to 1 minute). Turnstile is the main spam protection either way.
7. **Test on the PR preview:** send a message (arrives in Gmail with Reply-To set to the visitor; "Show original" shows `DKIM: PASS with domain husnjak.me` and `DMARC: PASS`); submit empty fields (field errors); check the browser console for CSP errors.

**Notes**

- `_headers` rules only apply to static files, not to Function responses, so the JSON responses set `cache-control: no-store` themselves.
- Turnstile loads only on /contact/. The site key is read at build time: the real key on Cloudflare builds (`CF_PAGES` is set), Cloudflare's always-pass test key locally and in CI.
- Checked in headless Chrome with a throw-away script (not in the repo): Turnstile and `/api/contact` stubbed, `/contact/*` CSP applied. Keyboard-only use, focus handling, error and success states and the widget reset work; inline scripts are still blocked. The real widget and the real send could not be tested from the VM (`challenges.cloudflare.com`, `api.cloudflare.com` and `*.pages.dev` are not on the proxy allow-list).

## Privacy note wording (`fix/privacy-note`)

- [x] The note under the contact form now reads "Messages are forwarded to me by email and not stored. Spam protection by Cloudflare." (shorter; no longer names Turnstile).

**Notes**

- PR #28 was already merged when this change was requested, so it is a new branch and PR instead of a push to #28.

## Email send 400 / 10202 (`fix/email-send-body`)

- [x] **Request body checked against the Email Service docs:** `from` is already an object (`{ address, name }`), `to` and `reply_to` are plain strings, and the body has only `subject` and `text` (no `html`, no custom `headers`). So the shape was already what the docs show; nothing in the body had to change.
- [x] **Logging:** a failed send now logs the HTTP status plus each error's code and message (message cut to 200 characters). The token, the visitor's address, the destination and the message text are never logged.
- [x] **Tests (13 in `contact.test.ts`):** one asserts the exact body (keys and types), one asserts the log line and that no private data is in it.
- [ ] **Find the real cause of 10202 (Ivan):** the next failed send will log the API's message in the Pages Functions logs (Pages > project > Functions > Real-time logs).

**Notes**

- The docs list 10202 only as "Invalid email content" and do not say which field. One suspect, not confirmed: the display name `husnjak.me contact form` contains a dot, and an unquoted dot is not valid in an RFC 5322 display name, so the API may build an invalid `From` header. If the logged message points at `from`, try a name without a dot (for example `Contact form`) in `src/config/site.ts`.

## Email send diagnostics and trimming (`fix/email-send-diagnostics`)

- [x] **Real fix: `to` and `reply_to` are trimmed** before the body is built (a secret pasted into the dashboard can carry a trailing space or newline, which would make the address invalid). A `CONTACT_TO` that is only whitespace counts as missing configuration (500, nothing sent).
- [x] **Failure log, privacy-safe:** a rejected send logs `contact: send failed <status> <json>`. The JSON has every field of each API error (code, message, `source.pointer` and anything else, strings cut to 200 characters) and, for `to`, `reply_to`, `subject` and `text`, only `{ length, edgeWhitespace, controlChars }`. Never the values, the token or the visitor's address.
- [x] **Tests (17 in `contact.test.ts`):** `describeValue`, the exact log shape (with a `CONTACT_TO` that ends in a newline), a check that no private string appears in the log, the trimming, and the whitespace-only secret.
- [ ] **Read the log after the next failed send (Ivan):** Pages > project > Functions > Real-time logs.

**Notes**

- `to` is described as it came from the secret, before trimming, so the log shows what is actually stored. `reply_to`, `subject` and `text` are described as sent.
- `text` always ends with a newline, so its `edgeWhitespace` is always true; that is expected, not a finding. A newline inside `text` is not listed in `controlChars`; in the other fields it is.
- `edgeWhitespace` uses `trim()`, which does not strip NUL and other non-whitespace control characters; those show up in `controlChars`.
- The previous PR (#30) is merged; this is a new branch from `main`.

## SEO and sharing (`feat/seo-sharing`)

- [x] **Social preview image:** `public/og.png` (1200x630, about 32 KB) in the light "As-built" style: name, role, blueline rule, `husnjak.me` in a title-block box. Generated by `scripts/og-image.mjs` (`npm run og`; headless Chrome in Docker, Fontsource fonts, text from `src/config/site.ts`). Regenerate after changing the name, role or tokens.
- [x] **Head tags on every page** (`BaseHead.astro`): `og:image` (absolute URL), `og:image:width/height/alt`, `twitter:image`, `twitter:image:alt`; `twitter:card` is now `summary_large_image`. Values live in `src/lib/seo.ts`.
- [x] **`robots.txt`:** `Sitemap: https://husnjak.me/sitemap-index.xml`.
- [x] **Person JSON-LD on the home page only** (`personJsonLd()` in `src/lib/seo.ts`, injected through a `head` slot in `BaseLayout`): name, jobTitle, url, Osijek / HR, `sameAs` = LinkedIn and GitHub. No email or phone.
- [x] **Tests:** `src/lib/seo.test.ts` (JSON-LD parses and has the fields, no email or phone, `<` is escaped, robots line, og.png size and dimensions); `npm run visual` also checks the social tags on every page and the JSON-LD (one block on Home, none elsewhere).
- [x] **Verified:** check, build, prettier, visual (0 problems); throw-away headless Chrome run with the built CSP: no violations or console errors on `/`, `/about/`, `/projects/`.
- [ ] **After deploy (Ivan):** check the preview with the LinkedIn Post Inspector and a Schema.org validator.

**Notes**

- A `application/ld+json` block is data, so browsers don't run it and `script-src` doesn't apply. `cspHashes` still hashes it (it matches every inline `<script>`), so nothing needed changing and the page would also pass if a browser did check it.
- `jsonLdText` escapes `<` as `<` so the content can never close the script element.
- The image has no SHA or build date: it is static, so those would go stale.
- The previous branch's PR (#31) was merged; this is a new branch from `main`.

## Home page description (`fix/home-description`)

- [x] The Home page passes its own description (about 150 characters: role, Osijek, main skills, case studies and CV) to `BaseLayout`, so `meta description` and `og:description` are no longer the short site default. LinkedIn Post Inspector warned the old one was under 100 characters. Other pages keep `site.description`.

**Notes**

- The previous PR (#32) is merged; this is a new branch from `main`.

## Wazuh case study (`feat/wazuh-case-study`)

- [x] **Case study:** `src/content/projects/wazuh-siem.mdx` (category Security, featured, order 3). It shows on Home and on Projects through `sortProjects`, so no page changed.
- [x] **Two diagrams:** `WazuhArchitecture.astro` (zones, both firewalls, agent arrows, alert path to Discord) and `WazuhPath.astro` (one DMZ agent through OPNsense and the router, allow rule and default deny at each hop). Build-time SVG, theme tokens, `<title>` and `<desc>`, no `style=""` attributes.
- [x] **Code excerpt:** 12 lines of payload building from the real `custom-discord` script (no URL or token; Wazuh passes the webhook URL as an argument).
- [x] **Verified:** check, build, prettier, visual (0 problems), contrast; no `style="` and no IP or webhook strings in the built page.
- [ ] **Media server agent (Ivan):** add the agent once the server is back on, then update the case study (9 agents becomes 10) and its Next section.

**Notes**

- `markdown.syntaxHighlight` is off in `astro.config.mjs`: Shiki writes `style=""` attributes on code blocks, which the CSP forbids. This is the first fenced code block on the site; it is plain `<pre><code>` styled by the typography tokens.
- The previous branch's PR (#33) was merged; this is a new branch from `main`.

## Sheet numbering and wording (`fix/sheet-numbering`)

- [x] **Title block counts the case studies:** sheets 1-5 are the nav pages, then the case studies in Projects-page order (Homelab 6, AI agent 7, Wazuh 8), so every page shows "Sheet N of 8". 404 still shows "- of 8". Logic and tests in `src/lib/sheets.ts` and `sheets.test.ts`; `BaseLayout` reads the projects collection (drafts only in dev, like the Projects page).
- [x] **Wazuh case study:** "The cost..." now appears once (the firewall host list); the all-in-one sentence and the other one are rephrased.

**Notes**

- The total grows by one with every new case study, and the numbers of case studies shift when the order changes. That is the point of a real sequence, not a fixed "of 5".
- The earlier "Sheet n of 5" wording in this file (Signature: title block) is the original design; the code now counts case studies too.
- The previous PR (#34) is merged; this is a new branch from `main`.

## Revisions and notes beside the title block (`feat/home-sheet-notes`)

- [x] **Home page only:** a revisions table (Rev, Date, Description: the last 3 entries, newest first) and a numbered notes block beside the title block from 1440, stacked above it below that. Same 1px frame lines, fonts and tokens; both themes. At 1440 and 1920 the page is exactly as tall as before (the block is the title block's height); on phones and tablets the stack adds about 316 px (375) and 200 px (768).
- [x] **Revisions are generated at build time** (`src/lib/revisions.ts`, 4 tests): the fixed first issue (`firstIssue` in `src/config/site.ts`, A, 2026-11-30) plus one entry per case study with an ISO `date`, lettered oldest first (equal dates ordered by `order`). Currently D Wazuh, C AI agent, B Homelab. Nothing to maintain except the `date` in a new case study's frontmatter.
- [x] **Dates added:** homelab and ai-agent-vm 2026-11-30, wazuh-siem 2026-12-01 (the homelab TODO(hus) date placeholder is gone).
- [x] **Notes** are `drawingNotes` in `src/config/site.ts`; edit them there.
- [x] **Verified:** check (40 tests), build, prettier, visual (0 problems), contrast.

**Notes**

- With 3 or more case studies the first issue (A) drops out of the table; it shows again only if there are fewer than 3 case studies.
- The description is the case study title as is, so the homelab row reads "Homelab case study".
- A case study with a missing or non-ISO date is skipped, so a TODO placeholder never reaches the table.
- `TitleBlock` no longer owns its top margin: `BaseLayout` wraps it in `.sheet-foot` (64 px above, same as before) with an optional `foot` slot. Other pages look as before.
- The previous PR (#35) is merged; this is a new branch from `main`.

### Bottom strip (same branch)

- [x] **One continuous strip:** Revisions, Notes and the title block run edge to edge along the bottom of the sheet; the sheet's own frame is the strip's left, right and bottom edge. Each box draws only its top line, and a box to the right of another also draws the line between them, so no border is doubled. Same height, tops aligned (the title block's rows stretch to fit).
- [x] **Notes:** only "Currently building: a kill switch for my AI coding agent." Notes takes the width left over beside Revisions and the title block (two lines at 1440).
- [x] **Below 1440 the boxes stack,** Revisions, Notes, title block, each full width with shared borders. On Home the title block is full width when stacked; other pages keep it right-aligned.
- [x] **Zone references (A-D, 1-5)** now cover the sheet above the strip only (`BaseLayout` wraps them with the header and main), so they no longer land on the table. This shifts their positions slightly on every page.
- [x] **Verified:** check (40 tests), build, prettier, visual (0 problems), contrast. Home is exactly as tall as before at 1440 and 1920.

## Dependabot alert #1 (`fix/postcss-selector-parser-override`)

- [x] **postcss-selector-parser override:** `@tailwindcss/typography@0.5.20` (latest) pins `postcss-selector-parser@6.0.10` exactly, which is vulnerable (<6.1.5, CVE-2026-104844). `package.json` now has `"overrides": { "postcss-selector-parser": "^6.1.5" }`; it resolves to 6.1.6.
- [x] **Verified:** `dist` is byte-identical before and after (`diff -r`), so the prose styles did not change. check (40 tests), prettier, visual (0 problems), contrast and `npm audit` (0 vulnerabilities) pass.
- [ ] **Remove the override** once a `@tailwindcss/typography` release depends on `postcss-selector-parser` >=6.1.5. Check with `npm view @tailwindcss/typography dependencies`, then delete the override and run `npm ls postcss-selector-parser`.

## Kill switch case study (`feat/kill-switch-case-study`)

- [x] **Case study:** `src/content/projects/ai-agent-kill-switch.mdx` (category Security, featured, order 4, date 2026-12-02). It shows on Home and Projects through `sortProjects`, gets sheet 9 and a Revisions row (E) automatically.
- [x] **Two diagrams:** `KillSwitchChain.astro` (canary read to Discord timeline; stage 1 solid, stage 3 fallback dashed, "Wazuh channel stays open") and `KillSwitchTimeline.astro` (live test: 0 / 2.7 / ~19 s; fallback test: 0 / 9.1 s). Build-time SVG, theme tokens, `<title>` and `<desc>`, no `style=""`.
- [x] **Home note:** "Latest: a kill switch for my AI coding agent." now links to the case study (`drawingNotes` entries are `{ lead, label, href }`).
- [x] **Verified:** check, build, prettier, visual, contrast; leak grep on the built pages (IP-like strings, node name, lab name, webhooks, `style="`).

**Notes**

- The decoy file names and paths are deliberately not on the page or in the repo, so they could not be grepped for by name; only generic patterns (`.aws`, `id_rsa`, `id_ed25519`) were checked.
- The kill switch scripts and the Wazuh rule live on the lab hosts, not in this repo; the page describes them without code.
- The previous PR (#37) is merged; this is a new branch from `main`.

## Headscale hardening case study (`feat/headscale-hardening-case-study`)

- [x] **Case study:** `src/content/projects/headscale-hardening.mdx` (category Security, featured, order 5, date 2026-12-07). Shows on Home and Projects, gets its sheet number and a Revisions row automatically.
- [x] **Before/after:** a Markdown table, no new component or chart.
- [x] **Home note:** "Latest:" now links to this page.
- [x] **Verified:** check, build, prettier, visual, contrast; leak grep on the diff and built pages.

**Notes**

- The Ansible repo is private and is not linked; no hosts, addresses, VLANs or snapshot names appear.

## Home featured limit (`feat/home-featured-limit`)

- [x] **Limit:** Home shows the newest `HOME_FEATURED_LIMIT` (4, in `src/config/site.ts`) featured case studies by `date`, in the existing 2-column grid, then an "All projects →" link to `/projects/`. New `newestProjects()` in `src/lib/projects.ts`, with a unit test.
- [x] **Unchanged:** card design, sheet numbering (still `sortProjects`), Revisions row, Notes "Latest:" entry, `/projects/` (lists everything).
- [x] **Verified:** check, build, prettier, visual, contrast; built Home has 4 cards plus the link.

**Notes**

- There are 5 case studies, not 6, so `/projects/` shows 5 and Home drops one. Ties on `date` (homelab and ai-agent-vm, both 2026-11-30) keep the `sortProjects` order, so ai-agent-vm is the one that drops off Home, not the homelab.

## Fix CLS from web fonts (`fix/cls`)

- [x] **Measured:** Lighthouse on the built Home, desktop: Performance 78, CLS 0.567 (the whole sheet shifted when the web fonts swapped in). Mobile was already 0.0002.
- [x] **Fix:** `<link rel="preload" as="font">` for the three above-the-fold font files (B612 400/700, Atkinson latin variable) in `BaseHead.astro`, using `?url` imports so the hashed paths stay correct.
- [x] **After:** desktop Performance 100, CLS 0; mobile 100, CLS 0. The profile photo already had `aspect-ratio` and astro:assets width/height, so it was not a culprit.
- [x] **Verified:** check, build, visual (all 4 widths), 0 problems.

**Notes**

- No metric-matched fallback or `font-display: optional` was needed; preload alone removed the shift. If it returns on a slow network, add `size-adjust` fallback faces next.
- The photo box looked empty in the PageSpeed mobile filmstrip because of the image load delay, not a layout shift (no shift attributed to it).
