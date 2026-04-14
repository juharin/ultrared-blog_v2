# OG Image Generation — Design

**Date:** 2026-04-14
**Status:** Approved, ready for implementation plan
**Phase:** Newsletter Foundation

## Goal

Ship open-graph (OG) and Twitter card images for the pages that actually get shared, so links to Ultrared look like a coherent brand in social feeds, email previews, and messaging apps.

## Scope

Three OG image variants:

1. **Blog posts** — dynamic, title from post frontmatter
2. **Homepage** — branded card, no dynamic content
3. **Newsletter landing** (`/newsletter`) — branded card with value prop, for when the page ships

Out of scope: project pages, about page, tag pages. They're rarely shared standalone; the root-level default image covers them.

## Visual design

All three variants share the "Brutalist Spectrum" language:

- Pure black background (`#000`)
- Space Grotesk, heavy weight (700) for titles, light italic (300) for accents
- IR→UV gradient (`#ff1744 → #d500f9 → #651fff`) used sparingly for labels and taglines
- Consistent padding: `72px 80px`
- Consistent footer: left side plain text, right side `ULTRARED` wordmark

Dimensions: 1200×630 (standard OG).

### Blog post variant

- Top: small gradient-text label, `"Beyond the visible spectrum"`, letter-spaced uppercase
- Center: post title, heavy weight
- Bottom footer: `juha rinne · ultrared.dev` (left), `ULTRARED` (right)

**Dynamic title sizing** (by `title.length`):

| Length | Font size |
|---|---|
| ≤ 35 chars | 88px |
| 36–55 chars | 68px |
| ≥ 56 chars | 52px |

Line height 1.05, letter-spacing -0.02em, max-width 960px.

### Homepage variant

- Top: gradient label `"juha rinne · software architect"`
- Center: massive `ULTRARED` wordmark (160px), tagline `"beyond the visible spectrum."` in thin italic gradient (44px) below
- Bottom footer: `software, projects, writing` (left), `ultrared.dev` (right)

### Newsletter variant

- Top: gradient label `"Beyond the visible spectrum"`
- Center: title `"Ultrared Newsletter"` (108px) + subtitle `"Frontend at scale, mobile in the enterprise, AI for developers — from a Nordic software architect."` (28px, light gray)
- Bottom footer: `juha rinne · ultrared.dev/newsletter` (left), `ULTRARED` (right)

Copy is intentionally neutral. The newsletter name is a deferred strategic decision; this variant ships with a plain label and swaps later.

### Font note

Space Grotesk ships weights 300–700. The mockups explored 900 vs 100 for maximum contrast, but the real output uses 700 vs 300 italic. Contrast is still strong; site-font consistency wins.

## Architecture

Single edge route handler, three render paths, one optional query param.

```
app/
  og/
    route.tsx              # edge handler: parses ?type=, dispatches, returns ImageResponse
    _lib/
      render.tsx           # JSX templates for post/home/newsletter
      fonts.ts             # loads Space Grotesk WOFFs via fetch at request time
      sizing.ts            # pickFontSize(title) helper
public/
  og/
    default.png            # pre-rendered homepage OG (static fallback)
    fonts/
      SpaceGrotesk-Light.woff
      SpaceGrotesk-Bold.woff
```

**Runtime:** `export const runtime = 'edge'` on the route. Vercel edge-caches responses keyed on the full URL, so identical `?type=post&title=…` requests are served from cache after first render.

**Why one route, not three:** the three variants differ in layout but share font loading, error handling, and response plumbing. Splitting them triples the boilerplate with no real gain. Internal dispatch on `type` keeps each template focused.

## Metadata wiring

Each page sets `openGraph.images` and `twitter.images` in its metadata. Site URL comes from `siteMetadata.siteUrl`.

| File | Change |
|---|---|
| `data/siteMetadata.js` | Repoint `socialBanner` from `/static/images/twitter-card.png` to `/og/default.png` |
| `app/layout.tsx` | Root metadata references `siteMetadata.socialBanner` (unchanged logic, new target) |
| `app/page.tsx` | Metadata override: `openGraph.images: [\`${siteUrl}/og?type=home\`]` |
| `app/blog/[...slug]/page.tsx` | `generateMetadata` sets `openGraph.images: [\`${siteUrl}/og?type=post&title=${encodeURIComponent(post.title)}\`]` |
| `app/newsletter/page.tsx` *(future)* | Same pattern, `?type=newsletter` |

Pages without overrides inherit the root default (`/og/default.png`) — projects, about, tags all get a usable branded image without explicit wiring.

## Fallback behavior

The edge handler wraps rendering in `try/catch`. On any error it returns a 302 redirect to `/og/default.png`. This means:

- Font load failure → crawlers still get a branded image
- Malformed `title` param → same
- `@vercel/og` internal throw → same

`default.png` is generated once by hitting `/og?type=home` on the dev server, saving the response body to `public/og/default.png`, and committing the file. Regenerated the same way whenever the homepage design changes — infrequent enough that automating it is premature.

## Testing

**Unit (Vitest):** `pickFontSize(title)` returns 88/68/52 for the three length tiers, plus edge cases at 35 and 55.

**Smoke (Playwright):** three requests, one per variant:

- `GET /og?type=home` → 200, `content-type: image/png`, body length > 10KB
- `GET /og?type=newsletter` → same
- `GET /og?type=post&title=Test%20Post` → same

Body-length check catches silent edge runtime failures that still return 200 with empty bodies.

**Manual verification:** after deploying to a Vercel preview, paste the preview URL into Bluesky and LinkedIn link debuggers. Check the default fallback by temporarily pointing a page at a broken OG URL.

## Success criteria

- All three variants render at 1200×630 with the correct layout
- Blog post titles of any length fit within padding
- LinkedIn, Bluesky, and Slack unfurls show the branded image
- `/og/default.png` exists and is referenced as the site-wide default
- Smoke tests pass in CI
- Existing `twitter-card.png` references in the codebase are gone or replaced

## Deferred / out of scope

- Newsletter naming (keep "Ultrared Newsletter" for now)
- Project/about/tag-specific OG images (root default covers them)
- Automated regeneration of `default.png` on homepage change
- Light-mode OG variant (all OGs are dark — social feeds handle this fine)
- Localization of OG copy (site is English-only)
