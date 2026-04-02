import Link from '@/components/Link'
import Tag from '@/components/Tag'
import { slug } from 'github-slugger'
import tagData from 'app/tag-data.json'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({ title: 'Tags', description: 'Things I blog about' })

export default async function Page() {
  const tagCounts = tagData as Record<string, number>
  const tagKeys = Object.keys(tagCounts)
  const sortedTags = tagKeys.sort((a, b) => tagCounts[b] - tagCounts[a])
  return (
    <div className="pt-12 pb-16">
      <div className="mb-12">
        <h1 className="text-5xl font-black tracking-tighter text-black sm:text-6xl dark:text-white">
          TAGS
        </h1>
      </div>
      <div className="flex flex-wrap gap-4">
        {tagKeys.length === 0 && (
          <p className="font-mono text-sm text-neutral-500">No tags found.</p>
        )}
        {sortedTags.map((t) => (
          <Link
            key={t}
            href={`/tags/${slug(t)}`}
            className="font-mono text-sm text-neutral-400 hover:text-black dark:hover:text-white"
            aria-label={`View posts tagged ${t}`}
          >
            #{t.split(' ').join('-')}{' '}
            <span className="text-neutral-300 dark:text-neutral-700">({tagCounts[t]})</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
