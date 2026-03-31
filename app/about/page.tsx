import { Authors, allAuthors } from 'contentlayer/generated'
import { MDXLayoutRenderer } from '@/lib/pliny-ui-stub'
import AuthorLayout from '@/layouts/AuthorLayout'
import { coreContent } from '@/lib/pliny-stub'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({ title: 'About' })

export default function Page() {
  const author = allAuthors.find((p) => p.slug === 'default')
  if (!author) {
    return <div>Author content not yet available — content pipeline not connected.</div>
  }
  const mainContent = coreContent(author)

  return (
    <>
      <AuthorLayout content={mainContent}>
        <MDXLayoutRenderer code={author.body.code} />
      </AuthorLayout>
    </>
  )
}
