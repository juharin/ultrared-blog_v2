import { getAllPosts, getAuthorBySlug } from '@/lib/content'
import siteMetadata from '@/data/siteMetadata'

export const dynamic = 'force-static'

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function GET() {
  const posts = getAllPosts()
  const { title, author, description, language } = siteMetadata
  const siteUrl = siteMetadata.siteUrl.replace(/\/+$/, '')

  const lastPostDate = posts.length > 0 ? new Date(posts[0].date).toUTCString() : ''

  const items = posts
    .map((post) => {
      const postUrl = `${siteUrl}/${post.path}`
      const creators = (post.authors ?? ['default']).map((slug) => {
        const a = getAuthorBySlug(slug)
        return `<dc:creator>${escapeXml(a?.name || author)}</dc:creator>`
      })
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${postUrl}</link>
      <guid>${postUrl}</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      ${post.summary ? `<description>${escapeXml(post.summary)}</description>` : ''}
      ${creators.join('\n      ')}
      ${post.tags.map((t) => `<category>${escapeXml(t)}</category>`).join('\n      ')}
    </item>`
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:atom="http://www.w3.org/2005/Atom"
  xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${siteUrl}</link>
    <description>${escapeXml(description)}</description>
    <language>${language}</language>
    ${lastPostDate ? `<lastBuildDate>${lastPostDate}</lastBuildDate>` : ''}
    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  })
}
