# Newsletter page and signup CTA — design

**Date:** 2026-04-14
**Status:** Draft for review
**Scope:** Phase 1 newsletter foundation — `/newsletter` landing page, reusable signup form, API route to Buttondown, CTA placements on homepage and blog posts.

---

## Goals

1. Launch a `/newsletter` landing page that converts cold traffic (LinkedIn, Bluesky, direct links).
2. Capture signups from warm traffic on the homepage and at the bottom of every blog post.
3. Route signups through our own Next.js API so we control validation, tagging, and analytics.
4. Tag subscribers by signup source (`post`, `homepage`, `newsletter-page`) from day one.
5. Use Buttondown double opt-in (configured in Buttondown dashboard) for GDPR cleanliness.

## Non-goals

- Custom domain setup (tracked separately).
- Writing post #1 (separate task).
- Exit-intent modals, sidebar widgets, or other aggressive CTAs.
- Persistent subscriber database on our side — Buttondown is the source of truth.
- RSS-to-email automation setup in Buttondown (dashboard configuration, not code).

## Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Integration | Custom form → Next.js API route → Buttondown API | Server-side, enables source tagging, no client-exposed credentials |
| Page scope | Standard landing: value prop, signup, content pillars, who-it's-for, recent posts, repeat signup | Balance between conversion and context for cold traffic; skips social proof (no subscribers yet) |
| CTA placement | Header nav link + homepage inline (below Hero) + bottom of every blog post | Highest-converting locations without feeling spammy |
| Source tagging | Yes — `source:post`, `source:homepage`, `source:newsletter-page` | Zero cost, enables later attribution analysis |
| Opt-in mode | Double opt-in | GDPR-friendly for EU audience; cleaner list |
| Form UX | Inline — form swaps to success message on submit | Works identically from every placement; matches reader expectations |
| Brand name | "Ultrared Newsletter" | Matches site brand and existing OG image; not "The Architect's Newsletter" |

## Architecture

```
app/
├── newsletter/
│   └── page.tsx              # /newsletter landing (server component)
├── api/
│   └── newsletter/
│       └── subscribe/
│           └── route.ts      # POST handler → Buttondown API (Edge runtime)
components/
├── NewsletterForm.tsx        # client component: email input + state machine
├── NewsletterCTA.tsx         # server wrapper: heading + blurb + <NewsletterForm>
└── MDXComponents.tsx         # BlogNewsletterForm stub replaced with real component
data/
└── headerNavLinks.ts         # + { href: '/newsletter', title: 'Newsletter', short: 'SUB' }
layouts/
├── PostLayout.tsx            # + <NewsletterCTA source="post" /> at bottom
├── PostSimple.tsx            # + <NewsletterCTA source="post" /> at bottom
└── PostBanner.tsx            # + <NewsletterCTA source="post" /> at bottom
app/page.tsx                  # + <NewsletterCTA source="homepage" /> below Hero
```

## Components

### `<NewsletterForm source="post" | "homepage" | "newsletter-page" />`

Client component. Single email input + submit button, Tailwind-styled to match site.

**State machine:** `idle | submitting | success | error`

- `idle` — form visible and interactive.
- `submitting` — button disabled, spinner.
- `success` — form replaced by "✓ Check your inbox to confirm your subscription." (or "You're already subscribed — thanks!" for duplicates).
- `error` — red text under the field with a specific message; form stays usable for retry.

**Client-side validation:** basic email regex before submit — prevents obvious junk hitting the API.

**Analytics:** on success, fires `umami.track('newsletter-signup', { source })` if `window.umami?.track` is a function. Silent skip otherwise.

**Request:** `POST /api/newsletter/subscribe` with `{ email: string, source: 'post' | 'homepage' | 'newsletter-page' }`.

### `<NewsletterCTA source>`

Server component wrapper. Heading ("Join the Ultrared Newsletter" or similar), one-line blurb, then `<NewsletterForm>`. Used on homepage (below Hero) and at the bottom of all three post layouts.

### `app/newsletter/page.tsx`

Server component. Composes (in order):

1. Hero section — H1 value prop + `<NewsletterForm source="newsletter-page" />`.
2. "What you'll get" — bulleted list of 5 content pillars from CLAUDE.md (Frontend at Scale, Mobile & Cross-Platform, AI for Developers, Building in Public, Nordic Tech Scene).
3. "Who this is for" — 2–3 sentences.
4. Recent posts — 3 most recent non-draft posts (reuse existing logic from `app/blog/page.tsx`).
5. Repeat `<NewsletterForm source="newsletter-page" />` at the bottom.

**Metadata:** reuses existing `/og?type=newsletter` endpoint for OG image. Page title "Ultrared Newsletter", meta description matches the H1 value prop.

## Data flow

```
User enters email in <NewsletterForm source="post" />
    │
    ▼ client-side regex check (silent fail-fast)
POST /api/newsletter/subscribe  { email, source }
    │
    ▼ Edge runtime route handler
route.ts:
  1. Validate body shape (email string, source enum: post|homepage|newsletter-page)
  2. Server-side email regex re-check (never trust client)
  3. Rate limit: in-memory LRU of IP→count, 5 requests / 10 min
  4. POST https://api.buttondown.email/v1/subscribers
       headers: { Authorization: `Token ${BUTTONDOWN_API_KEY}` }
       body:    { email_address, tags: [`source:${source}`] }
  5. Map Buttondown status → our response (see Error handling table)
    │
    ▼
Client renders success or error state. On success, fires umami event.
```

Double opt-in is configured in Buttondown dashboard settings — not per-request. Our code is identical whether it's on or off; Buttondown handles the confirmation email automatically.

## Error handling

| Case | Response | User-facing UI |
|------|----------|----------------|
| Empty or malformed email (client) | — | Inline red text; does not hit API |
| Server-side email regex fails | 400 `{ ok: false, error: 'Invalid email' }` | "Please enter a valid email." |
| Valid email, Buttondown 201 | 200 `{ ok: true }` | "✓ Check your inbox to confirm your subscription." |
| Buttondown 400 "already subscribed" | 200 `{ ok: true, alreadySubscribed: true }` | "You're already subscribed — thanks!" |
| Buttondown other 400 | 400 `{ ok: false, error: 'Invalid email' }` | "Please enter a valid email." |
| Buttondown 5xx / network fail | 502 `{ ok: false, error: 'Try again' }` | "Something went wrong. Try again in a moment." |
| Rate limit hit | 429 `{ ok: false, error: 'Rate limited' }` | "Too many attempts. Try again in a few minutes." |
| `BUTTONDOWN_API_KEY` missing at runtime | 500, logged server-side | "Something went wrong. Try again in a moment." |
| Umami not loaded | — | Silent skip (`if (typeof window.umami?.track === 'function')`) |
| JS disabled | — | Form is inert; acceptable tradeoff |

**"Already subscribed" is flattened to success** — avoids email-enumeration leak via status codes and avoids confusing the user.

## Configuration

- **`BUTTONDOWN_API_KEY`** — Vercel env var, server-side only. Required permission: write access to subscribers. Never exposed to client.
- **Buttondown dashboard** — enable double opt-in; configure the confirmation email template.
- **Header nav** — add `/newsletter` entry to `data/headerNavLinks.ts`.

## Testing

### Unit (Vitest) — `app/api/newsletter/subscribe/route.test.ts`

Mock `fetch` via `vi.fn()`. No network calls.

- Valid email + valid source → 200, calls Buttondown with correct headers and `tags: ['source:<source>']`.
- Invalid email → 400, does not call Buttondown.
- Invalid source → 400, does not call Buttondown.
- Buttondown 400 "already subscribed" → 200 with `alreadySubscribed: true`.
- Buttondown 5xx → 502.
- Missing `BUTTONDOWN_API_KEY` → 500, no fetch call, error logged.
- Rate limit: 6th request from same IP within 10-min window → 429.

### Playwright smoke — `tests/newsletter.spec.ts`

Mock `/api/newsletter/subscribe` via Playwright route interception — no real Buttondown calls in CI.

- `/newsletter` loads, has H1, form is present, all 5 content pillars render.
- Header nav contains a Newsletter link that resolves to `/newsletter`.
- Homepage renders `<NewsletterCTA>` below the Hero.
- A rendered blog post has `<NewsletterCTA>` at the bottom.
- Submitting an invalid email shows inline error; form stays interactive.
- Submitting a valid email (mocked 201) shows the success message.

### Manual verification (post-deploy)

Not automated — real Buttondown API round-trips:

1. Sign up via each of the three placements with distinct throwaway emails.
2. Confirm each opt-in email arrives.
3. Verify subscribers appear in Buttondown dashboard with correct `source:*` tags.
4. Verify umami dashboard shows `newsletter-signup` events with source dimension.

## Open questions

None.

## Out of scope (future work)

- Exit-intent modal (revisit if traffic grows and conversion plateaus).
- Persistent sidebar widget on blog list/post pages.
- Upstash Redis rate limiter (upgrade from in-memory if abuse appears).
- RSS-to-email automation (Buttondown dashboard config, separate task).
- Custom domain (separate task in CLAUDE.md priorities).
- Post #1 content (separate task).
