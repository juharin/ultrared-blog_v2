# Blog CLAUDE.md

> Copy this into the root of the ultrared-blog-v2 repo as `CLAUDE.md`.

---

```markdown
# Juha's Blog / The Architect's Newsletter

Personal blog and newsletter platform for a software architect writing about frontend at scale, AI tooling, mobile development, and the intersection of sports science and technology.

## Overview

A Next.js blog deployed on Vercel. Posts are written in MDX and live in the repo. The blog is being expanded into a newsletter platform with email subscriptions (Buttondown) and RSS feed. It serves as the content engine for building an audience that feeds into consulting and product launches.

## Tech Stack

- Framework: Next.js (App Router / Pages Router — document which)
- Content: MDX files in the repo
- Styling: (document: Tailwind? CSS modules? styled-components?)
- Deployment: Vercel (auto-deploy from GitHub)
- Email: Buttondown (to be integrated)
- Analytics: (document: Vercel Analytics? Plausible? None yet?)
- Domain: ultrared-blog-v2.vercel.app (needs custom domain)

## Architecture

(Update this with the actual project structure)

```
├── app/ or pages/        # Next.js routes
├── content/ or posts/    # MDX blog posts
├── components/           # React components
├── public/               # Static assets
├── lib/                  # Utilities
├── styles/               # Styling
├── CLAUDE.md
├── next.config.js
└── package.json
```

## Conventions

- Formatting: Prettier + ESLint
- Components: React functional components with TypeScript
- Styling: (document approach)
- Posts: MDX with frontmatter (title, date, description, tags)
- Git: Conventional commits
- Images: Optimize before committing. Use Next.js Image component.

## Current Phase

**Phase:** Phase 1 — Newsletter Foundation
**Focus:** Add email subscription, RSS feed, and /newsletter page. Publish first post.

## Current Priorities

1. Add or verify RSS feed at `/feed.xml` or `/api/rss`
2. Set up Buttondown account and embed signup form
3. Create `/newsletter` landing page (value prop, signup, content pillars)
4. Add signup CTA to blog post layout (end of each post + sidebar/header)
5. Set up OG image generation for social sharing
6. Write and publish post #1: "What I learned building micro-frontends for 100+ developers"
7. Set up custom domain

## Key Decisions

| Decision | Choice | Why | Date |
|----------|--------|-----|------|
| Platform | Own Next.js site, not Substack | Already have the site. Own the SEO, design, content. MDX enables interactive/embedded content. | 2026-04 |
| Email provider | Buttondown | Developer-friendly, markdown-native, RSS-to-email, free tier, easy API | 2026-04 |
| Content format | MDX | Already in use. Supports embedded React components, code blocks, diagrams | Pre-existing |
| Language | English | Global audience of eng. leaders. Nordic angle is a differentiator, not a language choice | 2026-04 |

## Content Pillars

1. Frontend at Scale — micro-frontends, design systems, governance
2. Mobile & Cross-Platform — Flutter in enterprise, platform decisions
3. AI for Developers — local LLMs, Cursor/Copilot, agentic coding
4. Building in Public — FitCore journey, solopreneur learnings
5. Nordic Tech Scene — unique perspective few global writers have

## Publishing Workflow

1. Write post as MDX in `content/` (or wherever posts live)
2. Push to GitHub → Vercel auto-deploys
3. Buttondown picks up RSS → sends email (or manual send via dashboard)
4. Adapt key insight into LinkedIn post
5. Optionally cross-post to dev.to/Medium for reach

## Status Log

Older entries live in `docs/STATUS_LOG.md`. Only the most recent entry is kept here.

### 2026-04-14 (newsletter)
- What was done: Shipped `/newsletter` landing page, reusable `<NewsletterForm>` client component with idle/submitting/success/error state machine, `<NewsletterCTA>` server wrapper, and `POST /api/newsletter/subscribe` edge route that forwards to Buttondown with `source:*` tags and 5-requests-per-10-min per-IP rate limiting. Rate limiter extracted to its own module (`app/api/newsletter/subscribe/rate-limiter.ts`) because Next.js 15 rejects arbitrary named exports from route handlers. Wired CTA placements on homepage (below Hero), all three post layouts (`PostLayout`, `PostSimple`, `PostBanner`), and replaced the `BlogNewsletterForm` MDX stub. Added Newsletter link to header nav. Unit tests cover the route handler (happy path, validation, rate limiting, error mapping including "already subscribed" flattening). Playwright smoke tests (7 new) cover the landing page, nav link, homepage CTA, post CTA, and form submission states. Post-review fixups: replaced React 19 deprecated `FormEvent` with `SyntheticEvent<HTMLFormElement>`; switched NewsletterCTA's `// ultrared newsletter` eyebrow from an eslint-disable pragma to Hero's JSX-expression pattern (`{'// ...'}`) to satisfy `react/jsx-no-comment-textnodes` without suppression. Final reviewer approved with only minor non-blocking suggestions. Work lives on `feat/newsletter` (12 commits, branch kept local — not pushed, not merged).
- What's next: Push `feat/newsletter`, merge to main, set `BUTTONDOWN_API_KEY` in Vercel env vars, verify double opt-in is enabled in Buttondown dashboard. Post-deploy manual check: sign up from each of the three placements with throwaway emails, confirm opt-in emails arrive, verify `source:*` tags in Buttondown dashboard. Then: custom domain, write post #1.
- Blockers: None (API key creation is a 2-minute manual step in Buttondown).
```
