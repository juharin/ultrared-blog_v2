'use client'

import { usePathname } from 'next/navigation'
import { formatDate } from '@/lib/utils'
import type { BlogPost as Blog, CoreContent } from '@/lib/content'
import Link from '@/components/Link'
import Tag from '@/components/Tag'
import siteMetadata from '@/data/siteMetadata'

interface PaginationProps {
  totalPages: number
  currentPage: number
}
interface ListLayoutProps {
  posts: CoreContent<Blog>[]
  title: string
  initialDisplayPosts?: CoreContent<Blog>[]
  pagination?: PaginationProps
}

function Pagination({ totalPages, currentPage }: PaginationProps) {
  const pathname = usePathname()
  const basePath = pathname.split('/')[1]
  const prevPage = currentPage - 1 > 0
  const nextPage = currentPage + 1 <= totalPages

  return (
    <nav className="flex items-center justify-between border-t border-neutral-200 pt-6 font-mono text-sm dark:border-neutral-800">
      {prevPage ? (
        <Link
          href={currentPage - 1 === 1 ? `/${basePath}/` : `/${basePath}/page/${currentPage - 1}`}
          rel="prev"
          className="text-neutral-500 hover:text-black dark:hover:text-white"
        >
          ← prev
        </Link>
      ) : (
        <span className="text-neutral-300 dark:text-neutral-700">← prev</span>
      )}
      <span className="text-neutral-400">
        {currentPage}/{totalPages}
      </span>
      {nextPage ? (
        <Link
          href={`/${basePath}/page/${currentPage + 1}`}
          rel="next"
          className="text-neutral-500 hover:text-black dark:hover:text-white"
        >
          next →
        </Link>
      ) : (
        <span className="text-neutral-300 dark:text-neutral-700">next →</span>
      )}
    </nav>
  )
}

export default function ListLayoutWithTags({
  posts,
  title,
  initialDisplayPosts = [],
  pagination,
}: ListLayoutProps) {
  const displayPosts = initialDisplayPosts.length > 0 ? initialDisplayPosts : posts

  return (
    <div className="pt-12 pb-16">
      {/* Header */}
      <div className="mb-12">
        <h1 className="text-6xl font-black tracking-tighter text-black sm:text-7xl lg:text-8xl dark:text-white">
          {title === 'All Posts' ? 'LOG' : title.toUpperCase()}
        </h1>
        <p className="mt-2 font-mono text-sm text-neutral-500">
          writing about code and other things
        </p>
      </div>

      {/* Post list */}
      <ul>
        {displayPosts.map((post) => {
          const { path, date, title, summary, tags } = post
          return (
            <li
              key={path}
              className="border-b border-neutral-200 py-6 first:pt-0 last:border-b-0 dark:border-neutral-800"
            >
              <article>
                <time
                  dateTime={date}
                  className="block font-mono text-xs text-neutral-400 dark:text-neutral-600"
                >
                  {formatDate(date, siteMetadata.locale)}
                </time>
                <h2 className="mt-1 text-lg font-bold tracking-tight text-black dark:text-white">
                  <Link href={`/${path}`} className="hover:underline">
                    {title}
                  </Link>
                </h2>
                {summary && (
                  <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{summary}</p>
                )}
                {tags && tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <Tag key={tag} text={tag} />
                    ))}
                  </div>
                )}
              </article>
            </li>
          )
        })}
      </ul>

      {pagination && pagination.totalPages > 1 && (
        <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} />
      )}
    </div>
  )
}
