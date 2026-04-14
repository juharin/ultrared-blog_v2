export const runtime = 'edge'

const VALID_SOURCES = ['post', 'homepage', 'newsletter-page'] as const
type Source = (typeof VALID_SOURCES)[number]

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
type Bucket = { count: number; resetAt: number }
const buckets = new Map<string, Bucket>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const bucket = buckets.get(ip)
  if (!bucket || bucket.resetAt < now) {
    buckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return true
  }
  if (bucket.count >= RATE_LIMIT_MAX) return false
  bucket.count++
  return true
}

export function __resetRateLimiter(): void {
  buckets.clear()
}

function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

export async function POST(req: Request): Promise<Response> {
  const apiKey = process.env.BUTTONDOWN_API_KEY
  if (!apiKey) {
    console.error('BUTTONDOWN_API_KEY is not set')
    return json(500, { ok: false, error: 'Server misconfigured' })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return json(400, { ok: false, error: 'Invalid JSON' })
  }

  const { email, source } = (body ?? {}) as { email?: unknown; source?: unknown }

  if (typeof email !== 'string' || !EMAIL_RE.test(email)) {
    return json(400, { ok: false, error: 'Invalid email' })
  }
  if (typeof source !== 'string' || !VALID_SOURCES.includes(source as Source)) {
    return json(400, { ok: false, error: 'Invalid source' })
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown'
  if (!checkRateLimit(ip)) {
    return json(429, { ok: false, error: 'Rate limited' })
  }

  let resp: Response
  try {
    resp = await fetch('https://api.buttondown.email/v1/subscribers', {
      method: 'POST',
      headers: {
        Authorization: `Token ${apiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        email_address: email,
        tags: [`source:${source}`],
      }),
    })
  } catch (err) {
    console.error('Buttondown fetch failed', err)
    return json(502, { ok: false, error: 'Try again' })
  }

  if (resp.status === 201) {
    return json(200, { ok: true })
  }

  if (resp.status === 400) {
    const text = await resp.text().catch(() => '')
    if (/already subscribed|exists/i.test(text)) {
      return json(200, { ok: true, alreadySubscribed: true })
    }
    return json(400, { ok: false, error: 'Invalid email' })
  }

  console.error('Buttondown returned non-success status', resp.status)
  return json(502, { ok: false, error: 'Try again' })
}
