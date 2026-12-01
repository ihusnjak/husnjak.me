# husnjak.me

Portfolio site of Ivan Husnjak, an infrastructure, DevOps and security engineer: <https://husnjak.me>

## About

My personal site: who I am, what I work on, and case studies of infrastructure and security projects I've built. The design is based on an engineering drawing sheet, with a title block, revision table and detail callouts.

## Stack

- [Astro](https://astro.build) 7 (static output), TypeScript in strict mode
- React islands only where client state is needed (theme toggle, mobile menu)
- Tailwind CSS v4 and its typography plugin; MDX for the case studies
- Fonts self-hosted through Fontsource; no trackers or font CDNs, and the only third-party script is Cloudflare Turnstile on the contact page

## How it's built and deployed

Cloudflare Pages builds the site from this repository and publishes every merge to `main`. Every pull request gets its own preview URL. A GitHub Actions workflow runs the checks (types and tests, build, visual layout checks, formatting) and is a required status check. `main` is protected: a pull request is required, history stays linear, and force pushes and deletion are blocked. A bad deploy is rolled back in Cloudflare Pages, then fixed with a revert PR. Security headers (HSTS, a strict Content-Security-Policy with build-time hashes, Permissions-Policy) are set in `public/_headers`, and there is a `security.txt`. The contact form posts to a Pages Function (`functions/api/contact.ts`) that checks a Turnstile token and forwards the message by email through Cloudflare Email Service; nothing is stored. Its secrets live in the Pages project settings.

## How it's developed

I work with an AI coding agent (Claude Code) that runs in an isolated virtual machine with no direct internet access. The agent writes the code on feature branches; every change goes through a pull request that I review and merge myself. The setup, the controls and the lessons are described in the case study: <https://husnjak.me/projects/ai-agent-vm/>. The plan and status of the work are in [`docs/PLAN.md`](docs/PLAN.md).

## Local development

Node 24 via [nvm](https://github.com/nvm-sh/nvm); the version is in `.nvmrc`.

```sh
nvm use
npm ci
npm run dev        # dev server
npm run check      # astro check (types, content schemas) and unit tests
npm run build      # static build into dist/
npm run visual     # screenshots and layout checks at 4 widths, both themes
npm run contrast   # text and token contrast in both themes
```

Run `npm run build` before `visual` and `contrast`. Both drive headless Chrome in Docker. `npm run format` runs Prettier.

## Design rules

The design system, layout grid, spacing scale and content rules are in [`CLAUDE.md`](CLAUDE.md).

## Content

The code is under the [MIT licence](LICENSE), and the licence covers the code only. The text, the photo and the CV are mine: all rights reserved.
