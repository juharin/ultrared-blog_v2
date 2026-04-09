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

### 2026-04-09
- What was done: Replaced placeholder projects with 6 real GitHub repos (Pack It Up, Macodoro, Embed Flutter, Claude Usage, Web Tricks, Ultrared). Added status/category badges to project cards. Switched project detail pages from MDX files to data-only approach. Cleaned up unused project MDX pipeline. Added test infrastructure: Vitest for unit tests (11 tests covering content pipeline and utils), Playwright for smoke tests (5 tests covering homepage, projects, blog), and GitHub Actions CI workflow.
- What's next: Continue with RSS feed and newsletter setup (Phase 1 priorities).
- Blockers: None

### 2026-04-08
- What was done: Newsletter strategy defined. Platform decision: own site + Buttondown. CLAUDE.md created.
- What's next: Audit current site structure. Add RSS feed. Set up Buttondown.
- Blockers: None
```
