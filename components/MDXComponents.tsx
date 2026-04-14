import type { MDXComponents } from 'mdx/types'
import Image from './Image'
import CustomLink from './Link'
import NewsletterCTA from './NewsletterCTA'
import TableWrapper from './TableWrapper'

function Pre({ children, ...props }: React.HTMLAttributes<HTMLPreElement>) {
  return <pre {...props}>{children}</pre>
}

function TOCInline() {
  return null
}

function BlogNewsletterForm() {
  return <NewsletterCTA source="post" />
}

export const components: MDXComponents = {
  Image,
  TOCInline,
  a: CustomLink,
  pre: Pre,
  table: TableWrapper,
  BlogNewsletterForm,
}
