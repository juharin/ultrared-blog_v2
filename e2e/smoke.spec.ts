import { test, expect } from '@playwright/test'

test.describe('Homepage', () => {
  test('renders hero and featured projects', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('h1')).toContainText('BEYOND THE')

    // 3 featured projects should appear
    const content = await page.textContent('body')
    expect(content).toContain('Pack It Up')
    expect(content).toContain('Macodoro')
    expect(content).toContain('Embed Flutter')
  })
})

test.describe('Projects', () => {
  test('lists all projects with badges', async ({ page }) => {
    await page.goto('/projects')
    await expect(page.locator('h1')).toContainText('PROJECTS')

    const content = await page.textContent('body')
    expect(content).toContain('Pack It Up')
    expect(content).toContain('Macodoro')
    expect(content).toContain('Embed Flutter')
    expect(content).toContain('Claude Usage')
    expect(content).toContain('Web Tricks')
    expect(content).toContain('Ultrared')

    // Status badges should be visible
    expect(content).toContain('active')
    expect(content).toContain('experiment')
  })

  test('project detail page renders', async ({ page }) => {
    await page.goto('/projects/pack-it-up')
    await expect(page.locator('h1')).toContainText('Pack It Up')

    const content = await page.textContent('body')
    expect(content).toContain('flutter / dart')
    expect(content).toContain('repo →')
    // Body text from projectsData
    expect(content).toContain('packing list application')
  })
})

test.describe('RSS Feed', () => {
  test('feed.xml returns valid RSS', async ({ request }) => {
    const response = await request.get('/feed.xml')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('application/rss+xml')

    const body = await response.text()
    expect(body).toContain('<rss version="2.0"')
    expect(body).toContain('<channel>')
    expect(body).toContain('<item>')
    // Draft post should not appear
    expect(body).not.toContain('My fancy title')
  })
})

test.describe('Blog', () => {
  test('blog listing shows posts', async ({ page }) => {
    await page.goto('/blog')

    // Should have at least one post visible
    const content = await page.textContent('body')
    expect(content).toContain('Release of Tailwind Nextjs Starter Blog v2.0')
  })

  test('blog post renders', async ({ page }) => {
    await page.goto('/blog/release-of-tailwind-nextjs-starter-blog-v2.0')

    await expect(page.locator('h1')).toContainText(
      'Release of Tailwind Nextjs Starter Blog v2.0'
    )
  })
})
