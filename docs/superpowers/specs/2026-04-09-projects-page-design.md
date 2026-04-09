# Projects Page: Real Project Data

**Date:** 2026-04-09
**Status:** Approved

## Summary

Replace placeholder project data with real GitHub projects. Adopt a data-only approach — no MDX detail pages. Projects are code repos; GitHub is the source of truth. The site surfaces them with brief descriptions.

## Data Model

```ts
export type ProjectStatus = 'active' | 'maintained' | 'experiment' | 'archived'
export type ProjectCategory = 'app' | 'tool' | 'experiment' | 'library'

export interface Project {
  title: string
  description: string       // one-liner for cards
  body: string              // 1-2 paragraphs for detail page (markdown string)
  tech: string              // e.g. "flutter / dart"
  slug: string
  repo: string              // GitHub URL (always required)
  href?: string             // optional live site / demo URL
  status: ProjectStatus
  category: ProjectCategory
  featured?: boolean
}
```

Changes from current interface:
- `repo` becomes required (every project has a GitHub link)
- `body` replaces MDX files — plain markdown string rendered on detail page
- `status` and `category` added
- `images` removed (not needed for medium-depth pages)

## Projects

Six projects, three featured on the homepage hero:

| Project | slug | tech | category | status | featured |
|---------|------|------|----------|--------|----------|
| Pack It Up | pack-it-up | flutter / dart | app | active | yes |
| Macodoro | macodoro | swift / macos | tool | active | yes |
| Embed Flutter | embed-flutter | flutter / dart | experiment | experiment | yes |
| Claude Usage | claude-usage | swift / macos | tool | active | no |
| Web Tricks | web-tricks | html / css / js | experiment | maintained | no |
| Ultrared | ultrared-blog | next.js / react | app | active | no |

Ordering: featured first, then the rest. Spectrum-colored indices (01–06) follow this order.

Each project gets a short `body` paragraph written from the repo descriptions.

## Card Design

Inline badges on the title line (option A from brainstorming):

```
01  Pack It Up  [app]  ● active
    Advanced cross-platform packing list app
    flutter / dart    repo →    view →
```

Status dot colors:
- `active` → `#4caf50` (green)
- `maintained` → `#ffc107` (amber)
- `experiment` → `#2979ff` (blue)
- `archived` → `#666` (gray)

Category rendered as a small bordered badge next to the title.

## Changes Required

### Modify

1. **`data/projectsData.ts`** — new interface, replace placeholder data with 6 real projects
2. **`components/ProjectCard.tsx`** — add inline status dot + category badge to title line
3. **`app/projects/[slug]/page.tsx`** — render `body` as markdown using `MDXRemote` with `source: project.body` (already used on this page, just changing the source from file content to the data field). Remove `getProjectContent` call and MDX file loading.
4. **`app/Hero.tsx`** — no structural change needed; picks up new featured projects from data

### Delete

5. **`data/projects/project-alpha.mdx`** — placeholder, no longer needed
6. **`data/projects/project-beta.mdx`** — placeholder, no longer needed
7. **`data/projects/project-gamma.mdx`** — placeholder, no longer needed
8. **`lib/content.ts`** — remove `getProjectContent` function (clean up if no other project-related exports remain; keep file if it serves blog content)

### No Change

- `/projects` page layout (list with spectrum indices)
- Homepage hero grid structure (3 featured projects)
- Brutalist typography and spectrum color scheme
- `/projects/[slug]` page structure (header, body, back link) — just swaps content source

## Design Decisions

| Decision | Choice | Why |
|----------|--------|-----|
| Data-only vs MDX | Data-only | Projects are GitHub repos, not articles. A `body` string is enough. Blog posts exist for prose. |
| Detail page depth | Medium (1-2 paragraphs + repo link) | Enough context without creating a maintenance burden |
| Status field | Colored dot + label | Compact, immediately scannable, fits brutalist aesthetic |
| Category field | Small bordered badge | Differentiates from status without competing visually |
| Images | Dropped | Not worth maintaining for medium-depth pages |
