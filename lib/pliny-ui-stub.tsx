'use client'

// Temporary stubs for pliny UI components — replaced in Phase 2.

export function MDXLayoutRenderer({
  code,
  components,
  toc,
}: {
  code: string
  components?: Record<string, unknown>
  toc?: unknown
}) {
  return <div>MDX content placeholder — content pipeline not yet connected.</div>
}

export function NewsletterForm() {
  return null // Will rebuild or remove
}

export function TOCInline({ toc }: { toc: unknown }) {
  return null
}

export function Pre({ children, ...props }: React.HTMLAttributes<HTMLPreElement>) {
  return <pre {...props}>{children}</pre>
}

export function BlogNewsletterForm() {
  return null
}

export function Bleed({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>
}

export function Comments({ commentsConfig, slug }: { commentsConfig: unknown; slug: string }) {
  return null
}
