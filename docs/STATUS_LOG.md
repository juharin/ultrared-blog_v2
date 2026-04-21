# Status Log

Older entries. The most recent entry lives in `CLAUDE.md` for quick context.

### 2026-04-14
- What was done: Added OG image generation on the edge runtime. `GET /og?type=home|newsletter|post&title=…` returns a 1200×630 PNG via `next/og`/Satori, bundled Space Grotesk WOFFs, try/catch fallback redirect to static `public/og/default.png`. Wired dynamic OG URLs into homepage and blog post metadata; `socialBanner` now points to the static fallback. Post-review hardening: shorter cache TTL with SWR (was `immutable` — cache-poisoning risk via user-controlled `title`), 200-char title length cap, fallback uses request origin instead of `siteMetadata.siteUrl`. Fixed pre-existing trailing-slash bug in `siteUrl` (was producing `//` in several concat sites); removed now-redundant `.replace(/\/+$/, '')` guards. Added 7 Playwright smoke tests (happy paths, fallback redirects, variant-differentiation, title-length cap). Work lives on `feat/og-images` (14 commits, pushed to origin, awaiting merge). Separately: converted `<!-- HTML -->` to `{/* JSX */}` comments across 9 draft posts in `data/blog/` — MDX doesn't accept HTML comments and drafts break `/blog/[...slug]` compile in dev.
- Deferred: `public/static/images/twitter-card.png` not deleted — still referenced by two starter-template demo posts (`introducing-tailwind-nextjs-starter-blog.mdx`, `release-of-tailwind-nextjs-starter-blog-v2.0.mdx`) and README. Cleaning up template posts is out of scope.
- What's next: Merge `feat/og-images` to main, set up Buttondown, build `/newsletter` page, finish a draft into post #1. Manual Bluesky/LinkedIn unfurl check after deploy.
- Blockers: None.

### 2026-04-13
- What was done: Added RSS feed at `/feed.xml` as an App Router route handler (statically generated at build time). Replaced legacy Contentlayer/pliny-based RSS scripts (`scripts/rss.mjs`, `scripts/postbuild.mjs`). Fixed `.gitignore` `*.xml` pattern that blocked the route directory from git. Removed broken per-tag feed references from tag page metadata. Added Playwright smoke test for the feed endpoint. Cleaned up stale `public/tags/` artifacts and tracked previously hidden `browserconfig.xml`. Confirmed existing draft support (`draft: true` in frontmatter) is sufficient for building a post backlog.
- What's next: Set up Buttondown account, create `/newsletter` landing page, add signup CTAs to blog posts. Write first post.
- Blockers: Buttondown account creation (manual step).

### 2026-04-09
- What was done: Replaced placeholder projects with 6 real GitHub repos (Pack It Up, Macodoro, Embed Flutter, Claude Usage, Web Tricks, Ultrared). Added status/category badges to project cards. Switched project detail pages from MDX files to data-only approach. Cleaned up unused project MDX pipeline. Added test infrastructure: Vitest for unit tests (11 tests covering content pipeline and utils), Playwright for smoke tests (5 tests covering homepage, projects, blog), and GitHub Actions CI workflow.
- What's next: Continue with RSS feed and newsletter setup (Phase 1 priorities).
- Blockers: None

### 2026-04-08
- What was done: Newsletter strategy defined. Platform decision: own site + Buttondown. CLAUDE.md created.
- What's next: Audit current site structure. Add RSS feed. Set up Buttondown.
- Blockers: None
