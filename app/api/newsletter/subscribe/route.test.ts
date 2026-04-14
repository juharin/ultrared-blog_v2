import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

function makeRequest(body: unknown, headers: Record<string, string> = {}) {
  return new Request('http://localhost/api/newsletter/subscribe', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

async function loadRoute() {
  vi.resetModules()
  process.env.BUTTONDOWN_API_KEY = 'test-key'
  const { resetRateLimiter } = await import('./rate-limiter')
  resetRateLimiter()
  return import('./route')
}

describe('POST /api/newsletter/subscribe', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    delete process.env.BUTTONDOWN_API_KEY
  })

  it('returns 200 and calls Buttondown for valid email + source', async () => {
    const { POST } = await loadRoute()
    ;(globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(null, { status: 201 })
    )
    const res = await POST(makeRequest({ email: 'foo@example.com', source: 'post' }))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true })
    const calls = (globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mock.calls
    expect(calls).toHaveLength(1)
    const [url, init] = calls[0]
    expect(url).toBe('https://api.buttondown.email/v1/subscribers')
    expect(init.headers.Authorization).toBe('Token test-key')
    expect(JSON.parse(init.body)).toEqual({
      email_address: 'foo@example.com',
      tags: ['source:post'],
    })
  })

  it('returns 400 for invalid email without calling Buttondown', async () => {
    const { POST } = await loadRoute()
    const res = await POST(makeRequest({ email: 'not-an-email', source: 'post' }))
    expect(res.status).toBe(400)
    expect(globalThis.fetch).not.toHaveBeenCalled()
  })

  it('returns 400 for invalid source', async () => {
    const { POST } = await loadRoute()
    const res = await POST(makeRequest({ email: 'foo@example.com', source: 'bogus' }))
    expect(res.status).toBe(400)
    expect(globalThis.fetch).not.toHaveBeenCalled()
  })

  it('returns 400 for malformed JSON body', async () => {
    const { POST } = await loadRoute()
    const res = await POST(makeRequest('not-json{'))
    expect(res.status).toBe(400)
    expect(globalThis.fetch).not.toHaveBeenCalled()
  })

  it('flattens "already subscribed" to 200 alreadySubscribed:true', async () => {
    const { POST } = await loadRoute()
    ;(globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response('{"detail":"Email already subscribed"}', { status: 400 })
    )
    const res = await POST(makeRequest({ email: 'dup@example.com', source: 'homepage' }))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true, alreadySubscribed: true })
  })

  it('returns 400 for other Buttondown 400 responses', async () => {
    const { POST } = await loadRoute()
    ;(globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response('{"detail":"Some other validation failure"}', { status: 400 })
    )
    const res = await POST(
      makeRequest({ email: 'foo@example.com', source: 'newsletter-page' })
    )
    expect(res.status).toBe(400)
  })

  it('returns 502 on Buttondown 5xx', async () => {
    const { POST } = await loadRoute()
    ;(globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response('', { status: 503 })
    )
    const res = await POST(makeRequest({ email: 'foo@example.com', source: 'post' }))
    expect(res.status).toBe(502)
  })

  it('returns 502 when fetch throws', async () => {
    const { POST } = await loadRoute()
    ;(globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mockRejectedValue(
      new Error('network down')
    )
    const res = await POST(makeRequest({ email: 'foo@example.com', source: 'post' }))
    expect(res.status).toBe(502)
  })

  it('returns 500 when BUTTONDOWN_API_KEY is missing', async () => {
    vi.resetModules()
    delete process.env.BUTTONDOWN_API_KEY
    const { POST } = await import('./route')
    const res = await POST(makeRequest({ email: 'foo@example.com', source: 'post' }))
    expect(res.status).toBe(500)
    expect(globalThis.fetch).not.toHaveBeenCalled()
  })

  it('rate limits after 5 requests from same IP', async () => {
    const { POST } = await loadRoute()
    ;(globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(null, { status: 201 })
    )
    const headers = { 'x-forwarded-for': '1.2.3.4' }
    for (let i = 0; i < 5; i++) {
      const r = await POST(makeRequest({ email: `a${i}@e.com`, source: 'post' }, headers))
      expect(r.status).toBe(200)
    }
    const r6 = await POST(makeRequest({ email: 'a6@e.com', source: 'post' }, headers))
    expect(r6.status).toBe(429)
  })

  it('does not rate limit distinct IPs', async () => {
    const { POST } = await loadRoute()
    ;(globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(
      new Response(null, { status: 201 })
    )
    for (let i = 0; i < 5; i++) {
      await POST(
        makeRequest({ email: `a${i}@e.com`, source: 'post' }, { 'x-forwarded-for': '1.2.3.4' })
      )
    }
    const r = await POST(
      makeRequest({ email: 'b@e.com', source: 'post' }, { 'x-forwarded-for': '5.6.7.8' })
    )
    expect(r.status).toBe(200)
  })
})
