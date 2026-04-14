'use client'

import { useState } from 'react'

type Source = 'post' | 'homepage' | 'newsletter-page'
type Status = 'idle' | 'submitting' | 'success' | 'error'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface Props {
  source: Source
}

declare global {
  interface Window {
    umami?: { track: (event: string, data?: Record<string, unknown>) => void }
  }
}

export default function NewsletterForm({ source }: Props) {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState<string | null>(null)
  const [alreadySubscribed, setAlreadySubscribed] = useState(false)

  async function onSubmit(e: React.SyntheticEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    if (!EMAIL_RE.test(email)) {
      setError('Please enter a valid email.')
      return
    }
    setStatus('submitting')
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, source }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean
        alreadySubscribed?: boolean
        error?: string
      }
      if (res.ok && data.ok) {
        setAlreadySubscribed(Boolean(data.alreadySubscribed))
        setStatus('success')
        if (typeof window !== 'undefined' && typeof window.umami?.track === 'function') {
          window.umami.track('newsletter-signup', { source })
        }
        return
      }
      if (res.status === 429) {
        setError('Too many attempts. Try again in a few minutes.')
      } else if (res.status === 400) {
        setError('Please enter a valid email.')
      } else {
        setError('Something went wrong. Try again in a moment.')
      }
      setStatus('error')
    } catch {
      setError('Something went wrong. Try again in a moment.')
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <p
        role="status"
        aria-live="polite"
        className="font-mono text-sm text-neutral-600 dark:text-neutral-400"
      >
        {alreadySubscribed
          ? "You're already subscribed — thanks!"
          : '✓ Check your inbox to confirm your subscription.'}
      </p>
    )
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-2 sm:flex-row" noValidate>
      <label htmlFor={`newsletter-email-${source}`} className="sr-only">
        Email address
      </label>
      <input
        id={`newsletter-email-${source}`}
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={status === 'submitting'}
        placeholder="you@example.com"
        className="flex-1 border border-neutral-300 bg-white px-4 py-2 font-mono text-sm text-black placeholder:text-neutral-400 focus:border-black focus:outline-none disabled:opacity-50 dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
      />
      <button
        type="submit"
        disabled={status === 'submitting'}
        className="border border-black bg-black px-6 py-2 font-mono text-xs font-medium tracking-widest text-white uppercase transition-colors hover:bg-white hover:text-black disabled:opacity-50 dark:border-white dark:bg-white dark:text-black dark:hover:bg-black dark:hover:text-white"
      >
        {status === 'submitting' ? 'Subscribing…' : 'Subscribe'}
      </button>
      {error && (
        <p role="alert" className="font-mono text-xs text-red-600 sm:basis-full dark:text-red-400">
          {error}
        </p>
      )}
    </form>
  )
}
