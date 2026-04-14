# Newsletter Page and CTA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the `/newsletter` landing page, a reusable signup form component, a Next.js API route that forwards subscriptions to Buttondown with source tags, and CTA placements on the homepage and at the bottom of every blog post.

**Architecture:** Client form POSTs JSON to a Next.js route handler (edge runtime). The handler validates input, applies in-memory per-IP rate limiting, and forwards to the Buttondown API with a `source:*` tag. Double opt-in is enabled in the Buttondown dashboard — not a per-request flag. The same `<NewsletterForm>` component is reused on the landing page, homepage (via `<NewsletterCTA>`), and inside all three post layouts.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Tailwind 4, Vitest, Playwright, Buttondown API v1.

**Spec:** `docs/superpowers/specs/2026-04-14-newsletter-page-and-cta-design.md`

---

## File Structure

**Create:**
- `app/api/newsletter/subscribe/route.ts` — edge route handler
- `app/api/newsletter/subscribe/route.test.ts` — Vitest unit tests for the handler
- `app/newsletter/page.tsx` — `/newsletter` landing page
- `components/NewsletterForm.tsx` — client form (state machine)
- `components/NewsletterCTA.tsx` — server wrapper (heading + blurb + form)
- `e2e/newsletter.spec.ts` — Playwright smoke tests

**Modify:**
- `data/headerNavLinks.ts` — add Newsletter entry
- `components/MDXComponents.tsx` — replace the `BlogNewsletterForm` stub with a real export
- `layouts/PostLayout.tsx` — render `<NewsletterCTA source="post" />` at bottom
- `layouts/PostSimple.tsx` — render `<NewsletterCTA source="post" />` at bottom
- `layouts/PostBanner.tsx` — render `<NewsletterCTA source="post" />` at bottom
- `app/page.tsx` — render `<NewsletterCTA source="homepage" />` below `<Hero />`

---

## Task 1: API route — subscribe handler (TDD)

**Files:**
- Create: `app/api/newsletter/subscribe/route.ts`
- Create: `app/api/newsletter/subscribe/route.test.ts`

- [ ] **Step 1: Write the full failing test suite**

Create `app/api/newsletter/subscribe/route.test.ts`:

```ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

function makeRequest(body: unknown, headers: Record<string, string> = {}) {
  return new Request('http://localhost/api/newsletter/subscribe', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

async function loadRoute() {
  vi.resetModules()
  process.env.BUTTONDOWN_API_KEY = 'test-key'
  const mod = await import('./route')
  mod.__resetRateLimiter()
  return mod
}

describe('POST /api/newsletter/subscribe', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    delete process.env.BUTTONDOWN_API_KEY
  })

  it('returns 200 and calls Buttondown for valid email + source', async () => {
    const { POST } = await loadRoute()
    ;(globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(null, { status: 201 })
    )
    const res = await POST(makeRequest({ email: 'foo@example.com', source: 'post' }))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true })
    const calls = (globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mock.calls
    expect(calls).toHaveLength(1)
    const [url, init] = calls[0]
    expect(url).toBe('https://api.buttondown.email/v1/subscribers')
    expect(init.headers.Authorization).toBe('Token test-key')
    expect(JSON.parse(init.body)).toEqual({
      email_address: 'foo@example.com',
      tags: ['source:post'],
    })
  })

  it('returns 400 for invalid email without calling Buttondown', async () => {
    const { POST } = await loadRoute()
    const res = await POST(makeRequest({ email: 'not-an-email', source: 'post' }))
    expect(res.status).toBe(400)
    expect(globalThis.fetch).not.toHaveBeenCalled()
  })

  it('returns 400 for invalid source', async () => {
    const { POST } = await loadRoute()
    const res = await POST(makeRequest({ email: 'foo@example.com', source: 'bogus' }))
    expect(res.status).toBe(400)
    expect(globalThis.fetch).not.toHaveBeenCalled()
  })

  it('returns 400 for malformed JSON body', async () => {
    const { POST } = await loadRoute()
    const res = await POST(makeRequest('not-json{'))
    expect(res.status).toBe(400)
    expect(globalThis.fetch).not.toHaveBeenCalled()
  })

  it('flattens "already subscribed" to 200 alreadySubscribed:true', async () => {
    const { POST } = await loadRoute()
    ;(globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response('{"detail":"Email already subscribed"}', { status: 400 })
    )
    const res = await POST(makeRequest({ email: 'dup@example.com', source: 'homepage' }))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, alreadySubscribed: true })
  })

  it('returns 400 for other Buttondown 400 responses', async () => {
    const { POST } = await loadRoute()
    ;(globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response('{"detail":"Some other validation failure"}', { status: 400 })
    )
    const res = await POST(
      makeRequest({ email: 'foo@example.com', source: 'newsletter-page' })
    )
    expect(res.status).toBe(400)
  })

  it('returns 502 on Buttondown 5xx', async () => {
    const { POST } = await loadRoute()
    ;(globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response('', { status: 503 })
    )
    const res = await POST(makeRequest({ email: 'foo@example.com', source: 'post' }))
    expect(res.status).toBe(502)
  })

  it('returns 502 when fetch throws', async () => {
    const { POST } = await loadRoute()
    ;(globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mockRejectedValue(
      new Error('network down')
    )
    const res = await POST(makeRequest({ email: 'foo@example.com', source: 'post' }))
    expect(res.status).toBe(502)
  })

  it('returns 500 when BUTTONDOWN_API_KEY is missing', async () => {
    vi.resetModules()
    delete process.env.BUTTONDOWN_API_KEY
    const { POST } = await import('./route')
    const res = await POST(makeRequest({ email: 'foo@example.com', source: 'post' }))
    expect(res.status).toBe(500)
    expect(globalThis.fetch).not.toHaveBeenCalled()
  })

  it('rate limits after 5 requests from same IP', async () => {
    const { POST } = await loadRoute()
    ;(globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(null, { status: 201 })
    )
    const headers = { 'x-forwarded-for': '1.2.3.4' }
    for (let i = 0; i < 5; i++) {
      const r = await POST(makeRequest({ email: `a${i}@e.com`, source: 'post' }, headers))
      expect(r.status).toBe(200)
    }
    const r6 = await POST(makeRequest({ email: 'a6@e.com', source: 'post' }, headers))
    expect(r6.status).toBe(429)
  })

  it('does not rate limit distinct IPs', async () => {
    const { POST } = await loadRoute()
    ;(globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(null, { status: 201 })
    )
    for (let i = 0; i < 5; i++) {
      await POST(
        makeRequest({ email: `a${i}@e.com`, source: 'post' }, { 'x-forwarded-for': '1.2.3.4' })
      )
    }
    const r = await POST(
      makeRequest({ email: 'b@e.com', source: 'post' }, { 'x-forwarded-for': '5.6.7.8' })
    )
    expect(r.status).toBe(200)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `yarn test app/api/newsletter/subscribe/route.test.ts`
Expected: FAIL — module `./route` does not exist.

- [ ] **Step 3: Implement the route handler**

Create `app/api/newsletter/subscribe/route.ts`:

```ts
export const runtime = 'edge'

const VALID_SOURCES = ['post', 'homepage', 'newsletter-page'] as const
type Source = (typeof VALID_SOURCES)[number]

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
type Bucket = { count: number; resetAt: number }
const buckets = new Map<string, Bucket>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const bucket = buckets.get(ip)
  if (!bucket || bucket.resetAt < now) {
    buckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return true
  }
  if (bucket.count >= RATE_LIMIT_MAX) return false
  bucket.count++
  return true
}

export function __resetRateLimiter(): void {
  buckets.clear()
}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

export async function POST(req: Request): Promise<Response> {
  const apiKey = process.env.BUTTONDOWN_API_KEY
  if (!apiKey) {
    console.error('BUTTONDOWN_API_KEY is not set')
    return json(500, { ok: false, error: 'Server misconfigured' })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return json(400, { ok: false, error: 'Invalid JSON' })
  }

  const { email, source } = (body ?? {}) as { email?: unknown; source?: unknown }

  if (typeof email !== 'string' || !EMAIL_RE.test(email)) {
    return json(400, { ok: false, error: 'Invalid email' })
  }
  if (typeof source !== 'string' || !VALID_SOURCES.includes(source as Source)) {
    return json(400, { ok: false, error: 'Invalid source' })
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  if (!checkRateLimit(ip)) {
    return json(429, { ok: false, error: 'Rate limited' })
  }

  let resp: Response
  try {
    resp = await fetch('https://api.buttondown.email/v1/subscribers', {
      method: 'POST',
      headers: {
        Authorization: `Token ${apiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        email_address: email,
        tags: [`source:${source}`],
      }),
    })
  } catch (err) {
    console.error('Buttondown fetch failed', err)
    return json(502, { ok: false, error: 'Try again' })
  }

  if (resp.status === 201) {
    return json(200, { ok: true })
  }

  if (resp.status === 400) {
    const text = await resp.text().catch(() => '')
    if (/already subscribed|exists/i.test(text)) {
      return json(200, { ok: true, alreadySubscribed: true })
    }
    return json(400, { ok: false, error: 'Invalid email' })
  }

  console.error('Buttondown returned non-success status', resp.status)
  return json(502, { ok: false, error: 'Try again' })
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `yarn test app/api/newsletter/subscribe/route.test.ts`
Expected: PASS — all 11 tests green.

- [ ] **Step 5: Commit**

```bash
git add app/api/newsletter/subscribe/route.ts app/api/newsletter/subscribe/route.test.ts
git commit -m "feat(newsletter): add Buttondown subscribe API route"
```

---

## Task 2: NewsletterForm client component

**Files:**
- Create: `components/NewsletterForm.tsx`

- [ ] **Step 1: Implement the form component**

Create `components/NewsletterForm.tsx`:

```tsx
'use client'

import { useState } from 'react'

type Source = 'post' | 'homepage' | 'newsletter-page'
type Status = 'idle' | 'submitting' | 'success' | 'error'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface Props {
  source: Source
}

declare global {
  interface Window {
    umami?: { track: (event: string, data?: Record<string, unknown>) => void }
  }
}

export default function NewsletterForm({ source }: Props) {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<string | null>(null)
  const [alreadySubscribed, setAlreadySubscribed] = useState(false)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!EMAIL_RE.test(email)) {
      setError('Please enter a valid email.')
      return
    }
    setStatus('submitting')
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, source }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean
        alreadySubscribed?: boolean
        error?: string
      }
      if (res.ok && data.ok) {
        setAlreadySubscribed(Boolean(data.alreadySubscribed))
        setStatus('success')
        if (typeof window !== 'undefined' && typeof window.umami?.track === 'function') {
          window.umami.track('newsletter-signup', { source })
        }
        return
      }
      if (res.status === 429) {
        setError('Too many attempts. Try again in a few minutes.')
      } else if (res.status === 400) {
        setError('Please enter a valid email.')
      } else {
        setError('Something went wrong. Try again in a moment.')
      }
      setStatus('error')
    } catch {
      setError('Something went wrong. Try again in a moment.')
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <p
        role="status"
        aria-live="polite"
        className="font-mono text-sm text-neutral-600 dark:text-neutral-400"
      >
        {alreadySubscribed
          ? "You're already subscribed — thanks!"
          : '✓ Check your inbox to confirm your subscription.'}
      </p>
    )
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-2 sm:flex-row" noValidate>
      <label htmlFor={`newsletter-email-${source}`} className="sr-only">
        Email address
      </label>
      <input
        id={`newsletter-email-${source}`}
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={status === 'submitting'}
        placeholder="you@example.com"
        className="flex-1 border border-neutral-300 bg-white px-4 py-2 font-mono text-sm text-black placeholder:text-neutral-400 focus:border-black focus:outline-none disabled:opacity-50 dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
      />
      <button
        type="submit"
        disabled={status === 'submitting'}
        className="border border-black bg-black px-6 py-2 font-mono text-xs font-medium tracking-widest text-white uppercase transition-colors hover:bg-white hover:text-black disabled:opacity-50 dark:border-white dark:bg-white dark:text-black dark:hover:bg-black dark:hover:text-white"
      >
        {status === 'submitting' ? 'Subscribing…' : 'Subscribe'}
      </button>
      {error && (
        <p role="alert" className="font-mono text-xs text-red-600 sm:basis-full dark:text-red-400">
          {error}
        </p>
      )}
    </form>
  )
}
```

- [ ] **Step 2: Confirm the project still builds**

Run: `yarn lint && yarn build`
Expected: both succeed. No TS or ESLint errors.

- [ ] **Step 3: Commit**

```bash
git add components/NewsletterForm.tsx
git commit -m "feat(newsletter): add NewsletterForm client component"
```

---

## Task 3: NewsletterCTA server wrapper

**Files:**
- Create: `components/NewsletterCTA.tsx`

- [ ] **Step 1: Implement the wrapper**

Create `components/NewsletterCTA.tsx`:

```tsx
import NewsletterForm from './NewsletterForm'

type Source = 'post' | 'homepage' | 'newsletter-page'

interface Props {
  source: Source
}

export default function NewsletterCTA({ source }: Props) {
  return (
    <section
      aria-label="Newsletter signup"
      className="mt-12 border-t border-neutral-200 pt-10 dark:border-neutral-800"
    >
      <p className="font-mono text-xs tracking-widest text-neutral-400 uppercase dark:text-neutral-600">
        // ultrared newsletter
      </p>
      <h2 className="mt-2 text-2xl font-black tracking-tighter text-black sm:text-3xl dark:text-white">
        Essays on frontend at scale, mobile, and AI tooling.
      </h2>
      <p className="mt-2 max-w-xl font-mono text-sm text-neutral-500">
        One email when a new post goes out. No spam. Unsubscribe any time.
      </p>
      <div className="mt-6 max-w-xl">
        <NewsletterForm source={source} />
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Confirm build still passes**

Run: `yarn build`
Expected: success.

- [ ] **Step 3: Commit**

```bash
git add components/NewsletterCTA.tsx
git commit -m "feat(newsletter): add NewsletterCTA wrapper"
```

---

## Task 4: `/newsletter` landing page

**Files:**
- Create: `app/newsletter/page.tsx`

- [ ] **Step 1: Implement the landing page**

Create `app/newsletter/page.tsx`:

```tsx
import type { Metadata } from 'next'
import Link from '@/components/Link'
import NewsletterForm from '@/components/NewsletterForm'
import { getAllPosts } from '@/lib/content'
import siteMetadata from '@/data/siteMetadata'

const ogUrl = `${siteMetadata.siteUrl}/og?type=newsletter`

export const metadata: Metadata = {
  title: 'Ultrared Newsletter',
  description:
    'Essays on frontend at scale, mobile, AI tooling, and building in public — by Juha Rinne.',
  openGraph: {
    title: 'Ultrared Newsletter',
    description:
      'Essays on frontend at scale, mobile, AI tooling, and building in public — by Juha Rinne.',
    url: `${siteMetadata.siteUrl}/newsletter`,
    images: [ogUrl],
  },
  twitter: {
    title: 'Ultrared Newsletter',
    description:
      'Essays on frontend at scale, mobile, AI tooling, and building in public — by Juha Rinne.',
    images: [ogUrl],
  },
}

const pillars = [
  {
    title: 'Frontend at Scale',
    body: 'Micro-frontends, design systems, and what actually governs 100+ developers.',
  },
  {
    title: 'Mobile & Cross-Platform',
    body: 'Flutter in the enterprise, platform decisions, and honest tradeoffs.',
  },
  {
    title: 'AI for Developers',
    body: 'Local LLMs, Cursor, Copilot, Claude Code — what helps, what hurts.',
  },
  {
    title: 'Building in Public',
    body: 'The FitCore journey and lessons from shipping as a solo founder.',
  },
  {
    title: 'Nordic Tech Scene',
    body: 'A perspective from Finland that most global writers never bring.',
  },
]

export default function NewsletterPage() {
  const recentPosts = getAllPosts().slice(0, 3)

  return (
    <div className="pt-12 pb-16">
      {/* Hero */}
      <section>
        <p className="font-mono text-xs tracking-widest text-neutral-400 uppercase dark:text-neutral-600">
          // ultrared newsletter
        </p>
        <h1 className="mt-4 text-5xl leading-[0.95] font-black tracking-tighter text-black sm:text-6xl lg:text-7xl dark:text-white">
          Essays on frontend at scale, mobile, and AI tooling.
        </h1>
        <p className="mt-6 max-w-2xl font-mono text-base text-neutral-500">
          One email when a new post goes out. No spam. Unsubscribe any time.
        </p>
        <div className="mt-8 max-w-xl">
          <NewsletterForm source="newsletter-page" />
        </div>
      </section>

      {/* Content pillars */}
      <section className="mt-20 border-t border-neutral-200 pt-10 dark:border-neutral-800">
        <h2 className="text-2xl font-black tracking-tighter text-black sm:text-3xl dark:text-white">
          What you'll get
        </h2>
        <ul className="mt-6 grid grid-cols-1 gap-px bg-neutral-200 sm:grid-cols-2 dark:bg-neutral-800">
          {pillars.map((p) => (
            <li key={p.title} className="bg-[#fafafa] p-6 dark:bg-black">
              <h3 className="text-sm font-bold text-black dark:text-white">{p.title}</h3>
              <p className="mt-2 font-mono text-xs text-neutral-500">{p.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Who it's for */}
      <section className="mt-20 border-t border-neutral-200 pt-10 dark:border-neutral-800">
        <h2 className="text-2xl font-black tracking-tighter text-black sm:text-3xl dark:text-white">
          Who this is for
        </h2>
        <p className="mt-4 max-w-2xl font-mono text-sm text-neutral-500">
          Engineering leaders, staff-plus engineers, and founders who ship software for a living.
          If you care about scale, taste, and the boring parts nobody posts about on LinkedIn,
          you'll get something out of this.
        </p>
      </section>

      {/* Recent posts */}
      {recentPosts.length > 0 && (
        <section className="mt-20 border-t border-neutral-200 pt-10 dark:border-neutral-800">
          <h2 className="text-2xl font-black tracking-tighter text-black sm:text-3xl dark:text-white">
            Recent posts
          </h2>
          <ul className="mt-6 space-y-4">
            {recentPosts.map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/${post.path}`}
                  className="block text-black hover:underline dark:text-white"
                >
                  <p className="font-mono text-xs text-neutral-400 dark:text-neutral-600">
                    {new Date(post.date).toLocaleDateString(siteMetadata.locale, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                  <p className="mt-1 text-base font-bold">{post.title}</p>
                  {post.summary && (
                    <p className="mt-1 font-mono text-xs text-neutral-500">{post.summary}</p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Repeat signup */}
      <section className="mt-20 border-t border-neutral-200 pt-10 dark:border-neutral-800">
        <h2 className="text-2xl font-black tracking-tighter text-black sm:text-3xl dark:text-white">
          Still reading? Join in.
        </h2>
        <div className="mt-6 max-w-xl">
          <NewsletterForm source="newsletter-page" />
        </div>
      </section>
    </div>
  )
}
```

- [ ] **Step 2: Start the dev server and verify the page renders**

Run: `yarn dev`
Open `http://localhost:3000/newsletter` in a browser.
Expected: H1 visible; content pillars section lists 5 items; recent posts section renders with draft posts visible (dev shows drafts per `getAllPosts` logic); form is visible; submitting renders an error (API key not set in dev — acceptable).

Stop the dev server (Ctrl-C).

- [ ] **Step 3: Commit**

```bash
git add app/newsletter/page.tsx
git commit -m "feat(newsletter): add /newsletter landing page"
```

---

## Task 5: Add Newsletter link to header nav

**Files:**
- Modify: `data/headerNavLinks.ts`

- [ ] **Step 1: Add the newsletter link**

Replace the contents of `data/headerNavLinks.ts` with:

```ts
const headerNavLinks = [
  { href: '/projects', title: 'Projects', short: 'PRJ' },
  { href: '/blog', title: 'Blog', short: 'LOG' },
  { href: '/newsletter', title: 'Newsletter', short: 'SUB' },
  { href: '/about', title: 'About', short: 'ABT' },
]

export default headerNavLinks
```

- [ ] **Step 2: Verify header renders**

Run: `yarn dev`, open `http://localhost:3000/`.
Expected: header shows PRJ · LOG · SUB · ABT. SUB links to `/newsletter`.

Stop the dev server.

- [ ] **Step 3: Commit**

```bash
git add data/headerNavLinks.ts
git commit -m "feat(newsletter): add Newsletter link to header nav"
```

---

## Task 6: Render CTA at the bottom of all post layouts

**Files:**
- Modify: `layouts/PostLayout.tsx`
- Modify: `layouts/PostSimple.tsx`
- Modify: `layouts/PostBanner.tsx`

- [ ] **Step 1: Modify `layouts/PostLayout.tsx`**

Add import after the existing imports:

```tsx
import NewsletterCTA from '@/components/NewsletterCTA'
```

Insert `<NewsletterCTA source="post" />` after the `</div>` that closes the `prose` content wrapper and before the `<footer>`. The relevant section should read:

```tsx
      {/* Content */}
      <div className="prose prose-lg dark:prose-invert max-w-none">{children}</div>

      <NewsletterCTA source="post" />

      {/* Navigation */}
      <footer className="mt-12 border-t border-neutral-200 pt-6 dark:border-neutral-800">
```

- [ ] **Step 2: Modify `layouts/PostSimple.tsx`**

Add import after the existing imports:

```tsx
import NewsletterCTA from '@/components/NewsletterCTA'
```

Insert the CTA between the content and the navigation footer, same as in Step 1:

```tsx
      {/* Content */}
      <div className="prose prose-lg dark:prose-invert max-w-none">{children}</div>

      <NewsletterCTA source="post" />

      {/* Navigation */}
      <footer className="mt-12 border-t border-neutral-200 pt-6 dark:border-neutral-800">
```

- [ ] **Step 3: Modify `layouts/PostBanner.tsx`**

Add import after the existing imports:

```tsx
import NewsletterCTA from '@/components/NewsletterCTA'
```

Insert the CTA between the `prose` content and the `<footer>`:

```tsx
      <div className="prose prose-lg dark:prose-invert mt-8 max-w-none">{children}</div>
      <NewsletterCTA source="post" />
      <footer className="mt-12 border-t border-neutral-200 pt-6 dark:border-neutral-800">
```

- [ ] **Step 4: Verify posts render**

Run: `yarn dev`, open `http://localhost:3000/blog/release-of-tailwind-nextjs-starter-blog-v2.0`.
Expected: newsletter CTA appears under the post content, above the prev/next navigation. Heading reads "Essays on frontend at scale, mobile, and AI tooling."

Stop the dev server.

- [ ] **Step 5: Commit**

```bash
git add layouts/PostLayout.tsx layouts/PostSimple.tsx layouts/PostBanner.tsx
git commit -m "feat(newsletter): add CTA to all post layouts"
```

---

## Task 7: Render CTA on homepage below Hero

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Add the CTA below the Hero**

Replace the contents of `app/page.tsx` with:

```tsx
import type { Metadata } from 'next'
import Hero from './Hero'
import NewsletterCTA from '@/components/NewsletterCTA'
import siteMetadata from '@/data/siteMetadata'

const ogUrl = `${siteMetadata.siteUrl}/og?type=home`

export const metadata: Metadata = {
  openGraph: {
    images: [ogUrl],
  },
  twitter: {
    images: [ogUrl],
  },
}

export default function Page() {
  return (
    <>
      <Hero />
      <NewsletterCTA source="homepage" />
    </>
  )
}
```

- [ ] **Step 2: Verify homepage renders**

Run: `yarn dev`, open `http://localhost:3000/`.
Expected: Hero renders as before; newsletter CTA appears below the featured projects grid.

Stop the dev server.

- [ ] **Step 3: Commit**

```bash
git add app/page.tsx
git commit -m "feat(newsletter): add CTA below homepage Hero"
```

---

## Task 8: Replace `BlogNewsletterForm` MDX stub

**Files:**
- Modify: `components/MDXComponents.tsx`

- [ ] **Step 1: Wire the real component in for MDX use**

Replace the contents of `components/MDXComponents.tsx` with:

```tsx
import type { MDXComponents } from 'mdx/types'
import Image from './Image'
import CustomLink from './Link'
import NewsletterCTA from './NewsletterCTA'
import TableWrapper from './TableWrapper'

function Pre({ children, ...props }: React.HTMLAttributes<HTMLPreElement>) {
  return <pre {...props}>{children}</pre>
}

function TOCInline() {
  return null
}

function BlogNewsletterForm() {
  return <NewsletterCTA source="post" />
}

export const components: MDXComponents = {
  Image,
  TOCInline,
  a: CustomLink,
  pre: Pre,
  table: TableWrapper,
  BlogNewsletterForm,
}
```

- [ ] **Step 2: Confirm build still succeeds**

Run: `yarn build`
Expected: success.

- [ ] **Step 3: Commit**

```bash
git add components/MDXComponents.tsx
git commit -m "feat(newsletter): wire BlogNewsletterForm MDX shortcode to NewsletterCTA"
```

---

## Task 9: Playwright smoke tests

**Files:**
- Create: `e2e/newsletter.spec.ts`

- [ ] **Step 1: Write the smoke tests**

Create `e2e/newsletter.spec.ts`:

```ts
import { test, expect } from '@playwright/test'

test.describe('Newsletter page', () => {
  test('renders hero, pillars, and form', async ({ page }) => {
    await page.goto('/newsletter')
    await expect(page.locator('h1')).toContainText('Essays on frontend at scale')

    const body = await page.textContent('body')
    expect(body).toContain('Frontend at Scale')
    expect(body).toContain('Mobile & Cross-Platform')
    expect(body).toContain('AI for Developers')
    expect(body).toContain('Building in Public')
    expect(body).toContain('Nordic Tech Scene')

    await expect(page.locator('input[type="email"]').first()).toBeVisible()
  })
})

test.describe('Header navigation', () => {
  test('Newsletter link resolves to /newsletter', async ({ page }) => {
    await page.goto('/')
    const link = page.locator('header a[href="/newsletter"]').first()
    await expect(link).toBeVisible()
    await link.click()
    await expect(page).toHaveURL(/\/newsletter$/)
  })
})

test.describe('Homepage CTA', () => {
  test('renders newsletter CTA below Hero', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('region', { name: /newsletter signup/i })).toBeVisible()
    await expect(page.locator('input[type="email"]').first()).toBeVisible()
  })
})

test.describe('Blog post CTA', () => {
  test('renders newsletter CTA at the bottom of a post', async ({ page }) => {
    await page.goto('/blog/release-of-tailwind-nextjs-starter-blog-v2.0')
    const cta = page.getByRole('region', { name: /newsletter signup/i })
    await expect(cta).toBeVisible()
    await expect(cta.locator('input[type="email"]')).toBeVisible()
  })
})

test.describe('Newsletter form submission', () => {
  test('invalid email shows inline error without hitting the API', async ({ page }) => {
    let called = false
    await page.route('**/api/newsletter/subscribe', async (route) => {
      called = true
      await route.fulfill({ status: 200, body: JSON.stringify({ ok: true }) })
    })

    await page.goto('/newsletter')
    const form = page.locator('form').first()
    await form.locator('input[type="email"]').fill('not-an-email')
    await form.locator('button[type="submit"]').click()
    await expect(form.getByRole('alert')).toContainText('valid email')
    expect(called).toBe(false)
  })

  test('valid email shows success message', async ({ page }) => {
    await page.route('**/api/newsletter/subscribe', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true }),
      })
    })

    await page.goto('/newsletter')
    const form = page.locator('form').first()
    await form.locator('input[type="email"]').fill('valid@example.com')
    await form.locator('button[type="submit"]').click()
    await expect(page.getByRole('status').first()).toContainText('Check your inbox')
  })

  test('already-subscribed response shows friendly message', async ({ page }) => {
    await page.route('**/api/newsletter/subscribe', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, alreadySubscribed: true }),
      })
    })

    await page.goto('/newsletter')
    const form = page.locator('form').first()
    await form.locator('input[type="email"]').fill('dup@example.com')
    await form.locator('button[type="submit"]').click()
    await expect(page.getByRole('status').first()).toContainText('already subscribed')
  })
})
```

- [ ] **Step 2: Run the tests against a production build**

Playwright runs `yarn serve` (production Next start) via `webServer` in `playwright.config.ts`. Production mode filters out draft posts.

Run: `yarn build && yarn test:e2e e2e/newsletter.spec.ts`
Expected: all 7 tests pass. If `yarn serve` fails because `BUTTONDOWN_API_KEY` is missing, that's fine — the API route only reads the env var when hit, and Playwright mocks `/api/newsletter/subscribe`, so it's never called.

- [ ] **Step 3: Run the full test suites to catch regressions**

Run: `yarn test && yarn build && yarn test:e2e`
Expected: unit tests pass, build succeeds, all e2e specs (og, smoke, newsletter) pass.

- [ ] **Step 4: Commit**

```bash
git add e2e/newsletter.spec.ts
git commit -m "test(newsletter): add Playwright smoke tests for page, CTAs, and form"
```

---

## Task 10: Document the env var and update status log

**Files:**
- Modify: `CLAUDE.md`
- Modify: `.env.example` (create if absent)

- [ ] **Step 1: Create or update `.env.example`**

Check whether `.env.example` exists:

```bash
ls -la .env.example 2>/dev/null
```

If it does not exist, create `.env.example`:

```
# Buttondown API key for /api/newsletter/subscribe
# Create in Buttondown dashboard → Settings → API with "Subscribers: write" permission
BUTTONDOWN_API_KEY=
```

If it exists, append the two lines above to it (preserve existing content).

- [ ] **Step 2: Add a new status log entry to `CLAUDE.md`**

Insert a new dated entry at the top of the `## Status Log` section (above the `### 2026-04-14` entry), using this exact block:

```markdown
### 2026-04-14 (newsletter)
- What was done: Shipped `/newsletter` landing page, reusable `<NewsletterForm>` client component with idle/submitting/success/error state machine, `<NewsletterCTA>` server wrapper, and `POST /api/newsletter/subscribe` edge route that forwards to Buttondown with `source:*` tags and 5-requests-per-10-min per-IP rate limiting. Wired CTA placements on homepage (below Hero), all three post layouts (`PostLayout`, `PostSimple`, `PostBanner`), and replaced the `BlogNewsletterForm` MDX stub. Added Newsletter link to header nav. Unit tests cover the route handler (happy path, validation, rate limiting, error mapping including "already subscribed" flattening). Playwright smoke tests cover the landing page, nav link, homepage CTA, post CTA, and form submission states. Set `BUTTONDOWN_API_KEY` in Vercel env vars before going live.
- What's next: Manual verification after deploy — sign up from each of the three placements with throwaway emails, confirm opt-in emails arrive, verify `source:*` tags in Buttondown dashboard. Then: custom domain, write post #1.
- Blockers: None (API key creation is a 2-minute manual step in Buttondown).
```

- [ ] **Step 3: Commit**

```bash
git add CLAUDE.md .env.example
git commit -m "docs(newsletter): document BUTTONDOWN_API_KEY and log newsletter shipment"
```

---

## Manual verification (post-deploy, not part of this plan)

Not automated. Run these after merging to main and Vercel deploys:

1. In Buttondown dashboard → Settings → enable double opt-in; customize confirmation email template.
2. Create API key with write access to subscribers; copy it.
3. Set `BUTTONDOWN_API_KEY` in Vercel project env vars (Production + Preview).
4. Trigger a redeploy so the env var is picked up.
5. Sign up via `/newsletter` with `juha+newsletter-test@example.com` — confirm email arrives.
6. Sign up via the homepage CTA with `juha+homepage-test@example.com` — confirm email arrives.
7. Sign up via the bottom of a blog post with `juha+post-test@example.com` — confirm email arrives.
8. In Buttondown dashboard, verify three subscribers exist, each with the expected `source:*` tag.
9. In the Umami dashboard, verify three `newsletter-signup` events with three distinct `source` values.

If any step fails, investigate before writing post #1 — the newsletter must work before promotion.
