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
  filePath?: string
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
