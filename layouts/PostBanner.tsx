import { ReactNode } from 'react'
import Image from '@/components/Image'
import type { BlogPost as Blog, CoreContent } from '@/lib/content'
import Link from '@/components/Link'
import NewsletterCTA from '@/components/NewsletterCTA'

interface LayoutProps {
  content: CoreContent<Blog>
  children: ReactNode
  next?: { path: string; title: string }
  prev?: { path: string; title: string }
}

export default function PostMinimal({ content, next, prev, children }: LayoutProps) {
  const { title, images } = content
  const displayImage =
    images && images.length > 0 ? images[0] : 'https://picsum.photos/seed/picsum/800/400'

  return (
    <article className="pt-12 pb-16">
      <div className="w-full">
        <div className="relative aspect-[2/1] w-full">
          <Image src={displayImage} alt={title} fill className="object-cover" />
        </div>
      </div>
      <h1 className="mt-8 text-3xl font-black tracking-tighter text-black sm:text-4xl dark:text-white">
        {title}
      </h1>
      <div className="prose prose-lg dark:prose-invert mt-8 max-w-none">{children}</div>
      <NewsletterCTA source="post" />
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
