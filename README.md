# Roupa Limpa

A bilingual laundry information site: washing guides, fabrics, product types, ingredients
(what they are good and bad for, allergens), care-label symbols and advice for sensitive skin.
European Portuguese (PT-PT) is the main language; every page also exists in British English.
Every health, allergy, environmental or fabric-damage claim cites a source.

Built with [Astro](https://astro.build) as a static site. No tracking, no ads, no brands.

## Requirements

- Node.js 22.23.4 or newer

## Run

```bash
npm install
npm run dev          # http://localhost:4321
```

## Build

```bash
npm run build        # checks content, builds to dist/, checks every page has its translation
```

Environment variables:

| Variable | Default | Use |
|---|---|---|
| `SITE_URL` | `http://localhost:4321` | Absolute origin, for canonical links and the sitemap |
| `BASE_PATH` | `/` | Path prefix, e.g. `/roupa-limpa/` on GitHub Pages without a custom domain |
| `OUT_DIR` | `./dist` | Build output folder |
| `CONTENT_DIR` | `./content` | Content folder (tests use `tests/fixtures/content`) |

## Test

```bash
npm run lint
npm run typecheck
npm test             # unit tests (content validation, relations, routes, search)
npm run test:e2e     # browser tests for every user story, desktop and phone (fixture content)
npm run test:a11y    # WCAG 2.1 AA checks on every page and keyboard-only runs
npm run test:links   # no broken internal links in dist/
```

Browser tests need Playwright's Chromium: `npx playwright install chromium`.

## Content

All text lives in `content/`, one folder per entry with `meta.yaml`, `pt.md` and `en.md`;
sources in `content/sources.yaml`, care-label symbols in `content/symbols.yaml`.
See [CONTENT.md](./CONTENT.md) for how to write, check and approve content.

```bash
npm run content:check    # fails on any content error
npm run content:report   # drafts, out-of-date translations, unsourced claims
```

## Deploy

`.github/workflows/deploy.yml` builds and publishes to GitHub Pages on every push to `main`
(enable Pages with "Source: GitHub Actions"). `SITE_URL` and `BASE_PATH` are set from the
Pages configuration, so the site works with or without a custom domain.

## Care-label symbols

The care-label symbols are registered trademarks of GINETEX. The site describes them in words;
images are switched off (`showSymbolImages` in `src/lib/config.ts`) unless permission is granted.

## Licence

To be decided by the owner before publication.
