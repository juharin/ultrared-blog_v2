import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import readingTime from 'reading-time'
import { slug as githubSlug } from 'github-slugger'
export { formatDate } from './utils'

const BLOG_DIR = path.join(process.cwd(), 'data/blog')
const AUTHORS_DIR = path.join(process.cwd(), 'data/authors')

export type BlogPost = {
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

export type Author = {
  name: string
  avatar?: string
  occupation?: string
  company?: string
  email?: string
  bluesky?: string
  linkedin?: string
  github?: string
  layout?: string
  slug: string
  body: string
}

// CoreContent is an alias — kept for layout compatibility
export type CoreContent<T> = T

function mdxFilesInDir(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const files: string[] = []
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...mdxFilesInDir(full))
    } else if (entry.isFile() && (entry.name.endsWith('.mdx') || entry.name.endsWith('.md'))) {
      files.push(full)
    }
  }
  return files
}

function slugFromFilePath(filePath: string, baseDir: string): string {
  const rel = path.relative(baseDir, filePath)
  return rel.replace(/\.(mdx|md)$/, '').replace(/\\/g, '/')
}

function buildStructuredData(post: Omit<BlogPost, 'structuredData'>): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    datePublished: post.date,
    dateModified: post.lastmod || post.date,
    description: post.summary,
    image: post.images?.[0],
    url: `/${post.path}`,
    author: [],
  }
}

let _allPostsCache: BlogPost[] | null = null

function readAllPosts(): BlogPost[] {
  if (_allPostsCache) return _allPostsCache
  const files = mdxFilesInDir(BLOG_DIR)
  const posts: BlogPost[] = files.map((filePath) => {
    const source = fs.readFileSync(filePath, 'utf8')
    const { data, content } = matter(source)
    const slug = slugFromFilePath(filePath, BLOG_DIR)
    const rt = readingTime(content)

    const post: Omit<BlogPost, 'structuredData'> = {
      title: data.title ?? 'Untitled',
      date: data.date ? String(data.date) : '',
      tags: Array.isArray(data.tags) ? data.tags : [],
      lastmod: data.lastmod ? String(data.lastmod) : undefined,
      draft: data.draft ?? false,
      summary: data.summary,
      images: data.images,
      authors: data.authors,
      layout: data.layout,
      canonicalUrl: data.canonicalUrl,
      slug,
      path: `blog/${slug}`,
      filePath: path.relative(process.cwd(), filePath),
      readingTime: { text: rt.text, minutes: rt.minutes, words: rt.words },
      body: content,
    }
    return { ...post, structuredData: buildStructuredData(post) }
  })

  _allPostsCache = posts
  return posts
}

let _allAuthorsCache: Author[] | null = null

function readAllAuthors(): Author[] {
  if (_allAuthorsCache) return _allAuthorsCache
  const files = mdxFilesInDir(AUTHORS_DIR)
  const authors: Author[] = files.map((filePath) => {
    const source = fs.readFileSync(filePath, 'utf8')
    const { data, content } = matter(source)
    const slug = slugFromFilePath(filePath, AUTHORS_DIR)
    return {
      name: data.name ?? '',
      avatar: data.avatar,
      occupation: data.occupation,
      company: data.company,
      email: data.email,
      bluesky: data.bluesky,
      linkedin: data.linkedin,
      github: data.github,
      layout: data.layout,
      slug,
      body: content,
    }
  })
  _allAuthorsCache = authors
  return authors
}

export function getAllPosts(): BlogPost[] {
  const posts = readAllPosts()
  const isProd = process.env.NODE_ENV === 'production'
  const filtered = isProd ? posts.filter((p) => !p.draft) : posts
  return [...filtered].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return readAllPosts().find((p) => p.slug === slug)
}

export function getAllTags(): Record<string, number> {
  const posts = getAllPosts()
  const tagCounts: Record<string, number> = {}
  for (const post of posts) {
    for (const tag of post.tags) {
      const s = githubSlug(tag)
      tagCounts[s] = (tagCounts[s] ?? 0) + 1
    }
  }
  return tagCounts
}

export function getAllAuthors(): Author[] {
  return readAllAuthors()
}

export function getAuthorBySlug(slug: string): Author | undefined {
  return readAllAuthors().find((a) => a.slug === slug)
}

// --- Project content pipeline ---

const PROJECTS_DIR = path.join(process.cwd(), 'data/projects')

export type ProjectContent = {
  title: string
  slug: string
  body: string
}

export function getProjectContent(slug: string): ProjectContent | undefined {
  const mdxPath = path.join(PROJECTS_DIR, `${slug}.mdx`)
  const mdPath = path.join(PROJECTS_DIR, `${slug}.md`)
  const filePath = fs.existsSync(mdxPath) ? mdxPath : fs.existsSync(mdPath) ? mdPath : null
  if (!filePath) return undefined
  const source = fs.readFileSync(filePath, 'utf8')
  const { data, content } = matter(source)
  return { title: data.title ?? 'Untitled', slug, body: content }
}
