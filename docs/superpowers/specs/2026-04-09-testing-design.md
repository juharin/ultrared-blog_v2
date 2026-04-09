# Test Infrastructure Design

**Date:** 2026-04-09
**Status:** Approved

## Summary

Add a two-layer testing setup — Vitest for unit tests and Playwright for smoke tests — plus GitHub Actions CI. The goal is confidence when refactoring and adding features (RSS, newsletter) without creating maintenance burden for a content-focused personal site.

## Infrastructure

### Vitest (unit tests)

- `vitest.config.ts` at project root. Minimal config with path aliases matching `tsconfig.json`. No React plugin needed — testing pure TypeScript logic only.
- Tests live next to source: `lib/__tests__/content.test.ts`, `lib/__tests__/utils.test.ts`
- Tests run against real MDX files in `data/blog/` and `data/authors/` — no mocks.

### Playwright (smoke tests)

- `playwright.config.ts` at project root. Runs against `localhost:3000`.
- `webServer` config starts `next start` from pre-built output (requires `next build` to have run first).
- Single browser: chromium only.
- Tests in `e2e/` directory: `e2e/smoke.spec.ts`

### GitHub Actions CI

- `.github/workflows/ci.yml` — triggers on push to main and pull requests to main.
- Node 22 (LTS), yarn with cache.
- Steps: checkout → setup node → install deps (`yarn install --immutable`) → lint → build → vitest → install Playwright chromium → Playwright tests.
- Build happens once; both test types use it.

### package.json scripts

- `"test": "vitest run"` — single run for CI
- `"test:watch": "vitest"` — watch mode for local dev
- `"test:e2e": "playwright test"` — smoke tests

## Unit Tests

### `lib/__tests__/utils.test.ts` (~2 tests)

- `formatDate` returns correct format (e.g. "January 1, 2026")
- `formatDate` handles locale parameter

### `lib/__tests__/content.test.ts` (~8 tests)

- `getAllPosts` returns posts sorted by date (newest first)
- `getAllPosts` excludes drafts in production mode
- `getAllPosts` includes drafts in development mode
- `getPostBySlug` returns the correct post
- `getPostBySlug` returns undefined for non-existent slug
- `getAllTags` returns correct tag counts
- `getAllAuthors` returns all authors
- `getAuthorBySlug` returns the correct author

## Playwright Smoke Tests

### `e2e/smoke.spec.ts` (~5 tests)

- **Homepage** — loads, shows "BEYOND THE" hero text, shows 3 featured project titles (Pack It Up, Macodoro, Embed Flutter)
- **Projects page** — loads `/projects`, shows all 6 project titles, each has a status dot and category badge
- **Project detail** — loads `/projects/pack-it-up`, shows title, body text, repo link
- **Blog listing** — loads `/blog`, shows at least one post title
- **Blog post** — loads a known post slug, renders the post title and content

No interaction tests. Just page loads and content assertions. New pages (e.g. `/newsletter`, `/feed.xml`) get added to this file as they're built.

## What We're NOT Adding

- **React Testing Library / component tests** — components are thin data wrappers, Playwright already catches rendering issues
- **Snapshot tests** — brittle, low signal, annoying to update
- **Visual regression** — overkill for a solo site
- **Cross-browser testing** — chromium only, no need for Safari/Firefox on a personal site
- **Vercel preview URL testing** — deferred; local build catches the same bugs without the infra complexity

## Design Decisions

| Decision | Choice | Why |
|----------|--------|-----|
| Unit test runner | Vitest | Fast, TS-native, works with Next.js path aliases |
| E2E runner | Playwright | Modern, reliable, built-in webServer support |
| Test against real data | Yes, no mocks | Content is in the repo, tests are stable |
| Tests next to source | `lib/__tests__/` | Easy to find, follows common convention |
| E2E directory | `e2e/` | Separate from unit tests, clear purpose |
| CI platform | GitHub Actions | Code already in GitHub, free tier sufficient |
| Browser scope | Chromium only | Personal site, cross-browser not worth CI time |
| Vercel preview testing | Deferred | Too much infra complexity for the value right now |
