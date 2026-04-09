# Projects Page: Real Project Data — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace placeholder project data with 6 real GitHub projects, add status/category badges to cards, switch detail pages from MDX files to inline data.

**Architecture:** Data-only approach — all project content lives in `data/projectsData.ts`. No MDX files for projects. Detail pages render `body` field via `MDXRemote`. Card component gains inline status dot and category badge.

**Tech Stack:** Next.js 15, React 19, TypeScript, Tailwind v4, next-mdx-remote v6

**Spec:** `docs/superpowers/specs/2026-04-09-projects-page-design.md`

---

### Task 1: Update project data model and content

**Files:**
- Modify: `data/projectsData.ts` (full rewrite)

- [ ] **Step 1: Replace `data/projectsData.ts` with new interface and real project data**

```ts
export type ProjectStatus = 'active' | 'maintained' | 'experiment' | 'archived'
export type ProjectCategory = 'app' | 'tool' | 'experiment' | 'library'

export interface Project {
  title: string
  description: string
  body: string
  tech: string
  slug: string
  repo: string
  href?: string
  status: ProjectStatus
  category: ProjectCategory
  featured?: boolean
}

export const statusColors: Record<ProjectStatus, string> = {
  active: '#4caf50',
  maintained: '#ffc107',
  experiment: '#2979ff',
  archived: '#666',
}

const projectsData: Project[] = [
  {
    title: 'Pack It Up',
    description: 'Advanced cross-platform packing list app',
    body: 'A feature-rich packing list application built with Flutter. Designed to make travel packing organized and stress-free across iOS and Android.',
    tech: 'flutter / dart',
    slug: 'pack-it-up',
    repo: 'https://github.com/juharin/pack-it-up',
    status: 'active',
    category: 'app',
    featured: true,
  },
  {
    title: 'Macodoro',
    description: 'Pomodoro timer app for macOS menu bar',
    body: 'A lightweight Pomodoro timer that lives in your macOS menu bar. Built with Swift and AppKit for a native experience with minimal footprint.',
    tech: 'swift / macos',
    slug: 'macodoro',
    repo: 'https://github.com/juharin/macodoro',
    status: 'active',
    category: 'tool',
    featured: true,
  },
  {
    title: 'Embed Flutter',
    description: 'Demo project for exploring embedding Flutter apps',
    body: 'An experiment in embedding Flutter modules into existing native iOS and Android applications. Explores the add-to-app workflow and platform channel communication.',
    tech: 'flutter / dart',
    slug: 'embed-flutter',
    repo: 'https://github.com/juharin/embed-flutter',
    status: 'experiment',
    category: 'experiment',
    featured: true,
  },
  {
    title: 'Claude Usage',
    description: 'Helper macOS menu bar widget for tracking Claude usage',
    body: 'A macOS menu bar widget that helps track Claude API and subscription usage. Built with Swift for a native menu bar experience.',
    tech: 'swift / macos',
    slug: 'claude-usage',
    repo: 'https://github.com/juharin/claude-usage',
    status: 'active',
    category: 'tool',
  },
  {
    title: 'Web Tricks',
    description: 'Vanilla HTML + CSS + JS web dev playground',
    body: 'A collection of small web development experiments using vanilla HTML, CSS, and JavaScript. No frameworks — just exploring what the platform gives you.',
    tech: 'html / css / js',
    slug: 'web-tricks',
    repo: 'https://github.com/juharin/web-tricks',
    status: 'maintained',
    category: 'experiment',
  },
  {
    title: 'Ultrared',
    description: 'This portfolio site',
    body: 'The site you are looking at. Built with Next.js, MDX, and Tailwind CSS. A personal portfolio and blog with a brutalist design aesthetic.',
    tech: 'next.js / react',
    slug: 'ultrared-blog',
    repo: 'https://github.com/juharin/ultrared-blog_v2',
    status: 'active',
    category: 'app',
  },
]

export default projectsData
```

- [ ] **Step 2: Verify the build still works (expect type errors in downstream files — that's fine for now)**

Run: `npx next build 2>&1 | head -40`
Expected: Type errors in `ProjectCard.tsx` and/or `app/projects/[slug]/page.tsx` due to removed `images` field. This confirms the data change propagated.

- [ ] **Step 3: Commit**

```bash
git add data/projectsData.ts
git commit -m "feat: replace placeholder projects with real GitHub repos"
```

---

### Task 2: Update ProjectCard with status and category badges

**Files:**
- Modify: `components/ProjectCard.tsx` (lines 1–57)

- [ ] **Step 1: Update ProjectCard to show inline status dot and category badge**

Replace the full contents of `components/ProjectCard.tsx` with:

```tsx
import Link from '@/components/Link'
import type { Project } from '@/data/projectsData'
import { statusColors } from '@/data/projectsData'

const spectrumColors = ['#ff1744', '#d500f9', '#651fff', '#2979ff', '#00e5ff']

export default function ProjectCard({ project, index }: { project: Project; index: number }) {
  const color = spectrumColors[index % spectrumColors.length]

  return (
    <div className="group border-b border-neutral-200 py-8 first:pt-0 last:border-b-0 dark:border-neutral-800">
      <div className="flex items-start gap-6">
        {/* Spectrum-colored index */}
        <span
          className="shrink-0 font-mono text-3xl leading-none font-bold sm:text-4xl"
          style={{ color }}
        >
          {String(index + 1).padStart(2, '0')}
        </span>

        <div className="min-w-0 flex-1">
          {/* Title + badges */}
          <div className="flex items-baseline gap-2.5 flex-wrap">
            <h2 className="text-lg font-bold tracking-tight text-black sm:text-xl dark:text-white">
              <Link href={`/projects/${project.slug}`} className="hover:underline">
                {project.title}
              </Link>
            </h2>
            <span className="font-mono text-[10px] text-neutral-400 border border-neutral-300 dark:border-neutral-700 px-1.5 py-0.5 rounded-sm">
              {project.category}
            </span>
            <span className="flex items-center gap-1 font-mono text-[10px]" style={{ color: statusColors[project.status] }}>
              <span>●</span>
              {project.status}
            </span>
          </div>

          {/* Description */}
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {project.description}
          </p>

          {/* Tech + links row */}
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <span className="font-mono text-xs text-neutral-400 dark:text-neutral-600">
              {project.tech}
            </span>
            <Link
              href={project.repo}
              className="font-mono text-xs text-neutral-400 hover:text-black dark:hover:text-white"
            >
              repo →
            </Link>
            <Link
              href={`/projects/${project.slug}`}
              className="font-mono text-xs text-neutral-400 hover:text-black dark:hover:text-white"
            >
              view →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify build compiles**

Run: `npx next build 2>&1 | tail -10`
Expected: May still have errors in `app/projects/[slug]/page.tsx` (Task 3 fixes that). ProjectCard itself should compile.

- [ ] **Step 3: Commit**

```bash
git add components/ProjectCard.tsx
git commit -m "feat: add status dot and category badge to project cards"
```

---

### Task 3: Update project detail page to use data body

**Files:**
- Modify: `app/projects/[slug]/page.tsx` (full rewrite)

- [ ] **Step 1: Replace the detail page to render `body` from data instead of MDX files**

Replace the full contents of `app/projects/[slug]/page.tsx` with:

```tsx
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import type { PluggableList } from 'unified'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import Link from '@/components/Link'
import { components } from '@/components/MDXComponents'
import projectsData, { statusColors } from '@/data/projectsData'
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

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const projectIndex = projectsData.findIndex((p) => p.slug === slug)
  if (projectIndex === -1) return notFound()

  const project = projectsData[projectIndex]
  const color = spectrumColors[projectIndex % spectrumColors.length]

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
          <span className="font-mono text-xs text-neutral-400 border border-neutral-300 dark:border-neutral-700 px-1.5 py-0.5 rounded-sm">
            {project.category}
          </span>
          <span
            className="flex items-center gap-1 font-mono text-xs"
            style={{ color: statusColors[project.status] }}
          >
            <span>●</span>
            {project.status}
          </span>
          <Link
            href={project.repo}
            className="font-mono text-sm text-neutral-400 hover:text-black dark:hover:text-white"
          >
            repo →
          </Link>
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

      {/* Body */}
      <div className="prose prose-lg dark:prose-invert max-w-none">
        <MDXRemote
          source={project.body}
          components={components}
          options={{
            mdxOptions: {
              remarkPlugins: [remarkGfm] as PluggableList,
            },
          }}
        />
      </div>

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

- [ ] **Step 2: Verify build compiles and all project pages generate**

Run: `npx next build 2>&1 | grep -E '(projects|Error)'`
Expected: All 6 project slugs listed under `/projects/[slug]`, no errors.

- [ ] **Step 3: Commit**

```bash
git add app/projects/[slug]/page.tsx
git commit -m "feat: render project detail from data body instead of MDX files"
```

---

### Task 4: Clean up removed project MDX pipeline

**Files:**
- Delete: `data/projects/project-alpha.mdx`
- Delete: `data/projects/project-beta.mdx`
- Delete: `data/projects/project-gamma.mdx`
- Modify: `lib/content.ts` (remove lines 174–192)

- [ ] **Step 1: Delete placeholder MDX files**

```bash
rm data/projects/project-alpha.mdx data/projects/project-beta.mdx data/projects/project-gamma.mdx
rmdir data/projects
```

- [ ] **Step 2: Remove project content pipeline from `lib/content.ts`**

Remove lines 174–192 (the `// --- Project content pipeline ---` section including the `PROJECTS_DIR` constant, `ProjectContent` type, and `getProjectContent` function).

The file should end after the `getAuthorBySlug` function (line 172).

- [ ] **Step 3: Verify full build passes cleanly**

Run: `npx next build`
Expected: Clean build, no errors, all 6 project pages generated.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: remove placeholder project MDX files and content pipeline"
```

---

### Task 5: Verify end-to-end

- [ ] **Step 1: Run dev server and spot-check pages**

Run: `npx next dev &`

Check these URLs visually:
- `http://localhost:3000/projects` — should show 6 projects with spectrum indices, status dots, category badges
- `http://localhost:3000/projects/pack-it-up` — detail page with body text, repo link, status/category
- `http://localhost:3000/projects/macodoro` — same
- `http://localhost:3000/` — homepage hero should show Pack It Up, Macodoro, Embed Flutter as the 3 featured projects

- [ ] **Step 2: Kill dev server**

```bash
kill %1
```

- [ ] **Step 3: Run production build one final time**

Run: `npx next build`
Expected: Clean build, all pages generated, no warnings.
