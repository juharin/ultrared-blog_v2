# OG Image Generation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship dynamic OG images for blog posts, the homepage, and the future `/newsletter` page, rendered on Vercel's edge runtime using `next/og`, with a bundled Space Grotesk font and a static PNG fallback.

**Architecture:** Single edge route handler at `app/og/route.tsx` dispatches on `?type=home|post|newsletter`, returns a 1200×630 PNG via `ImageResponse`. JSX templates, font loader, and size picker live in `app/og/_lib/`. Fonts colocated at `app/og/_fonts/`. Static fallback at `public/og/default.png` referenced by root-layout metadata; pages with overrides point directly at the dynamic route.

**Tech Stack:** Next.js 15 App Router, `next/og` (built-in `ImageResponse`), React 19 JSX, TypeScript, Vitest (unit), Playwright (smoke), Yarn.

**Spec:** `docs/superpowers/specs/2026-04-14-og-image-generation-design.md`

---

## File structure

**Create:**
- `app/og/route.tsx` — edge route handler, dispatch, fallback redirect
- `app/og/_lib/render.tsx` — three JSX templates (post, home, newsletter)
- `app/og/_lib/fonts.ts` — loads Space Grotesk WOFFs via `import.meta.url`
- `app/og/_lib/sizing.ts` — `pickFontSize(title)` helper
- `app/og/_lib/__tests__/sizing.test.ts` — unit test for sizing
- `app/og/_fonts/SpaceGrotesk-Light.woff` — weight 300
- `app/og/_fonts/SpaceGrotesk-Bold.woff` — weight 700
- `public/og/default.png` — static fallback, generated from `/og?type=home` (Task 7)
- `e2e/og.spec.ts` — Playwright smoke tests for the three variants

**Modify:**
- `data/siteMetadata.js` — repoint `socialBanner` to `/og/default.png`
- `app/page.tsx` — add `metadata` export overriding `openGraph.images` with `/og?type=home`
- `app/blog/[...slug]/page.tsx` — in `generateMetadata`, prepend dynamic OG URL to `ogImages` / `imageList`

---

## Task 1: Add Space Grotesk font files

**Files:**
- Create: `app/og/_fonts/SpaceGrotesk-Bold.woff`
- Create: `app/og/_fonts/SpaceGrotesk-Light.woff`

Space Grotesk is Open Font License, download from Google Fonts static files. We need weights 700 (Bold) and 300 (Light). Place them alongside the renderer so `new URL('./path', import.meta.url)` works under Next's bundler.

- [ ] **Step 1: Create the fonts directory**

Run:
```bash
mkdir -p app/og/_fonts
```

Expected: directory exists.

- [ ] **Step 2: Download both WOFFs**

Run:
```bash
curl -L -o app/og/_fonts/SpaceGrotesk-Bold.woff \
  "https://github.com/floriankarsten/space-grotesk/raw/master/fonts/ttf/SpaceGrotesk-Bold.woff"
curl -L -o app/og/_fonts/SpaceGrotesk-Light.woff \
  "https://github.com/floriankarsten/space-grotesk/raw/master/fonts/ttf/SpaceGrotesk-Light.woff"
```

Expected: both files present, each ~40-80KB. Verify with `ls -l app/og/_fonts/`.

- [ ] **Step 3: Commit the font files**

```bash
git add app/og/_fonts/
git commit -m "chore: bundle Space Grotesk WOFFs for OG rendering"
```

---

## Task 2: pickFontSize helper (TDD)

**Files:**
- Test: `app/og/_lib/__tests__/sizing.test.ts`
- Create: `app/og/_lib/sizing.ts`

The test uses a relative import (`../sizing`), so no Vitest config changes are needed. Vitest's default `include` pattern picks up `**/*.test.ts` anywhere in the repo.

- [ ] **Step 1: Write the failing test**

Create `app/og/_lib/__tests__/sizing.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { pickFontSize } from '../sizing'

describe('pickFontSize', () => {
  it('returns 88 for short titles (≤35 chars)', () => {
    expect(pickFontSize('OAuth at Scale')).toBe(88)
    expect(pickFontSize('x'.repeat(35))).toBe(88)
  })

  it('returns 68 for medium titles (36–55 chars)', () => {
    expect(pickFontSize('x'.repeat(36))).toBe(68)
    expect(pickFontSize('x'.repeat(55))).toBe(68)
  })

  it('returns 52 for long titles (≥56 chars)', () => {
    expect(pickFontSize('x'.repeat(56))).toBe(52)
    expect(pickFontSize('What I Learned Building Micro-Frontends for 100+ Developers')).toBe(52)
  })

  it('handles empty title as short', () => {
    expect(pickFontSize('')).toBe(88)
  })
})
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `yarn test app/og/_lib/__tests__/sizing.test.ts`

Expected: FAIL, "Cannot find module '../sizing'" or similar.

- [ ] **Step 3: Implement the helper**

Create `app/og/_lib/sizing.ts`:

```ts
export function pickFontSize(title: string): number {
  const n = title.length
  if (n <= 35) return 88
  if (n <= 55) return 68
  return 52
}
```

- [ ] **Step 4: Run the test and confirm it passes**

Run: `yarn test app/og/_lib/__tests__/sizing.test.ts`

Expected: 4 tests pass.

- [ ] **Step 5: Commit**

```bash
git add app/og/_lib/sizing.ts app/og/_lib/__tests__/sizing.test.ts
git commit -m "feat(og): add pickFontSize helper with tests"
```

---

## Task 3: Font loader

**Files:**
- Create: `app/og/_lib/fonts.ts`

Edge runtime can't use `fs`. Next's bundler rewrites `new URL('./file', import.meta.url)` to a static asset URL at build time, which `fetch` can retrieve at runtime.

- [ ] **Step 1: Create the font loader**

Create `app/og/_lib/fonts.ts`:

```ts
export type LoadedFont = {
  name: string
  data: ArrayBuffer
  weight: 300 | 700
  style: 'normal' | 'italic'
}

async function loadFont(url: URL): Promise<ArrayBuffer> {
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`Failed to load font at ${url.toString()}: ${res.status}`)
  }
  return res.arrayBuffer()
}

export async function loadFonts(): Promise<LoadedFont[]> {
  const [bold, light] = await Promise.all([
    loadFont(new URL('../_fonts/SpaceGrotesk-Bold.woff', import.meta.url)),
    loadFont(new URL('../_fonts/SpaceGrotesk-Light.woff', import.meta.url)),
  ])
  return [
    { name: 'Space Grotesk', data: bold, weight: 700, style: 'normal' },
    { name: 'Space Grotesk', data: light, weight: 300, style: 'normal' },
  ]
}
```

- [ ] **Step 2: Commit**

```bash
git add app/og/_lib/fonts.ts
git commit -m "feat(og): add font loader for edge runtime"
```

Note: not separately unit-tested. It's thin glue over `fetch`; end-to-end coverage comes from the Playwright smoke tests (Task 6), which will fail if font loading breaks.

---

## Task 4: JSX render templates

**Files:**
- Create: `app/og/_lib/render.tsx`

Three templates sharing layout primitives. All return a plain JSX tree that `ImageResponse` compiles to PNG. Uses inline styles (no className) because `next/og` only supports the subset of CSS that Satori does.

- [ ] **Step 1: Create render.tsx**

Create `app/og/_lib/render.tsx`:

```tsx
import type { ReactElement } from 'react'
import { pickFontSize } from './sizing'

const BG = '#000000'
const FG = '#ffffff'
const DIM = '#aaaaaa'
const GRADIENT = 'linear-gradient(90deg, #ff1744, #d500f9, #651fff)'

const PADDING = '72px 80px'
const FONT = 'Space Grotesk'

function Frame({ children }: { children: ReactElement | ReactElement[] }) {
  return (
    <div
      style={{
        width: '1200px',
        height: '630px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: PADDING,
        background: BG,
        color: FG,
        fontFamily: FONT,
        boxSizing: 'border-box',
      }}
    >
      {children}
    </div>
  )
}

function GradientLabel({ children }: { children: string }) {
  return (
    <div
      style={{
        fontSize: 20,
        fontWeight: 300,
        fontStyle: 'italic',
        letterSpacing: '0.3em',
        textTransform: 'uppercase',
        backgroundImage: GRADIENT,
        backgroundClip: 'text',
        color: 'transparent',
      }}
    >
      {children}
    </div>
  )
}

function Footer({ left, right }: { left: string; right: string }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        fontSize: 22,
        fontWeight: 300,
      }}
    >
      <span>{left}</span>
      <span style={{ fontWeight: 700, letterSpacing: '0.15em' }}>{right}</span>
    </div>
  )
}

export function renderPost(title: string): ReactElement {
  const size = pickFontSize(title)
  return (
    <Frame>
      <GradientLabel>Beyond the visible spectrum</GradientLabel>
      <div
        style={{
          display: 'flex',
          fontSize: size,
          fontWeight: 700,
          lineHeight: 1.05,
          letterSpacing: '-0.02em',
          maxWidth: 960,
        }}
      >
        {title}
      </div>
      <Footer left="juha rinne · ultrared.dev" right="ULTRARED" />
    </Frame>
  )
}

export function renderHome(): ReactElement {
  return (
    <Frame>
      <GradientLabel>juha rinne · software architect</GradientLabel>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            fontSize: 160,
            fontWeight: 700,
            letterSpacing: '0.02em',
            lineHeight: 1,
          }}
        >
          ULTRARED
        </div>
        <div
          style={{
            fontSize: 44,
            fontWeight: 300,
            fontStyle: 'italic',
            marginTop: 8,
            backgroundImage: GRADIENT,
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          beyond the visible spectrum.
        </div>
      </div>
      <Footer left="software, projects, writing" right="ultrared.dev" />
    </Frame>
  )
}

export function renderNewsletter(): ReactElement {
  return (
    <Frame>
      <GradientLabel>Beyond the visible spectrum</GradientLabel>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            fontSize: 108,
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: '-0.02em',
          }}
        >
          Ultrared Newsletter
        </div>
        <div
          style={{
            fontSize: 28,
            fontWeight: 300,
            color: DIM,
            marginTop: 16,
            maxWidth: 900,
            lineHeight: 1.3,
            display: 'flex',
          }}
        >
          Frontend at scale, mobile in the enterprise, AI for developers — from a Nordic software architect.
        </div>
      </div>
      <Footer left="juha rinne · ultrared.dev/newsletter" right="ULTRARED" />
    </Frame>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add app/og/_lib/render.tsx
git commit -m "feat(og): add JSX templates for post/home/newsletter"
```

Note: render templates aren't unit-tested directly. Their output is a rendered PNG, covered end-to-end by the Playwright smoke tests in Task 6.

---

## Task 5: Edge route handler with fallback

**Files:**
- Create: `app/og/route.tsx`

- [ ] **Step 1: Create the route handler**

Create `app/og/route.tsx`:

```tsx
import { ImageResponse } from 'next/og'
import { NextResponse } from 'next/server'
import { loadFonts } from './_lib/fonts'
import { renderHome, renderNewsletter, renderPost } from './_lib/render'
import siteMetadata from '@/data/siteMetadata'

export const runtime = 'edge'

const FALLBACK_PATH = '/og/default.png'

function fallback(baseUrl: string) {
  const target = new URL(FALLBACK_PATH, baseUrl)
  return NextResponse.redirect(target, 302)
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const type = url.searchParams.get('type') ?? 'home'
    const title = url.searchParams.get('title') ?? ''

    let element
    switch (type) {
      case 'post':
        if (!title) return fallback(siteMetadata.siteUrl)
        element = renderPost(title)
        break
      case 'newsletter':
        element = renderNewsletter()
        break
      case 'home':
        element = renderHome()
        break
      default:
        return fallback(siteMetadata.siteUrl)
    }

    const fonts = await loadFonts()
    return new ImageResponse(element, {
      width: 1200,
      height: 630,
      fonts,
      headers: {
        'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
      },
    })
  } catch (err) {
    console.error('OG render failed:', err)
    return fallback(siteMetadata.siteUrl)
  }
}
```

- [ ] **Step 2: Build and start dev server to smoke test manually**

Run:
```bash
yarn dev
```

In another terminal, curl each variant:
```bash
curl -I "http://localhost:3000/og?type=home"
curl -I "http://localhost:3000/og?type=newsletter"
curl -I "http://localhost:3000/og?type=post&title=Hello%20World"
```

Expected: each returns `HTTP/1.1 200 OK` with `content-type: image/png`. Stop the dev server.

- [ ] **Step 3: Visually verify one image**

Open `http://localhost:3000/og?type=post&title=Testing%20OG%20Rendering` in a browser while the dev server is running. Confirm the PNG displays with the expected brutalist design (black bg, spectrum label, heavy title). Stop the dev server.

- [ ] **Step 4: Commit**

```bash
git add app/og/route.tsx
git commit -m "feat(og): add edge route handler with fallback redirect"
```

---

## Task 6: Playwright smoke tests

**Files:**
- Create: `e2e/og.spec.ts`

- [ ] **Step 1: Write the test file**

Create `e2e/og.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test.describe('OG images', () => {
  test('home variant returns a PNG', async ({ request }) => {
    const response = await request.get('/og?type=home')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('image/png')
    const body = await response.body()
    expect(body.length).toBeGreaterThan(10_000)
  })

  test('newsletter variant returns a PNG', async ({ request }) => {
    const response = await request.get('/og?type=newsletter')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('image/png')
    const body = await response.body()
    expect(body.length).toBeGreaterThan(10_000)
  })

  test('post variant returns a PNG for a given title', async ({ request }) => {
    const response = await request.get('/og?type=post&title=Test%20Post')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('image/png')
    const body = await response.body()
    expect(body.length).toBeGreaterThan(10_000)
  })

  test('post variant without title redirects to fallback', async ({ request }) => {
    const response = await request.get('/og?type=post', { maxRedirects: 0 })
    expect(response.status()).toBe(302)
    expect(response.headers()['location']).toContain('/og/default.png')
  })

  test('unknown type redirects to fallback', async ({ request }) => {
    const response = await request.get('/og?type=bogus', { maxRedirects: 0 })
    expect(response.status()).toBe(302)
    expect(response.headers()['location']).toContain('/og/default.png')
  })
})
```

- [ ] **Step 2: Build and run the tests**

Run:
```bash
yarn build
yarn test:e2e e2e/og.spec.ts
```

Expected: 5 tests pass. Note: the last two (fallback cases) will 302 to `/og/default.png`, but the file does not yet exist — the redirect status is what we assert, not the final response. The `default.png` is created in Task 7.

- [ ] **Step 3: Commit**

```bash
git add e2e/og.spec.ts
git commit -m "test(og): add Playwright smoke tests for edge handler"
```

---

## Task 7: Generate static fallback PNG

**Files:**
- Create: `public/og/default.png`

The fallback is a pre-rendered copy of the home variant, saved as a static file so crawlers get a usable image even if the edge handler fails.

- [ ] **Step 1: Start the dev server**

Run:
```bash
yarn dev
```

Leave it running.

- [ ] **Step 2: Save the home OG response as default.png**

In another terminal:

```bash
mkdir -p public/og
curl -L "http://localhost:3000/og?type=home" -o public/og/default.png
```

Expected: `public/og/default.png` exists. Verify size:
```bash
ls -l public/og/default.png
```

Expected: file size > 10KB.

- [ ] **Step 3: Visually verify the PNG**

Open `public/og/default.png` in an image viewer. Confirm it matches the home variant (ULTRARED wordmark, gradient tagline).

Stop the dev server.

- [ ] **Step 4: Commit**

```bash
git add public/og/default.png
git commit -m "chore(og): add pre-rendered home variant as static fallback"
```

---

## Task 8: Wire metadata (site-wide default + homepage + blog)

**Files:**
- Modify: `data/siteMetadata.js`
- Modify: `app/page.tsx`
- Modify: `app/blog/[...slug]/page.tsx`

### Step 1: Repoint siteMetadata.socialBanner

- [ ] **Open `data/siteMetadata.js` and change:**

```js
socialBanner: '/static/images/twitter-card.png',
```

to:

```js
socialBanner: '/og/default.png',
```

Why: root layout's metadata references `siteMetadata.socialBanner` for both `openGraph.images` and `twitter.images`. Updating this one value propagates the fallback to every page that doesn't override.

### Step 2: Add metadata override to homepage

- [ ] **Replace the contents of `app/page.tsx` with:**

```tsx
import type { Metadata } from 'next'
import Hero from './Hero'
import siteMetadata from '@/data/siteMetadata'

export const metadata: Metadata = {
  openGraph: {
    images: [`${siteMetadata.siteUrl}/og?type=home`],
  },
  twitter: {
    images: [`${siteMetadata.siteUrl}/og?type=home`],
  },
}

export default function Page() {
  return <Hero />
}
```

Why: the homepage's OG should be the live-rendered home variant, not the static fallback. `siteMetadata.siteUrl` is already the canonical base.

### Step 3: Wire blog post metadata to the dynamic OG

- [ ] **In `app/blog/[...slug]/page.tsx`, replace the `imageList` / `ogImages` block (lines ~49-55) with:**

```tsx
  const dynamicOg = `${siteMetadata.siteUrl.replace(/\/+$/, '')}/og?type=post&title=${encodeURIComponent(post.title)}`
  let imageList: string[] = [dynamicOg]
  if (post.images) {
    imageList = typeof post.images === 'string' ? [post.images] : post.images
  }
  const ogImages = imageList.map((img) => ({
    url: img.startsWith('http') ? img : siteMetadata.siteUrl + img,
  }))
```

Why: posts that explicitly set `images:` in frontmatter keep that override (useful for posts with a hero image worth sharing). Posts without get the dynamic OG URL. Trimming trailing slashes on `siteUrl` avoids double-slash URLs.

### Step 4: Build and verify metadata

- [ ] **Run a production build:**

```bash
yarn build
```

Expected: build succeeds with no TypeScript errors.

- [ ] **Start the prod server and inspect metadata:**

```bash
yarn serve
```

In another terminal:

```bash
curl -s http://localhost:3000/ | grep -E 'og:image|twitter:image' | head -5
```

Expected output includes `content="https://ultrared-blog-v2.vercel.app/og?type=home"` (or whatever `siteUrl` is).

Pick any published post and check its metadata:

```bash
curl -s http://localhost:3000/blog/<some-slug> | grep -E 'og:image|twitter:image' | head -5
```

Expected: contains `/og?type=post&title=...` URL with the post's title encoded.

Stop the server.

### Step 5: Commit

- [ ] **Commit:**

```bash
git add data/siteMetadata.js app/page.tsx app/blog/[...slug]/page.tsx
git commit -m "feat(og): wire dynamic OG images in page metadata"
```

---

## Task 9: Cleanup stale references + full verification

**Files:**
- Delete: `public/static/images/twitter-card.png` (if unreferenced)
- Verify: no lingering `twitter-card.png` references

- [ ] **Step 1: Search for any remaining references to twitter-card.png**

Run:
```bash
grep -rn "twitter-card.png" --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.git --exclude-dir=.claude .
```

Expected: no results. If any appear outside `public/static/images/`, update them to `/og/default.png`.

- [ ] **Step 2: Delete the stale static banner**

If Step 1 shows no references:

```bash
git rm public/static/images/twitter-card.png
```

- [ ] **Step 3: Run full test suite**

```bash
yarn test
yarn build
yarn test:e2e
```

Expected: all unit tests pass, build succeeds, all Playwright tests (including the 5 new OG tests) pass.

- [ ] **Step 4: Lint**

```bash
yarn lint
```

Expected: no errors.

- [ ] **Step 5: Commit cleanup**

```bash
git add -A
git commit -m "chore(og): remove stale twitter-card.png"
```

---

## Implementation notes

### Order

Tasks are sequential — later tasks depend on earlier ones:
- Task 7 (generate default.png) needs Tasks 1-5 (route handler working)
- Task 8 (metadata wiring) needs Task 7 (default.png exists)
- Task 9 (cleanup + verification) is the final gate

### What's not tested

- The rendered *visual* output isn't pixel-compared against a reference. Satori's layout engine is deterministic given the same inputs, but visual regressions are caught by the manual Bluesky/LinkedIn checks during rollout (see spec "Success criteria").
- Font loading isn't unit-tested; if fonts fail to load, the Playwright smoke tests 302 to fallback, which is itself caught by the body-length > 10KB assertion failing. (The fallback PNG is smaller than live renders — adjust the threshold if it becomes flaky.)

### Edge runtime caveats

- `next/og` JSX accepts only the CSS subset Satori supports: flexbox layout, basic typography, linear gradients, no grid. The templates in Task 4 are already compliant.
- `display: 'flex'` must be set on any element that contains multiple children in Satori. The templates set it explicitly where needed.
- `runtime: 'edge'` means no `fs` or `path` — font loading uses `fetch(new URL(...))` which Next's bundler rewrites to a static asset.

### Deferred

Per the spec, out of scope for this plan:
- `/newsletter` page itself (only its OG variant is ready)
- Project, about, and tag page OG variants (they inherit `/og/default.png`)
- Automated regeneration of `default.png` on homepage redesign
