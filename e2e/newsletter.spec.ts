import { test, expect } from '@playwright/test'

test.describe('Newsletter page', () => {
  test('renders hero, pillars, and form', async ({ page }) => {
    await page.goto('/newsletter')
    await expect(page.locator('h1')).toContainText('Essays on frontend at scale')

    const body = await page.textContent('body')
    expect(body).toContain('Frontend at Scale')
    expect(body).toContain('Mobile & Cross-Platform')
    expect(body).toContain('AI for Developers')
    expect(body).toContain('Building in Public')
    expect(body).toContain('Nordic Tech Scene')

    await expect(page.locator('input[type="email"]').first()).toBeVisible()
  })
})

test.describe('Header navigation', () => {
  test('Newsletter link resolves to /newsletter', async ({ page }) => {
    await page.goto('/')
    const link = page.locator('header a[href="/newsletter"]').first()
    await expect(link).toBeVisible()
    await link.click()
    await expect(page).toHaveURL(/\/newsletter$/)
  })
})

test.describe('Homepage CTA', () => {
  test('renders newsletter CTA below Hero', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('region', { name: /newsletter signup/i })).toBeVisible()
    await expect(page.locator('input[type="email"]').first()).toBeVisible()
  })
})

test.describe('Blog post CTA', () => {
  test('renders newsletter CTA at the bottom of a post', async ({ page }) => {
    await page.goto('/blog/release-of-tailwind-nextjs-starter-blog-v2.0')
    const cta = page.getByRole('region', { name: /newsletter signup/i })
    await expect(cta).toBeVisible()
    await expect(cta.locator('input[type="email"]')).toBeVisible()
  })
})

test.describe('Newsletter form submission', () => {
  test('invalid email shows inline error without hitting the API', async ({ page }) => {
    let called = false
    await page.route('**/api/newsletter/subscribe', async (route) => {
      called = true
      await route.fulfill({ status: 200, body: JSON.stringify({ ok: true }) })
    })

    await page.goto('/newsletter')
    const form = page.locator('form').first()
    await form.locator('input[type="email"]').fill('not-an-email')
    await form.locator('button[type="submit"]').click()
    await expect(form.getByRole('alert')).toContainText('valid email')
    expect(called).toBe(false)
  })

  test('valid email shows success message', async ({ page }) => {
    await page.route('**/api/newsletter/subscribe', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true }),
      })
    })

    await page.goto('/newsletter')
    const form = page.locator('form').first()
    await form.locator('input[type="email"]').fill('valid@example.com')
    await form.locator('button[type="submit"]').click()
    await expect(page.getByRole('status').first()).toContainText('Check your inbox')
  })

  test('already-subscribed response shows friendly message', async ({ page }) => {
    await page.route('**/api/newsletter/subscribe', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, alreadySubscribed: true }),
      })
    })

    await page.goto('/newsletter')
    const form = page.locator('form').first()
    await form.locator('input[type="email"]').fill('dup@example.com')
    await form.locator('button[type="submit"]').click()
    await expect(page.getByRole('status').first()).toContainText('already subscribed')
  })
})
