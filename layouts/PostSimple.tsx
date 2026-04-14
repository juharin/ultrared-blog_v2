import { ReactNode } from 'react'
import { formatDate } from '@/lib/utils'
import type { BlogPost as Blog, CoreContent } from '@/lib/content'
import Link from '@/components/Link'
import siteMetadata from '@/data/siteMetadata'
import NewsletterCTA from '@/components/NewsletterCTA'

interface LayoutProps {
  content: CoreContent<Blog>
  children: ReactNode
  next?: { path: string; title: string }
  prev?: { path: string; title: string }
}

export default function PostLayout({ content, next, prev, children }: LayoutProps) {
  const { path, date, title } = content

  return (
    <article className="pt-12 pb-16">
      {/* Header */}
      <header className="mb-10">
        <time
          dateTime={date}
          className="block font-mono text-xs text-neutral-400 dark:text-neutral-600"
        >
          {formatDate(date, siteMetadata.locale)}
        </time>
        <h1 className="mt-2 text-3xl font-black tracking-tighter text-black sm:text-4xl dark:text-white">
          {title}
        </h1>
      </header>

      {/* Content */}
      <div className="prose prose-lg dark:prose-invert max-w-none">{children}</div>

      <NewsletterCTA source="post" />

      {/* Navigation */}
      <footer className="mt-12 border-t border-neutral-200 pt-6 dark:border-neutral-800">
        <div className="flex justify-between font-mono text-sm">
          {prev && prev.path ? (
            <Link
              href={`/${prev.path}`}
              className="text-neutral-500 hover:text-black dark:hover:text-white"
            >
              ← {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next && next.path ? (
            <Link
              href={`/${next.path}`}
              className="text-neutral-500 hover:text-black dark:hover:text-white"
            >
              {next.title} →
            </Link>
          ) : (
            <span />
          )}
        </div>
      </footer>
    </article>
  )
}
