// Temporary stubs for pliny utilities — replaced in Phase 2.

import type { Blog } from 'contentlayer/generated'

// Identity type — in pliny this strips internal fields, but our stub types don't have them.
export type CoreContent<T> = T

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
