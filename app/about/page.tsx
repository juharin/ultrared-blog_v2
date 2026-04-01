import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import type { PluggableList } from 'unified'
import AuthorLayout from '@/layouts/AuthorLayout'
import { getAuthorBySlug } from '@/lib/content'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({ title: 'About' })

export default async function Page() {
  const author = getAuthorBySlug('default')
  if (!author) {
    return <div>Author not found.</div>
  }

  return (
    <AuthorLayout content={author}>
      <MDXRemote
        source={author.body}
        options={{
          mdxOptions: {
            remarkPlugins: [remarkGfm] as PluggableList,
          },
        }}
      />
    </AuthorLayout>
  )
}
