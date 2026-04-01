# Ultrared Site Resurrection — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the Ultrared site from a stale Next.js 14 blog into a modern personal portfolio/hub with a brutalist, high-contrast visual identity built on the infrared/ultraviolet spectrum concept.

**Architecture:** Incremental upgrade path — first get the stack modern and building (Next.js 15 + React 19 + Tailwind v4), then replace the content pipeline (Contentlayer → native MDX), then redesign the site structure and visual identity. Each phase produces a working, deployable site.

**Tech Stack:** Next.js 15 (→16 when stable), React 19, Tailwind CSS v4, native `@next/mdx` + `gray-matter`, `next-themes`, TypeScript 5

---

## Phase 1: Stack Upgrade

### Task 1: Upgrade Next.js, React, and TypeScript

**Files:**

- Modify: `package.json`
- Modify: `tsconfig.json`
- Modify: `next.config.js` (rename to `next.config.ts` later — not yet, keep working first)

**Context:** The project uses Yarn 3.6.1 (configured in `.yarnrc.yml` with `nodeLinker: node-modules`). All `yarn` commands below use the project-local Yarn.

- [ ] **Step 1: Update core dependencies in package.json**

Change these versions in `package.json`:

```json
"dependencies": {
  "next": "^15.3",
  "react": "^19.1",
  "react-dom": "^19.1"
}
"devDependencies": {
  "@types/react": "^19.1",
  "typescript": "^5.8",
  "eslint": "^9",
  "eslint-config-next": "^15.3"
}
```

Remove these devDependencies (incompatible with ESLint 9 flat config — will reconfigure later):

- `@typescript-eslint/eslint-plugin`
- `@typescript-eslint/parser`
- `eslint-config-prettier`
- `eslint-plugin-prettier`

Remove the `resolutions` block entirely (OpenTelemetry workarounds no longer needed).

- [ ] **Step 2: Install and verify resolution**

Run: `yarn install`

Expected: Installs successfully. There will be peer dependency warnings from `contentlayer` and `pliny` — ignore for now, they're being removed in Phase 2.

- [ ] **Step 3: Fix next.config.js for Next.js 15**

The current config uses `withContentlayer` which will break. Create a minimal working config that still builds:

```js
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline' giscus.app analytics.eu.umami.is;
  style-src 'self' 'unsafe-inline';
  img-src * blob: data:;
  media-src *.s3.amazonaws.com;
  connect-src *;
  font-src 'self';
  frame-src giscus.app
`

const securityHeaders = [
  { key: 'Content-Security-Policy', value: ContentSecurityPolicy.replace(/\n/g, '') },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  pageExtensions: ['ts', 'tsx', 'js', 'jsx', 'md', 'mdx'],
  eslint: {
    dirs: ['app', 'components', 'layouts', 'scripts'],
  },
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'picsum.photos' }],
  },
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }]
  },
  webpack: (config) => {
    config.module.rules.push({ test: /\.svg$/, use: ['@svgr/webpack'] })
    return config
  },
}

module.exports = withBundleAnalyzer(nextConfig)
```

- [ ] **Step 4: Temporarily stub contentlayer imports**

The app won't build yet because pages import from `contentlayer/generated`. Create a stub module at `lib/content-stub.ts`:

```ts
// Temporary stub — replaced in Phase 2 when we build the real content pipeline.
// This exists only to let the app compile during the stack upgrade.

export type Blog = {
  title: string
  date: string
  tags: string[]
  lastmod?: string
  draft?: boolean
  summary?: string
  images?: string[]
  authors?: string[]
  layout?: string
  slug: string
  path: string
  body: { raw: string; code: string }
  readingTime: { text: string; minutes: number; words: number }
  structuredData: Record<string, unknown>
  toc: string[]
}

export type Authors = {
  name: string
  avatar?: string
  occupation?: string
  company?: string
  email?: string
  twitter?: string
  linkedin?: string
  github?: string
  layout?: string
  slug: string
  path: string
  body: { raw: string; code: string }
}

export const allBlogs: Blog[] = []
export const allAuthors: Authors[] = []
```

Update `tsconfig.json` path alias — change:

```json
"contentlayer/generated": ["./.contentlayer/generated"]
```

to:

```json
"contentlayer/generated": ["./lib/content-stub"]
```

- [ ] **Step 5: Stub pliny utilities**

Create `lib/pliny-stub.ts` to replace the pliny utility imports used across the codebase:

```ts
// Temporary stubs for pliny utilities — replaced in Phase 2.

import type { Blog } from 'contentlayer/generated'

export function sortPosts(posts: Blog[]): Blog[] {
  return [...posts].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export function coreContent<T>(content: T): T {
  return content
}

export function allCoreContent<T>(contents: T[]): T[] {
  return contents
}

export function formatDate(date: string, locale = 'en-US'): string {
  return new Date(date).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}
```

Update imports in files that use pliny utilities — change:

- `from 'pliny/utils/contentlayer'` → `from '@/lib/pliny-stub'`
- `from 'pliny/utils/formatDate'` → `from '@/lib/pliny-stub'`

Files to update:

- `app/page.tsx`
- `app/Main.tsx`
- `app/blog/page.tsx`
- `app/blog/[...slug]/page.tsx`
- `app/blog/page/[page]/page.tsx`
- `app/tags/page.tsx`
- `app/tags/[tag]/page.tsx`
- `app/about/page.tsx`

- [ ] **Step 6: Stub pliny UI components**

Create `lib/pliny-ui-stub.tsx`:

```tsx
'use client'

// Temporary stubs for pliny UI components — replaced in Phase 2.

export function MDXLayoutRenderer({
  code,
  components,
}: {
  code: string
  components?: Record<string, React.ComponentType>
}) {
  return <div>MDX content placeholder — content pipeline not yet connected.</div>
}

export function NewsletterForm() {
  return null // Will rebuild or remove
}

export function TOCInline({ toc }: { toc: unknown }) {
  return null
}

export function Pre({ children, ...props }: React.HTMLAttributes<HTMLPreElement>) {
  return <pre {...props}>{children}</pre>
}

export function BlogNewsletterForm() {
  return null
}
```

Update imports in:

- `components/MDXComponents.tsx`: replace pliny imports with `@/lib/pliny-ui-stub`
- `components/Footer.tsx`: replace `pliny/ui/NewsletterForm` with `@/lib/pliny-ui-stub`
- `app/layout.tsx`: remove `pliny/search/algolia.css` import, stub or remove `SearchProvider` and `Analytics`

For `app/layout.tsx`, remove the pliny Analytics and SearchProvider wrappers entirely for now — they'll be rebuilt with lighter alternatives.

- [ ] **Step 7: Verify the app builds**

Run: `yarn build`

Expected: Build succeeds. Pages render with placeholder content. Some TypeScript warnings are OK at this stage.

- [ ] **Step 8: Verify dev server starts**

Run: `yarn dev`

Expected: Dev server starts on port 3000. Homepage loads (with placeholder content). Navigation works.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: upgrade to Next.js 15, React 19, TypeScript 5.8

Stub contentlayer and pliny imports to unblock the build.
Content pipeline will be replaced in Phase 2."
```

---

### Task 2: Upgrade Tailwind CSS to v4

**Files:**

- Modify: `package.json`
- Delete: `tailwind.config.js`
- Delete: `postcss.config.js`
- Modify: `css/tailwind.css`
- Modify: `app/layout.tsx`

**Context:** Tailwind v4 is a ground-up rewrite. Config moves from `tailwind.config.js` into CSS using `@theme` directives. PostCSS plugin is replaced by `@tailwindcss/postcss` or the Vite plugin. Dark mode class strategy still works but is configured differently.

- [ ] **Step 1: Update Tailwind dependencies**

In `package.json`, replace:

```json
"tailwindcss": "^3.4.1",
"@tailwindcss/forms": "^0.5.4",
"@tailwindcss/typography": "^0.5.9",
"autoprefixer": "^10.4.13",
"postcss": "^8.4.24"
```

With:

```json
"tailwindcss": "^4",
"@tailwindcss/postcss": "^4"
```

Note: `@tailwindcss/forms` and `@tailwindcss/typography` are built into Tailwind v4. `autoprefixer` is handled by Tailwind v4 internally.

Run: `yarn install`

- [ ] **Step 2: Replace postcss.config.js**

Delete `postcss.config.js`. Create new `postcss.config.mjs`:

```js
export default {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}
```

- [ ] **Step 3: Migrate tailwind.css to v4 syntax**

Replace `css/tailwind.css` with:

```css
@import 'tailwindcss';

/* Custom theme — replaces tailwind.config.js */
@theme {
  /* Font family */
  --font-sans: 'InterVariable', ui-sans-serif, system-ui, sans-serif, 'Apple Color Emoji',
    'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji';
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono',
    'Courier New', monospace;

  /* Extended line heights */
  --line-height-11: 2.75rem;
  --line-height-12: 3rem;
  --line-height-13: 3.25rem;
  --line-height-14: 3.5rem;

  /* Primary color — spectrum red-to-violet (replaces sky) */
  --color-primary-50: #fff1f2;
  --color-primary-100: #ffe4e6;
  --color-primary-200: #fecdd3;
  --color-primary-300: #fda4af;
  --color-primary-400: #fb7185;
  --color-primary-500: #f43f5e;
  --color-primary-600: #e11d48;
  --color-primary-700: #be123c;
  --color-primary-800: #9f1239;
  --color-primary-900: #881337;
  --color-primary-950: #4c0519;
}

/* Dark mode via class */
@variant dark (&:where(.dark, .dark *));

/* Custom utilities */
.task-list-item::before {
  @apply hidden;
}

.task-list-item {
  @apply list-none;
}

.footnotes {
  @apply mt-12 border-t border-gray-200 pt-8 dark:border-gray-700;
}

.data-footnote-backref {
  @apply no-underline;
}

.csl-entry {
  @apply my-5;
}

/* KaTeX overflow handling */
.katex-display {
  overflow: auto hidden;
}
```

- [ ] **Step 4: Delete old tailwind.config.js**

Delete `tailwind.config.js`.

- [ ] **Step 5: Fix Tailwind v4 class name changes**

Tailwind v4 renames some utilities. Search and replace across the codebase:

- `dark:prose-invert` may need to become `dark:prose-invert` (check — this plugin class may have changed)
- `shadow-xl` / `shadow-lg` — unchanged
- `ring-*` — unchanged

Most utility class names are the same in v4. The main breaking change is configuration, not class names. Do a build to identify any missing classes.

- [ ] **Step 6: Verify build and dev server**

Run: `yarn build && yarn dev`

Expected: Build succeeds. Styling looks correct (though colors have changed from sky to rose — that's intentional, matching the spectrum theme). Dark/light mode toggle works.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: upgrade to Tailwind CSS v4

Migrate config from JS to CSS @theme directives.
Replace sky primary palette with spectrum rose."
```

---

## Phase 2: Content Pipeline Replacement

### Task 3: Build native MDX content pipeline

**Files:**

- Create: `lib/content.ts`
- Create: `lib/mdx.ts`
- Modify: `package.json` (add `@next/mdx`, `@mdx-js/react`, keep `gray-matter`, keep `reading-time`)
- Modify: `tsconfig.json`
- Delete: `contentlayer.config.ts`
- Delete: `lib/content-stub.ts`

**Context:** This replaces Contentlayer entirely. Blog posts stay as `.mdx` files in `data/blog/`. We read them at build time using `fs`, parse frontmatter with `gray-matter`, and compile MDX with `@next/mdx`. The content utility provides typed, sorted, filtered access to all posts.

- [ ] **Step 1: Install MDX dependencies**

Add to `package.json` dependencies:

```json
"@next/mdx": "^15.3",
"@mdx-js/mdx": "^3",
"@mdx-js/react": "^3"
```

Remove from `package.json`:

```json
"contentlayer": "0.3.4",
"next-contentlayer": "0.3.4",
"pliny": "0.1.7"
```

Keep: `gray-matter`, `reading-time`, `github-slugger`, `rehype-*` plugins, `remark-*` plugins (except pliny's custom ones).

Run: `yarn install`

- [ ] **Step 2: Create lib/content.ts — content reading and querying**

```ts
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import readingTime from 'reading-time'
import { slug as githubSlug } from 'github-slugger'

const BLOG_DIR = path.join(process.cwd(), 'data', 'blog')
const AUTHORS_DIR = path.join(process.cwd(), 'data', 'authors')

export interface BlogPost {
  title: string
  date: string
  tags: string[]
  lastmod?: string
  draft?: boolean
  summary?: string
  images?: string[]
  authors?: string[]
  layout?: string
  canonicalUrl?: string
  slug: string
  path: string
  filePath: string
  readingTime: { text: string; minutes: number; words: number }
  body: string
  structuredData: Record<string, unknown>
}

export interface Author {
  name: string
  avatar?: string
  occupation?: string
  company?: string
  email?: string
  twitter?: string
  linkedin?: string
  github?: string
  layout?: string
  slug: string
  body: string
}

function getMdxFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const files: string[] = []
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...getMdxFiles(fullPath))
    } else if (entry.name.endsWith('.mdx') || entry.name.endsWith('.md')) {
      files.push(fullPath)
    }
  }
  return files
}

export function getAllPosts(): BlogPost[] {
  const files = getMdxFiles(BLOG_DIR)
  const posts = files.map((filePath) => {
    const raw = fs.readFileSync(filePath, 'utf-8')
    const { data, content } = matter(raw)
    const relativePath = path.relative(path.join(process.cwd(), 'data'), filePath)
    const slugPath = relativePath.replace(/\.(mdx|md)$/, '').replace(/^blog\//, '')
    const rt = readingTime(content)
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ultrared.dev'

    return {
      title: data.title,
      date: data.date ? new Date(data.date).toISOString() : '',
      tags: data.tags || [],
      lastmod: data.lastmod ? new Date(data.lastmod).toISOString() : undefined,
      draft: data.draft || false,
      summary: data.summary || '',
      images: data.images || undefined,
      authors: data.authors || undefined,
      layout: data.layout || undefined,
      canonicalUrl: data.canonicalUrl || undefined,
      slug: slugPath,
      path: `blog/${slugPath}`,
      filePath: relativePath,
      readingTime: { text: rt.text, minutes: Math.ceil(rt.minutes), words: rt.words },
      body: content,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: data.title,
        datePublished: data.date,
        dateModified: data.lastmod || data.date,
        description: data.summary || '',
        url: `${siteUrl}/blog/${slugPath}`,
      },
    } satisfies BlogPost
  })

  return posts
    .filter((p) => process.env.NODE_ENV === 'development' || !p.draft)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return getAllPosts().find((p) => p.slug === slug)
}

export function getAllTags(): Record<string, number> {
  const tagCount: Record<string, number> = {}
  for (const post of getAllPosts()) {
    for (const tag of post.tags) {
      const t = githubSlug(tag)
      tagCount[t] = (tagCount[t] || 0) + 1
    }
  }
  return tagCount
}

export function getAllAuthors(): Author[] {
  const files = getMdxFiles(AUTHORS_DIR)
  return files.map((filePath) => {
    const raw = fs.readFileSync(filePath, 'utf-8')
    const { data, content } = matter(raw)
    const slugPath = path.basename(filePath).replace(/\.(mdx|md)$/, '')
    return {
      name: data.name,
      avatar: data.avatar,
      occupation: data.occupation,
      company: data.company,
      email: data.email,
      twitter: data.twitter,
      linkedin: data.linkedin,
      github: data.github,
      layout: data.layout,
      slug: slugPath,
      body: content,
    } satisfies Author
  })
}

export function getAuthorBySlug(slug: string): Author | undefined {
  return getAllAuthors().find((a) => a.slug === slug)
}

export function formatDate(date: string, locale = 'en-US'): string {
  return new Date(date).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}
```

- [ ] **Step 3: Create lib/mdx.ts — MDX compilation**

```ts
import { compileMDX } from '@mdx-js/mdx'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeSlug from 'rehype-slug'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypeKatex from 'rehype-katex'
import rehypePrismPlus from 'rehype-prism-plus'

export async function compileMdxContent(source: string) {
  const result = await compileMDX({
    source,
    options: {
      remarkPlugins: [remarkGfm, remarkMath],
      rehypePlugins: [
        rehypeSlug,
        rehypeAutolinkHeadings,
        rehypeKatex,
        [rehypePrismPlus, { defaultLanguage: 'js', ignoreMissing: true }],
      ],
    },
  })
  return result
}
```

Note: The exact MDX rendering approach (RSC-compatible `next-mdx-remote/rsc` vs compiled) will be refined during implementation based on what works best with Next.js 15's App Router. The key interface — `getPostBySlug()` returns a `BlogPost` with a `body` string — stays the same regardless.

- [ ] **Step 4: Update tsconfig.json path aliases**

Remove the contentlayer path alias. Update:

```json
"paths": {
  "@/components/*": ["components/*"],
  "@/data/*": ["data/*"],
  "@/layouts/*": ["layouts/*"],
  "@/css/*": ["css/*"],
  "@/lib/*": ["lib/*"]
}
```

- [ ] **Step 5: Update all page files to use new content pipeline**

Update imports in all page files. Replace:

- `import { allBlogs } from 'contentlayer/generated'` → `import { getAllPosts } from '@/lib/content'`
- `import { allAuthors } from 'contentlayer/generated'` → `import { getAllAuthors, getAuthorBySlug } from '@/lib/content'`
- `from 'pliny/utils/contentlayer'` → `from '@/lib/content'`
- `from 'pliny/utils/formatDate'` → `import { formatDate } from '@/lib/content'`
- `sortPosts(allBlogs)` → `getAllPosts()` (already sorted)
- `allCoreContent(...)` → remove wrapper (no longer needed)

Files to update: `app/page.tsx`, `app/Main.tsx`, `app/blog/page.tsx`, `app/blog/[...slug]/page.tsx`, `app/blog/page/[page]/page.tsx`, `app/tags/page.tsx`, `app/tags/[tag]/page.tsx`, `app/about/page.tsx`

- [ ] **Step 6: Delete old content infrastructure**

Delete:

- `contentlayer.config.ts`
- `lib/content-stub.ts`
- `lib/pliny-stub.ts`
- `lib/pliny-ui-stub.tsx`
- `.contentlayer/` directory (if it exists)

- [ ] **Step 7: Verify build with real content**

Run: `yarn build`

Expected: Build succeeds. Blog posts are loaded from `data/blog/`. The homepage shows posts. Individual post pages render.

- [ ] **Step 8: Verify dev server and content rendering**

Run: `yarn dev`

Navigate to:

- `/` — should show recent posts
- `/blog` — should list all posts
- `/blog/[any-post-slug]` — should render MDX content
- `/about` — should show author info

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: replace Contentlayer with native MDX pipeline

Remove contentlayer, next-contentlayer, and pliny.
Add lib/content.ts for typed content queries.
Blog posts render via @next/mdx."
```

---

## Phase 3: Site Redesign

### Task 4: New navigation and layout structure

**Files:**

- Modify: `data/headerNavLinks.ts`
- Modify: `components/Header.tsx`
- Modify: `components/MobileNav.tsx`
- Modify: `components/Footer.tsx`
- Modify: `components/SectionContainer.tsx`
- Modify: `app/layout.tsx`

**Context:** Navigation changes from blog-first to portfolio-hub. Nav items: Home, Projects, Blog, About. Abbreviated nav labels (PRJ, LOG, ABT) on desktop for the brutalist aesthetic. Logo uses the waveform mark + "ULTRARED" in tracked uppercase.

- [ ] **Step 1: Update nav links**

Update `data/headerNavLinks.ts`:

```ts
const headerNavLinks = [
  { href: '/projects', title: 'Projects', short: 'PRJ' },
  { href: '/blog', title: 'Blog', short: 'LOG' },
  { href: '/about', title: 'About', short: 'ABT' },
]

export default headerNavLinks
```

Remove Tags from top-level nav (still accessible via blog tag links).

- [ ] **Step 2: Redesign Header component**

Rewrite `components/Header.tsx` with the brutalist aesthetic:

- Waveform logo SVG (white on dark, black on light) + "ULTRARED" in `font-extrabold tracking-[0.2em] uppercase text-sm`
- Nav links use the `short` label on desktop, `title` on mobile
- Theme toggle remains
- Remove search button for now (will rebuild later if needed)
- No bottom border — clean separation via whitespace

The header should use monospace-adjacent styling for nav items: `font-medium text-xs tracking-widest uppercase text-neutral-500 dark:text-neutral-500`.

- [ ] **Step 3: Redesign Footer component**

Simplify `components/Footer.tsx`:

- Remove newsletter form (was from pliny)
- Keep social icons (mail, github, linkedin, twitter)
- Minimal copyright line in monospace
- Remove "Thanks to Tailwind Nextjs Theme!" credit link

- [ ] **Step 4: Update layout wrapper**

Modify `components/SectionContainer.tsx` to use full-width with padding instead of max-width container — the brutalist style needs room to breathe:

```tsx
export default function SectionContainer({ children }: { children: React.ReactNode }) {
  return <section className="mx-auto max-w-4xl px-6 sm:px-8">{children}</section>
}
```

Update `app/layout.tsx`:

- Remove pliny `SearchProvider` and `Analytics` imports
- Remove `pliny/search/algolia.css` import
- Set body classes to: `bg-white text-black antialiased dark:bg-black dark:text-white`
- Keep `next-themes` ThemeProviders
- Keep Space Grotesk font (used for headings)

- [ ] **Step 5: Verify navigation works**

Run: `yarn dev`

Expected: Header shows waveform logo + ULTRARED, nav links (PRJ / LOG / ABT), theme toggle. Footer shows social icons + copyright. All nav links route correctly.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: redesign navigation and layout

Brutalist header with waveform logo and tracked uppercase nav.
Simplified footer. Full-width layout."
```

---

### Task 5: Homepage redesign — hero + featured projects

**Files:**

- Modify: `app/page.tsx`
- Rewrite: `app/Main.tsx` → rename to `app/Hero.tsx`
- Modify: `data/projectsData.ts`

**Context:** The homepage becomes a portfolio landing page, not a blog feed. Hero section with "BEYOND THE / visible spectrum." in brutalist typography. Below that, featured project cards with numbered indices and spectrum-colored accents. No blog posts on homepage.

- [ ] **Step 1: Update projectsData with real structure**

Update `data/projectsData.ts`:

```ts
export interface Project {
  title: string
  description: string
  tech: string
  href?: string
  repo?: string
  featured?: boolean
}

const projectsData: Project[] = [
  // User to fill in real projects — these are placeholders
  {
    title: 'Project Alpha',
    description: 'Fast deployment CLI',
    tech: 'rust / cli',
    href: 'https://github.com/juharin/project-alpha',
    repo: 'https://github.com/juharin/project-alpha',
    featured: true,
  },
  {
    title: 'Project Beta',
    description: 'Real-time data visualizer',
    tech: 'typescript / react',
    href: 'https://github.com/juharin/project-beta',
    repo: 'https://github.com/juharin/project-beta',
    featured: true,
  },
  {
    title: 'Project Gamma',
    description: 'Markdown note-taking app',
    tech: 'go / tui',
    href: 'https://github.com/juharin/project-gamma',
    repo: 'https://github.com/juharin/project-gamma',
    featured: true,
  },
]

export default projectsData
```

- [ ] **Step 2: Create Hero component**

Delete `app/Main.tsx`. Create `app/Hero.tsx`:

```tsx
import Link from '@/components/Link'
import projectsData from '@/data/projectsData'

// Spectrum colors for project indices — infrared → ultraviolet
const spectrumColors = ['#ff1744', '#d500f9', '#651fff', '#2979ff', '#00e5ff']

export default function Hero() {
  const featured = projectsData.filter((p) => p.featured)

  return (
    <div className="pt-12 pb-16">
      {/* Hero */}
      <div className="mb-16">
        <p className="mb-4 font-mono text-xs text-neutral-400 dark:text-neutral-600">
          {'// wavelength > 700nm'}
        </p>
        <h1 className="text-5xl leading-[0.95] font-black tracking-tighter text-black sm:text-7xl dark:text-white">
          BEYOND THE
        </h1>
        <p className="text-5xl leading-[0.95] font-thin tracking-tight italic sm:text-7xl">
          <span className="bg-gradient-to-br from-[#ff1744] via-[#d500f9] to-[#651fff] bg-clip-text text-transparent dark:from-[#ff1744] dark:via-[#d500f9] dark:to-[#651fff]">
            visible spectrum.
          </span>
        </p>
        <p className="mt-6 font-mono text-sm text-neutral-500 dark:text-neutral-500">
          Software engineer · maker of things
        </p>
      </div>

      {/* Featured projects grid */}
      <div className="grid grid-cols-1 gap-px bg-neutral-200 sm:grid-cols-3 dark:bg-neutral-800">
        {featured.map((project, i) => (
          <div key={project.title} className="bg-white p-5 dark:bg-black">
            <p className="mb-1 font-mono text-xs" style={{ color: spectrumColors[i] }}>
              {String(i + 1).padStart(2, '0')}
            </p>
            <h2 className="text-sm font-bold text-black dark:text-white">{project.title}</h2>
            <p className="mt-1 text-xs text-neutral-500">{project.tech}</p>
            {project.href && (
              <Link
                href={project.href}
                className="mt-2 inline-block font-mono text-xs text-neutral-400 hover:text-black dark:hover:text-white"
              >
                view →
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Update app/page.tsx**

```tsx
import Hero from './Hero'

export default function Page() {
  return <Hero />
}
```

Remove the contentlayer/blog imports — homepage no longer shows posts.

- [ ] **Step 4: Verify homepage renders**

Run: `yarn dev`

Expected: Homepage shows the brutalist hero with "BEYOND THE / visible spectrum." in the gradient. Featured projects grid below with spectrum-colored numbers.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: redesign homepage as portfolio landing

Brutalist hero with spectrum gradient typography.
Featured projects grid with numbered indices."
```

---

### Task 6: Projects page redesign

**Files:**

- Modify: `app/projects/page.tsx`
- Modify: `components/Card.tsx` → rewrite as `components/ProjectCard.tsx`

**Context:** Projects page shows all projects in the card-style layout (option B from brainstorming). Each project gets: name, description, tech stack tags, repo link. The spectrum color system assigns each project a unique accent from the infrared→ultraviolet range.

- [ ] **Step 1: Create ProjectCard component**

Create `components/ProjectCard.tsx`:

```tsx
import Link from '@/components/Link'
import type { Project } from '@/data/projectsData'

interface ProjectCardProps {
  project: Project
  index: number
  accentColor: string
}

export default function ProjectCard({ project, index, accentColor }: ProjectCardProps) {
  return (
    <div className="border border-neutral-200 p-6 dark:border-neutral-800">
      <div className="mb-3 flex items-start justify-between">
        <p className="font-mono text-xs" style={{ color: accentColor }}>
          {String(index + 1).padStart(2, '0')}
        </p>
        {project.repo && (
          <Link
            href={project.repo}
            className="font-mono text-xs text-neutral-400 hover:text-black dark:hover:text-white"
          >
            repo →
          </Link>
        )}
      </div>
      <h3 className="mb-1 text-lg font-bold text-black dark:text-white">{project.title}</h3>
      <p className="mb-3 text-sm text-neutral-500">{project.description}</p>
      <p className="font-mono text-xs text-neutral-400">{project.tech}</p>
    </div>
  )
}
```

- [ ] **Step 2: Rewrite projects page**

Update `app/projects/page.tsx`:

```tsx
import projectsData from '@/data/projectsData'
import ProjectCard from '@/components/ProjectCard'
import { genPageMetadata } from 'app/seo'

const spectrumColors = ['#ff1744', '#d500f9', '#651fff', '#2979ff', '#00e5ff']

export const metadata = genPageMetadata({ title: 'Projects' })

export default function Projects() {
  return (
    <div className="pt-12 pb-16">
      <h1 className="mb-2 text-4xl font-black tracking-tighter text-black sm:text-5xl dark:text-white">
        PROJECTS
      </h1>
      <p className="mb-12 font-mono text-sm text-neutral-500">Things I've built and am building</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {projectsData.map((project, i) => (
          <ProjectCard
            key={project.title}
            project={project}
            index={i}
            accentColor={spectrumColors[i % spectrumColors.length]}
          />
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Delete old Card.tsx**

Delete `components/Card.tsx` (replaced by `ProjectCard.tsx`).

- [ ] **Step 4: Verify projects page**

Run: `yarn dev`, navigate to `/projects`.

Expected: Page shows "PROJECTS" heading, project cards with spectrum-colored indices, repo links, tech tags.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: redesign projects page with spectrum-accented cards"
```

---

### Task 7: Blog listing and post pages

**Files:**

- Modify: `app/blog/page.tsx`
- Modify: `app/blog/[...slug]/page.tsx`
- Modify: `layouts/PostLayout.tsx`
- Modify: `layouts/ListLayoutWithTags.tsx`
- Delete: `app/blog/page/[page]/page.tsx` (simplify — remove pagination for now, can add back later)

**Context:** Blog page gets the brutalist treatment but stays functional. Post listing is a clean vertical list with date, title, and tags. Individual posts use the existing layout structure but with updated typography and colors.

- [ ] **Step 1: Simplify blog listing page**

Update `app/blog/page.tsx` to use the new content pipeline and brutalist styling:

```tsx
import Link from '@/components/Link'
import Tag from '@/components/Tag'
import { getAllPosts, formatDate } from '@/lib/content'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({ title: 'Blog' })

export default function BlogPage() {
  const posts = getAllPosts()

  return (
    <div className="pt-12 pb-16">
      <h1 className="mb-2 text-4xl font-black tracking-tighter text-black sm:text-5xl dark:text-white">
        LOG
      </h1>
      <p className="mb-12 font-mono text-sm text-neutral-500">
        Writing on tech, leadership, and whatever else
      </p>
      <div className="space-y-8">
        {posts.map((post) => (
          <article key={post.slug} className="group">
            <div className="flex items-baseline gap-4">
              <time className="shrink-0 font-mono text-xs text-neutral-400" dateTime={post.date}>
                {formatDate(post.date)}
              </time>
              <div>
                <h2 className="text-lg font-bold">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="text-black group-hover:text-[#ff1744] dark:text-white dark:group-hover:text-[#ff1744]"
                  >
                    {post.title}
                  </Link>
                </h2>
                {post.summary && <p className="mt-1 text-sm text-neutral-500">{post.summary}</p>}
                <div className="mt-2 flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span key={tag} className="font-mono text-xs text-neutral-400">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Update individual blog post page**

Update `app/blog/[...slug]/page.tsx` to use the new content pipeline. The post page should:

- Load the post by slug via `getPostBySlug()`
- Render the MDX content
- Show title, date, reading time, tags
- Keep prev/next navigation
- Keep comments (Giscus)

This will require integrating the MDX compilation from `lib/mdx.ts` or using `next-mdx-remote/rsc` for server-component-compatible MDX rendering. The exact approach depends on what works with the App Router — the implementer should try `next-mdx-remote/rsc` first as it's the most ergonomic:

```bash
yarn add next-mdx-remote
```

Then in the page component, use:

```tsx
import { MDXRemote } from 'next-mdx-remote/rsc'
import { getPostBySlug, getAllPosts } from '@/lib/content'
```

- [ ] **Step 3: Update PostLayout with brutalist styling**

Update `layouts/PostLayout.tsx`:

- Title in heavy black weight with tight tracking
- Date and reading time in monospace
- Tags as `#tag` in monospace
- Remove the author sidebar (unnecessary for a personal site — it's always you)
- Keep prev/next post links

- [ ] **Step 4: Remove pagination**

Delete `app/blog/page/[page]/page.tsx` directory. For a personal blog with ~15 posts, pagination is YAGNI. Can be added back when needed.

- [ ] **Step 5: Verify blog pages**

Run: `yarn dev`

Navigate to `/blog` — should show all posts. Click into a post — should render MDX content with syntax highlighting.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: redesign blog listing and post pages

Brutalist blog listing with monospace dates.
Simplified post layout, removed pagination."
```

---

### Task 8: About page

**Files:**

- Modify: `app/about/page.tsx`
- Modify: `layouts/AuthorLayout.tsx`

**Context:** About page becomes a personal intro / CV-style page. Uses the author data from `data/authors/default.mdx` but with updated layout. Heavy name, monospace role, social links, then the MDX bio content.

- [ ] **Step 1: Redesign About page**

Update `app/about/page.tsx` and `layouts/AuthorLayout.tsx` with:

- Name in heavy black weight
- Occupation/role in monospace
- Social links as minimal monospace text links (not icon buttons)
- Bio content rendered from MDX

- [ ] **Step 2: Verify about page**

Run: `yarn dev`, navigate to `/about`.

Expected: Shows author name, role, links, bio content.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: redesign about page with brutalist layout"
```

---

### Task 9: Dark/light mode color system

**Files:**

- Modify: `css/tailwind.css`
- Modify: `components/ThemeSwitch.tsx`

**Context:** Lock in the final color system across both modes.

Dark mode:

- Background: `#000000` (pure black)
- Text: `#f0f0f0` / `#ffffff`
- Muted text: `#444444` / `#555555`
- Card dividers: `rgba(255,255,255,0.05)`
- Spectrum accent gradient: `#ff1744` → `#d500f9` → `#651fff`

Light mode:

- Background: `#fafafa` (near-white)
- Text: `#0a0a0a`
- Muted text: `#aaaaaa`
- Card dividers: `rgba(0,0,0,0.06)`
- Spectrum accent gradient (deeper): `#d50000` → `#aa00ff` → `#6200ea`

- [ ] **Step 1: Define CSS custom properties for spectrum colors**

Add to `css/tailwind.css` within `@theme`:

```css
/* Spectrum accent system */
--color-spectrum-red: #ff1744;
--color-spectrum-violet: #d500f9;
--color-spectrum-indigo: #651fff;
--color-spectrum-blue: #2979ff;
--color-spectrum-cyan: #00e5ff;
```

- [ ] **Step 2: Update ThemeSwitch styling**

Update `components/ThemeSwitch.tsx` to match the brutalist aesthetic — minimal icon, no background circle, just a clean toggle.

- [ ] **Step 3: Verify both modes**

Run: `yarn dev`

Toggle between dark and light modes on every page. Verify:

- Backgrounds are pure black / near-white
- Text contrast is strong
- Spectrum gradients render correctly in both modes
- Navigation and project cards look correct

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: finalize dark/light color system with spectrum accents"
```

---

## Phase 4: Cleanup

### Task 10: Remove unused code and files

**Files:**

- Delete: `components/SearchButton.tsx` (search removed for now)
- Delete: `components/ScrollTopAndComment.tsx` (can add back later)
- Delete: `components/PageTitle.tsx` (headings are now inline)
- Delete: `layouts/PostSimple.tsx` (unused)
- Delete: `layouts/PostBanner.tsx` (unused)
- Delete: `layouts/ListLayout.tsx` (unused — only ListLayoutWithTags was used)
- Delete: `app/api/newsletter/route.ts` (pliny newsletter removed)
- Delete: `data/references-data.bib` (if citation support removed)
- Modify: `scripts/postbuild.mjs` (remove contentlayer references)
- Delete: `app/tag-data.json` (was generated by contentlayer)
- Modify: `.eslintrc.js` → replace with `eslint.config.mjs` (ESLint 9 flat config)

- [ ] **Step 1: Delete unused components and layouts**

Delete all files listed above.

- [ ] **Step 2: Remove unused dependencies from package.json**

Remove any remaining unused packages:

- `rehype-citation` (if bib removed)
- `rehype-katex`, `remark-math` (if math support not needed — keep if any posts use it)
- `rehype-preset-minify` (no longer in the pipeline)
- `esbuild` (was for contentlayer)
- `image-size` (was for pliny's remarkImgToJsx)
- `@next/bundle-analyzer` (optional — keep if wanted)
- `husky`, `lint-staged` (keep if git hooks are wanted)
- `prettier-plugin-tailwindcss` (needs update for Tailwind v4 — check compatibility)
- `cross-env` (no longer needed with modern Node.js)

Update `package.json` scripts:

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint"
}
```

Run: `yarn install`

- [ ] **Step 3: Create minimal ESLint flat config**

Create `eslint.config.mjs`:

```js
import { dirname } from 'path'
import { fileURLToPath } from 'url'
import { FlatCompat } from '@eslint/eslintrc'

const __dirname = dirname(fileURLToPath(import.meta.url))
const compat = new FlatCompat({ baseDirectory: __dirname })

export default [...compat.extends('next/core-web-vitals', 'next/typescript')]
```

Delete `.eslintrc.js`.

- [ ] **Step 4: Final build verification**

Run: `yarn build`

Expected: Clean build, no warnings about missing modules. All pages generate correctly.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: remove unused code, update eslint config

Delete unused components, layouts, and dependencies.
Migrate to ESLint 9 flat config."
```

---

### Task 11: Update metadata and configuration

**Files:**

- Modify: `data/siteMetadata.js` → rename to `data/siteMetadata.ts`
- Modify: `app/layout.tsx`
- Modify: `app/robots.ts`
- Modify: `app/sitemap.ts`

- [ ] **Step 1: Update siteMetadata**

Convert `data/siteMetadata.js` to `data/siteMetadata.ts` with updated values:

```ts
const siteMetadata = {
  title: 'Ultrared',
  author: 'Juha Rinne',
  headerTitle: 'ULTRARED',
  description: 'Beyond the visible spectrum',
  language: 'en-us',
  theme: 'dark' as const, // default to dark — it's the primary mode
  siteUrl: 'https://ultrared.dev', // update when domain is set
  siteRepo: 'https://github.com/juharin/ultrared-blog_v2',
  siteLogo: '/static/images/logo.png',
  socialBanner: '/static/images/twitter-card.png',
  email: 'address@yoursite.com', // user to update
  github: 'https://github.com/juharin',
  twitter: 'https://twitter.com/juharinne',
  youtube: 'https://youtube.com/@juharinne',
  linkedin: 'https://www.linkedin.com/in/juha-rinne',
  instagram: 'https://www.instagram.com/juharinne',
  locale: 'en-US',
  analytics: {
    umamiAnalytics: {
      umamiWebsiteId: process.env.NEXT_UMAMI_ID,
      src: 'https://analytics.eu.umami.is/script.js',
    },
  },
  comments: {
    provider: 'giscus' as const,
    giscusConfig: {
      repo: process.env.NEXT_PUBLIC_GISCUS_REPO || '',
      repositoryId: process.env.NEXT_PUBLIC_GISCUS_REPOSITORY_ID || '',
      category: process.env.NEXT_PUBLIC_GISCUS_CATEGORY || '',
      categoryId: process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID || '',
      mapping: 'pathname' as const,
      reactions: '1',
      metadata: '0',
      theme: 'light',
      darkTheme: 'transparent_dark',
      lang: 'en',
    },
  },
}

export default siteMetadata
```

- [ ] **Step 2: Update layout.tsx metadata**

Update `app/layout.tsx` to use new site title and description. Set theme-color meta tags to match:

- Light: `#fafafa`
- Dark: `#000000`

- [ ] **Step 3: Verify metadata**

Run: `yarn dev`

Check page title, meta tags, and favicon rendering in browser dev tools.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: update site metadata and configuration

Rename to Ultrared, set dark as default theme,
update social links and analytics config."
```

---

## Implementation Notes

### Order of execution

Tasks 1–3 must be sequential (each depends on the previous). Tasks 4–9 can be done in any order after Task 3, but the suggested order above is logical. Task 10–11 should be last.

### What's deferred

- **Next.js 16 upgrade**: Do after everything is stable on 15. Will be a separate, smaller plan.
- **Search**: Removed for now. Can add back with a simple client-side search using the content pipeline.
- **Newsletter**: Removed. Can add back with a custom form if needed.
- **RSS feed**: The `scripts/postbuild.mjs` generates this — needs updating in a follow-up.
- **Individual project pages** (option C from brainstorming): Each project gets its own route with detailed write-up. Add when content exists.
- **Animated/interactive elements**: Waveform animations, hover effects, page transitions. Polish pass after core is working.

### Testing strategy

This is a personal portfolio site, not a SaaS product. Testing is visual verification via the dev server at each commit checkpoint. No unit test suite needed at this scale — the build itself is the primary test (TypeScript + Next.js static analysis catch most issues).

### Light mode gradient adjustment

The mockups showed deeper spectrum colors for light mode (`#d50000` → `#aa00ff` → `#6200ea` instead of `#ff1744` → `#d500f9` → `#651fff`). Implement this via CSS: use `dark:from-[#ff1744]` for dark and `from-[#d50000]` for light, or use CSS custom properties that switch with the `.dark` class.
