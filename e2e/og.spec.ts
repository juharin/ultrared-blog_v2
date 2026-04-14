import { test, expect } from '@playwright/test'

test.describe('OG images', () => {
  test('home variant returns a PNG', async ({ request }) => {
    const response = await request.get('/og?type=home')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('image/png')
    const body = await response.body()
    expect(body.length).toBeGreaterThan(10_000)
  })

  test('newsletter variant returns a PNG', async ({ request }) => {
    const response = await request.get('/og?type=newsletter')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('image/png')
    const body = await response.body()
    expect(body.length).toBeGreaterThan(10_000)
  })

  test('post variant returns a PNG for a given title', async ({ request }) => {
    const response = await request.get('/og?type=post&title=Test%20Post')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('image/png')
    const body = await response.body()
    expect(body.length).toBeGreaterThan(10_000)
  })

  test('post variant without title redirects to fallback', async ({ request }) => {
    const response = await request.get('/og?type=post', { maxRedirects: 0 })
    expect(response.status()).toBe(302)
    expect(response.headers()['location']).toContain('/og/default.png')
  })

  test('unknown type redirects to fallback', async ({ request }) => {
    const response = await request.get('/og?type=bogus', { maxRedirects: 0 })
    expect(response.status()).toBe(302)
    expect(response.headers()['location']).toContain('/og/default.png')
  })

  test('variants render distinct images', async ({ request }) => {
    const [home, newsletter, post] = await Promise.all([
      request.get('/og?type=home').then((r) => r.body()),
      request.get('/og?type=newsletter').then((r) => r.body()),
      request.get('/og?type=post&title=Distinct%20Title').then((r) => r.body()),
    ])
    expect(home.equals(newsletter)).toBe(false)
    expect(home.equals(post)).toBe(false)
    expect(newsletter.equals(post)).toBe(false)
  })

  test('overly long title redirects to fallback', async ({ request }) => {
    const longTitle = 'x'.repeat(201)
    const response = await request.get(`/og?type=post&title=${longTitle}`, {
      maxRedirects: 0,
    })
    expect(response.status()).toBe(302)
    expect(response.headers()['location']).toContain('/og/default.png')
  })
})
