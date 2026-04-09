import { describe, it, expect, vi, beforeEach } from 'vitest'

// Reset module cache before each test so _allPostsCache is fresh
beforeEach(() => {
  vi.resetModules()
})

async function loadContent() {
  return await import('../content')
}

describe('getAllPosts', () => {
  it('returns posts sorted by date, newest first', async () => {
    const { getAllPosts } = await loadContent()
    const posts = getAllPosts()

    for (let i = 1; i < posts.length; i++) {
      const prev = new Date(posts[i - 1].date).getTime()
      const curr = new Date(posts[i].date).getTime()
      expect(prev).toBeGreaterThanOrEqual(curr)
    }
  })

  it('excludes drafts in production mode', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    const { getAllPosts } = await loadContent()
    const posts = getAllPosts()

    const drafts = posts.filter((p) => p.draft)
    expect(drafts).toHaveLength(0)
    // my-fancy-title is a draft — should be excluded
    expect(posts.find((p) => p.slug === 'my-fancy-title')).toBeUndefined()
    vi.unstubAllEnvs()
  })

  it('includes drafts in development mode', async () => {
    vi.stubEnv('NODE_ENV', 'development')
    const { getAllPosts } = await loadContent()
    const posts = getAllPosts()

    expect(posts.find((p) => p.slug === 'my-fancy-title')).toBeDefined()
    vi.unstubAllEnvs()
  })

  it('returns posts with expected fields', async () => {
    const { getAllPosts } = await loadContent()
    const posts = getAllPosts()
    const post = posts[0]

    expect(post).toHaveProperty('title')
    expect(post).toHaveProperty('date')
    expect(post).toHaveProperty('slug')
    expect(post).toHaveProperty('path')
    expect(post).toHaveProperty('body')
    expect(post).toHaveProperty('readingTime')
    expect(post).toHaveProperty('tags')
  })
})

describe('getPostBySlug', () => {
  it('returns the correct post', async () => {
    const { getPostBySlug } = await loadContent()
    const post = getPostBySlug('code-sample')

    expect(post).toBeDefined()
    expect(post!.title).toBe('Sample .md file')
    expect(post!.slug).toBe('code-sample')
  })

  it('returns undefined for non-existent slug', async () => {
    const { getPostBySlug } = await loadContent()
    expect(getPostBySlug('does-not-exist')).toBeUndefined()
  })
})

describe('getAllTags', () => {
  it('returns tag counts as a record', async () => {
    const { getAllTags } = await loadContent()
    const tags = getAllTags()

    expect(typeof tags).toBe('object')
    // 'markdown' tag appears on multiple posts
    expect(tags['markdown']).toBeGreaterThan(0)
  })
})

describe('getAllAuthors', () => {
  it('returns all authors', async () => {
    const { getAllAuthors } = await loadContent()
    const authors = getAllAuthors()

    expect(authors.length).toBe(2)
    const names = authors.map((a) => a.name)
    expect(names).toContain('Juha Rinne')
    expect(names).toContain('Sparrow Hawk')
  })
})

describe('getAuthorBySlug', () => {
  it('returns the correct author', async () => {
    const { getAuthorBySlug } = await loadContent()
    const author = getAuthorBySlug('default')

    expect(author).toBeDefined()
    expect(author!.name).toBe('Juha Rinne')
  })
})
