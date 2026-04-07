# Ultrared Polish — Design Improvements

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix visual issues across the site — bigger layout, remove double logo, swap Twitter for Bluesky, restore profile pic, completely fix blog post typography, and add project detail pages with screenshots.

**Architecture:** Six independent tasks touching layout, icons, about page, prose styling, and a new dynamic route for project pages. The blog prose fix requires installing `@tailwindcss/typography` (currently missing — explains why blog content looks unstyled). Project detail pages will use MDX files in `data/projects/` similar to how blog posts work.

**Tech Stack:** Next.js 15, React 19, Tailwind CSS v4, @tailwindcss/typography v0.5, next-mdx-remote/rsc, gray-matter

---

### Task 1: Widen layout and scale up typography

Make the site feel expansive on large screens. The current `max-w-4xl` (56rem/896px) is too narrow — go to `max-w-6xl` (72rem/1152px). Scale up hero text to fill the wider canvas.

**Files:**
- Modify: `components/SectionContainer.tsx`
- Modify: `app/Hero.tsx`
- Modify: `app/projects/page.tsx`
- Modify: `layouts/ListLayoutWithTags.tsx`
- Modify: `layouts/AuthorLayout.tsx`

- [ ] **Step 1: Widen SectionContainer**

```tsx
// components/SectionContainer.tsx
export default function SectionContainer({ children }: { children: React.ReactNode }) {
  return <section className="mx-auto max-w-6xl px-6 sm:px-8 lg:px-12">{children}</section>
}
```

- [ ] **Step 2: Scale up Hero typography**

In `app/Hero.tsx`, increase the hero text sizes and project grid spacing:

```tsx
// Change the hero title line
<h1 className="text-6xl leading-[0.95] font-black tracking-tighter text-black sm:text-8xl lg:text-9xl dark:text-white">

// Change the gradient subtitle line
<p className="text-6xl leading-[0.95] font-thin tracking-tight italic sm:text-8xl lg:text-9xl">

// Change the subtitle
<p className="mt-8 font-mono text-base text-neutral-500">

// Change the featured grid gap to gap-1 and padding to p-6
```

- [ ] **Step 3: Scale up page headings across pages**

In all page headers (`app/projects/page.tsx`, `layouts/ListLayoutWithTags.tsx`, `layouts/AuthorLayout.tsx`), bump the heading:

```
text-5xl ... sm:text-6xl  →  text-6xl ... sm:text-7xl lg:text-8xl
```

- [ ] **Step 4: Commit**

```bash
git add components/SectionContainer.tsx app/Hero.tsx app/projects/page.tsx layouts/ListLayoutWithTags.tsx layouts/AuthorLayout.tsx
git commit -m "feat: widen layout to max-w-6xl and scale up typography"
```

---

### Task 2: Fix double logo in header

The header shows both an SVG logo and "ULTRARED" text. Remove the text, keep only the SVG. Make the SVG slightly bigger so it stands alone well.

**Files:**
- Modify: `components/Header.tsx`

- [ ] **Step 1: Remove text, enlarge SVG**

```tsx
// components/Header.tsx — change the logo link content
<Link href="/" aria-label="Ultrared">
  <div className="h-10 w-10">{isDark ? <LightLogo /> : <DarkLogo />}</div>
</Link>
```

Remove the entire `<span className="text-sm font-extrabold ...">ULTRARED</span>` and the wrapping flex/gap div. The SVG goes from `h-8 w-8` to `h-10 w-10`.

- [ ] **Step 2: Commit**

```bash
git add components/Header.tsx
git commit -m "fix: remove duplicate text logo from header"
```

---

### Task 3: Replace Twitter with Bluesky

Add a Bluesky SVG icon component, replace Twitter references in footer, about layout, siteMetadata, and the icon registry.

**Files:**
- Modify: `components/social-icons/icons.tsx` (add Bluesky SVG)
- Modify: `components/social-icons/index.tsx` (register Bluesky, remove Twitter)
- Modify: `components/Footer.tsx` (swap twitter → bluesky)
- Modify: `layouts/AuthorLayout.tsx` (swap twitter → bluesky)
- Modify: `data/siteMetadata.js` (replace twitter URL with bluesky handle)
- Modify: `data/authors/default.mdx` (replace twitter with bluesky in frontmatter)
- Modify: `lib/content.ts` (Author type: twitter → bluesky)

- [ ] **Step 1: Add Bluesky SVG icon**

Add to `components/social-icons/icons.tsx`:

```tsx
export function Bluesky(svgProps: SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" {...svgProps}>
      <path d="M12 10.8c-1.087-2.114-4.046-6.053-6.798-7.995C2.566.944 1.561 1.266.902 1.565.139 1.908 0 3.08 0 3.768c0 .69.378 5.65.624 6.479.785 2.627 3.6 3.476 6.153 3.14-4.4.679-7.34 2.756-4.157 7.538 3.382 4.065 5.19.614 6.16-1.73.164-.397.302-.79.408-1.135a8.856 8.856 0 0 1 .408 1.136c.97 2.343 2.779 5.794 6.16 1.73 3.183-4.783.243-6.86-4.157-7.54 2.553.337 5.368-.512 6.153-3.14.246-.828.624-5.788.624-6.478 0-.69-.139-1.861-.902-2.206-.659-.298-1.664-.62-4.3 1.24C10.046 4.748 7.087 8.687 6 10.8" />
    </svg>
  )
}
```

- [ ] **Step 2: Register Bluesky in icon index, remove Twitter**

In `components/social-icons/index.tsx`:
- Add `Bluesky` to the import from `./icons`
- Add `bluesky: Bluesky` to the components map
- Remove `Twitter` import and `twitter: Twitter` entry (or keep for backward compat — cleaner to remove)

- [ ] **Step 3: Update siteMetadata**

In `data/siteMetadata.js`:
- Remove: `twitter: 'https://twitter.com/juharinne'`
- Add: `bluesky: 'https://bsky.app/profile/juharinne.bsky.social'`

- [ ] **Step 4: Update Author type in content pipeline**

In `lib/content.ts`:
- In the `Author` type: change `twitter?: string` to `bluesky?: string`
- In `readAllAuthors()`: change `twitter: data.twitter` to `bluesky: data.bluesky`

- [ ] **Step 5: Update author frontmatter**

In `data/authors/default.mdx`, replace:
```
twitter: https://twitter.com/juharinne
```
with:
```
bluesky: https://bsky.app/profile/juharinne.bsky.social
```

- [ ] **Step 6: Update Footer and AuthorLayout**

In `components/Footer.tsx`:
```tsx
<SocialIcon kind="bluesky" href={siteMetadata.bluesky} size={6} />
```
(replace the twitter line)

In `layouts/AuthorLayout.tsx`:
- Destructure `bluesky` instead of `twitter` from content
- Render `<SocialIcon kind="bluesky" href={bluesky} size={5} />`

- [ ] **Step 7: Commit**

```bash
git add components/social-icons/icons.tsx components/social-icons/index.tsx components/Footer.tsx layouts/AuthorLayout.tsx data/siteMetadata.js data/authors/default.mdx lib/content.ts
git commit -m "feat: replace Twitter with Bluesky across the site"
```

---

### Task 4: Restore profile picture on About page

The avatar path exists in `data/authors/default.mdx` frontmatter (`/static/images/profile_500x500.jpg`) and the file exists at `public/static/images/profile_500x500.jpg`. The `AuthorLayout` just doesn't render it.

**Files:**
- Modify: `layouts/AuthorLayout.tsx`

- [ ] **Step 1: Add avatar to AuthorLayout**

```tsx
import Image from '@/components/Image'

// Destructure avatar from content
const { name, avatar, occupation, email, bluesky, linkedin, github } = content

// Add avatar before or beside the heading — brutalist style, square, no rounding:
{avatar && (
  <div className="mb-8">
    <Image
      src={avatar}
      alt={name || 'Profile'}
      width={120}
      height={120}
      className="h-28 w-28 object-cover grayscale"
    />
  </div>
)}
```

Place the avatar `<div>` at the top of the header section, before the `<h1>`. Square crop, grayscale filter fits the brutalist aesthetic. No border-radius.

- [ ] **Step 2: Commit**

```bash
git add layouts/AuthorLayout.tsx
git commit -m "feat: restore profile picture on about page"
```

---

### Task 5: Fix blog post content styling

**Critical issue:** `@tailwindcss/typography` is not installed. The `prose` and `prose-invert` classes used in all post layouts (`PostLayout.tsx`, `PostSimple.tsx`, `PostBanner.tsx`) are doing nothing. Blog post content has no typographic styling — no heading sizes, no paragraph spacing, no list styles, no blockquote styling.

**Files:**
- Modify: `package.json` (add @tailwindcss/typography)
- Modify: `css/tailwind.css` (import typography plugin + customize for brutalist style)
- Modify: `layouts/PostLayout.tsx` (enhance prose container classes)
- Modify: `layouts/PostSimple.tsx` (same)
- Modify: `layouts/PostBanner.tsx` (same)

- [ ] **Step 1: Install @tailwindcss/typography**

```bash
yarn add @tailwindcss/typography
```

- [ ] **Step 2: Import typography plugin in tailwind.css**

Add at the top of `css/tailwind.css`, right after the tailwindcss import:

```css
@import 'tailwindcss';
@plugin '@tailwindcss/typography';
```

- [ ] **Step 3: Customize prose for brutalist aesthetic**

Add to `css/tailwind.css` after the `@variant dark` line, custom prose overrides:

```css
/* Brutalist prose overrides */
.prose {
  --tw-prose-body: theme(--color-neutral-600);
  --tw-prose-headings: theme(--color-black);
  --tw-prose-links: theme(--color-black);
  --tw-prose-bold: theme(--color-black);
  --tw-prose-code: theme(--color-black);
  --tw-prose-pre-bg: theme(--color-neutral-100);
  --tw-prose-pre-code: theme(--color-neutral-800);
  --tw-prose-quotes: theme(--color-neutral-600);
  --tw-prose-quote-borders: theme(--color-neutral-300);
  --tw-prose-counters: theme(--color-neutral-400);
  --tw-prose-bullets: theme(--color-neutral-400);
  --tw-prose-hr: theme(--color-neutral-200);
  --tw-prose-th-borders: theme(--color-neutral-300);
  --tw-prose-td-borders: theme(--color-neutral-200);
}

:where(.dark) .prose {
  --tw-prose-body: theme(--color-neutral-400);
  --tw-prose-headings: theme(--color-white);
  --tw-prose-links: theme(--color-white);
  --tw-prose-bold: theme(--color-white);
  --tw-prose-code: theme(--color-white);
  --tw-prose-pre-bg: theme(--color-neutral-900);
  --tw-prose-pre-code: theme(--color-neutral-200);
  --tw-prose-quotes: theme(--color-neutral-400);
  --tw-prose-quote-borders: theme(--color-neutral-700);
  --tw-prose-counters: theme(--color-neutral-600);
  --tw-prose-bullets: theme(--color-neutral-600);
  --tw-prose-hr: theme(--color-neutral-800);
  --tw-prose-th-borders: theme(--color-neutral-700);
  --tw-prose-td-borders: theme(--color-neutral-800);
}

/* Make prose headings track tighter (brutalist) */
.prose :where(h1, h2, h3, h4):not(:where([class~='not-prose'], [class~='not-prose'] *)) {
  font-weight: 900;
  letter-spacing: -0.025em;
}

/* Prose links: underline, no color change */
.prose :where(a):not(:where([class~='not-prose'], [class~='not-prose'] *)) {
  text-decoration: underline;
  text-underline-offset: 2px;
}

/* Prose code inline: monospace with subtle background */
.prose :where(code):not(:where(pre *, [class~='not-prose'], [class~='not-prose'] *)) {
  font-weight: 500;
  padding: 0.125rem 0.375rem;
  border-radius: 0.25rem;
  background-color: var(--tw-prose-pre-bg);
}

/* Blockquote: left border, no italic */
.prose :where(blockquote):not(:where([class~='not-prose'], [class~='not-prose'] *)) {
  font-style: normal;
  border-left-width: 3px;
}
```

- [ ] **Step 4: Update prose container classes in layouts**

In all three post layouts, update the prose container:

```tsx
<div className="prose prose-lg dark:prose-invert max-w-none">{children}</div>
```

The `prose-lg` gives larger, more readable body text that fills the wider layout.

- [ ] **Step 5: Verify in browser**

Open a blog post (e.g. `/blog/code-sample`) and confirm:
- Headings are bold and properly sized
- Code blocks have syntax highlighting
- Paragraphs have spacing
- Links are underlined
- Lists have bullets/numbers
- Blockquotes have left border

- [ ] **Step 6: Commit**

```bash
git add package.json yarn.lock css/tailwind.css layouts/PostLayout.tsx layouts/PostSimple.tsx layouts/PostBanner.tsx
git commit -m "feat: install typography plugin and style blog post content"
```

---

### Task 6: Add project detail pages

Create individual project pages at `/projects/[slug]` with MDX content, screenshots, and brutalist styling. Projects will be defined as MDX files in `data/projects/` with frontmatter.

**Files:**
- Modify: `data/projectsData.ts` (add `slug` field to Project interface and data)
- Create: `data/projects/project-alpha.mdx` (sample project page)
- Create: `data/projects/project-beta.mdx` (sample project page)
- Create: `data/projects/project-gamma.mdx` (sample project page)
- Modify: `lib/content.ts` (add project content pipeline: getAllProjects, getProjectBySlug)
- Create: `app/projects/[slug]/page.tsx` (dynamic project detail page)
- Modify: `components/ProjectCard.tsx` (link to internal detail page)
- Modify: `app/Hero.tsx` (link featured projects to detail page)

- [ ] **Step 1: Extend Project interface with slug and images**

In `data/projectsData.ts`, add `slug` and `images` fields:

```ts
export interface Project {
  title: string
  description: string
  tech: string
  slug: string
  href?: string
  repo?: string
  featured?: boolean
  images?: string[]
}

const projectsData: Project[] = [
  {
    title: 'Project Alpha',
    description: 'Fast deployment CLI',
    tech: 'rust / cli',
    slug: 'project-alpha',
    href: 'https://github.com/juharin/project-alpha',
    repo: 'https://github.com/juharin/project-alpha',
    featured: true,
    images: ['/static/images/ocean.jpeg'],
  },
  {
    title: 'Project Beta',
    description: 'Real-time data visualizer',
    tech: 'typescript / react',
    slug: 'project-beta',
    href: 'https://github.com/juharin/project-beta',
    repo: 'https://github.com/juharin/project-beta',
    featured: true,
    images: ['/static/images/ocean.jpeg'],
  },
  {
    title: 'Project Gamma',
    description: 'Markdown note-taking app',
    tech: 'go / tui',
    slug: 'project-gamma',
    href: 'https://github.com/juharin/project-gamma',
    repo: 'https://github.com/juharin/project-gamma',
    featured: true,
    images: ['/static/images/ocean.jpeg'],
  },
]

export default projectsData
```

Note: Using `ocean.jpeg` as a placeholder image since it already exists in `public/static/images/`.

- [ ] **Step 2: Create sample project MDX files**

Create `data/projects/project-alpha.mdx`:

```mdx
---
title: Project Alpha
---

A fast deployment CLI tool built in Rust. Designed for developers who want
zero-config deploys to any cloud provider.

## Features

- **Zero config** — sensible defaults for common frameworks
- **Multi-cloud** — deploy to AWS, GCP, or Azure with the same commands
- **Fast** — native Rust binary, deploys complete in seconds

## Getting Started

Install via cargo:

\`\`\`bash
cargo install project-alpha
\`\`\`

Then deploy:

\`\`\`bash
alpha deploy
\`\`\`
```

Create similar files for `project-beta.mdx` and `project-gamma.mdx` with placeholder content.

- [ ] **Step 3: Add project content pipeline**

Add to `lib/content.ts`:

```ts
const PROJECTS_DIR = path.join(process.cwd(), 'data/projects')

export type ProjectContent = {
  title: string
  slug: string
  body: string
}

export function getProjectContent(slug: string): ProjectContent | undefined {
  const filePath = path.join(PROJECTS_DIR, `${slug}.mdx`)
  if (!fs.existsSync(filePath)) {
    const mdPath = path.join(PROJECTS_DIR, `${slug}.md`)
    if (!fs.existsSync(mdPath)) return undefined
    const source = fs.readFileSync(mdPath, 'utf8')
    const { data, content } = matter(source)
    return { title: data.title ?? 'Untitled', slug, body: content }
  }
  const source = fs.readFileSync(filePath, 'utf8')
  const { data, content } = matter(source)
  return { title: data.title ?? 'Untitled', slug, body: content }
}
```

- [ ] **Step 4: Create dynamic project detail page**

Create `app/projects/[slug]/page.tsx`:

```tsx
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import type { PluggableList } from 'unified'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import Image from '@/components/Image'
import Link from '@/components/Link'
import { components } from '@/components/MDXComponents'
import { getProjectContent } from '@/lib/content'
import projectsData from '@/data/projectsData'
import siteMetadata from '@/data/siteMetadata'

const spectrumColors = ['#ff1744', '#d500f9', '#651fff', '#2979ff', '#00e5ff']

export async function generateStaticParams() {
  return projectsData.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata | undefined> {
  const { slug } = await params
  const project = projectsData.find((p) => p.slug === slug)
  if (!project) return
  return {
    title: project.title,
    description: project.description,
    openGraph: {
      title: project.title,
      description: project.description,
      siteName: siteMetadata.title,
      type: 'article',
    },
  }
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const projectIndex = projectsData.findIndex((p) => p.slug === slug)
  if (projectIndex === -1) return notFound()

  const project = projectsData[projectIndex]
  const color = spectrumColors[projectIndex % spectrumColors.length]
  const content = getProjectContent(slug)

  return (
    <article className="pt-12 pb-16">
      {/* Header */}
      <header className="mb-10">
        <span className="font-mono text-sm font-bold" style={{ color }}>
          {String(projectIndex + 1).padStart(2, '0')}
        </span>
        <h1 className="mt-1 text-4xl font-black tracking-tighter text-black sm:text-5xl lg:text-6xl dark:text-white">
          {project.title}
        </h1>
        <p className="mt-2 text-lg text-neutral-500 dark:text-neutral-400">
          {project.description}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <span className="font-mono text-sm text-neutral-400 dark:text-neutral-600">
            {project.tech}
          </span>
          {project.repo && (
            <Link
              href={project.repo}
              className="font-mono text-sm text-neutral-400 hover:text-black dark:hover:text-white"
            >
              repo →
            </Link>
          )}
          {project.href && (
            <Link
              href={project.href}
              className="font-mono text-sm text-neutral-400 hover:text-black dark:hover:text-white"
            >
              site →
            </Link>
          )}
        </div>
      </header>

      {/* Screenshots */}
      {project.images && project.images.length > 0 && (
        <div className="mb-10 grid grid-cols-1 gap-4">
          {project.images.map((img, i) => (
            <div key={i} className="relative aspect-video w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900">
              <Image
                src={img}
                alt={`${project.title} screenshot ${i + 1}`}
                fill
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}

      {/* MDX Content */}
      {content ? (
        <div className="prose prose-lg dark:prose-invert max-w-none">
          <MDXRemote
            source={content.body}
            components={components}
            options={{
              mdxOptions: {
                remarkPlugins: [remarkGfm] as PluggableList,
              },
            }}
          />
        </div>
      ) : (
        <p className="font-mono text-sm text-neutral-500">
          No detailed description yet.
        </p>
      )}

      {/* Back link */}
      <div className="mt-12 border-t border-neutral-200 pt-6 dark:border-neutral-800">
        <Link
          href="/projects"
          className="font-mono text-sm text-neutral-400 hover:text-black dark:hover:text-white"
        >
          ← back to projects
        </Link>
      </div>
    </article>
  )
}
```

- [ ] **Step 5: Update ProjectCard and Hero to link to detail page**

In `components/ProjectCard.tsx`, change the title link to point to the internal project page:

```tsx
<Link href={`/projects/${project.slug}`} className="hover:underline">
  {project.title}
</Link>
```

And change the "view →" link at the bottom:

```tsx
<Link
  href={`/projects/${project.slug}`}
  className="font-mono text-xs text-neutral-400 hover:text-black dark:hover:text-white"
>
  view →
</Link>
```

Keep the "repo →" link pointing to `project.repo`.

In `app/Hero.tsx`, update the featured project link to point to the detail page:

```tsx
{project.href && (
  <Link
    href={`/projects/${project.slug}`}
    className="mt-2 inline-block font-mono text-xs text-neutral-400 hover:text-black dark:hover:text-white"
  >
    view →
  </Link>
)}
```

This requires adding `slug` to what's accessed from the project object. Since `projectsData` already has the slug field (from Step 1), this will work.

- [ ] **Step 6: Commit**

```bash
git add data/projectsData.ts data/projects/ lib/content.ts app/projects/[slug]/ components/ProjectCard.tsx app/Hero.tsx
git commit -m "feat: add project detail pages with MDX content and screenshots"
```
