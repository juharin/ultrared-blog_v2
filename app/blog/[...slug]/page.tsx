import 'css/prism.css'
import 'katex/dist/katex.css'

import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeSlug from 'rehype-slug'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypePrismPlus from 'rehype-prism-plus'
import rehypeKatex from 'rehype-katex'
import type { PluggableList } from 'unified'

import { components } from '@/components/MDXComponents'
import { getAllPosts, getAuthorBySlug } from '@/lib/content'
import type { BlogPost, Author } from '@/lib/content'
import PostSimple from '@/layouts/PostSimple'
import PostLayout from '@/layouts/PostLayout'
import PostBanner from '@/layouts/PostBanner'
import { Metadata } from 'next'
import siteMetadata from '@/data/siteMetadata'
import { notFound } from 'next/navigation'

const defaultLayout = 'PostLayout'
const layouts = {
  PostSimple,
  PostLayout,
  PostBanner,
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>
}): Promise<Metadata | undefined> {
  const { slug: slugParts } = await params
  const slug = decodeURI(slugParts.join('/'))
  const posts = getAllPosts()
  const post = posts.find((p) => p.slug === slug)
  if (!post) {
    return
  }

  const authorList = post.authors || ['default']
  const authorDetails = authorList.map((a) => getAuthorBySlug(a)).filter(Boolean) as Author[]

  const publishedAt = new Date(post.date).toISOString()
  const modifiedAt = new Date(post.lastmod || post.date).toISOString()
  const authors = authorDetails.map((author) => author.name)
  const dynamicOg = `${siteMetadata.siteUrl.replace(/\/+$/, '')}/og?type=post&title=${encodeURIComponent(post.title)}`
  let imageList: string[] = [dynamicOg]
  if (post.images) {
    imageList = typeof post.images === 'string' ? [post.images] : post.images
  }
  const ogImages = imageList.map((img) => ({
    url: img.startsWith('http') ? img : siteMetadata.siteUrl + img,
  }))

  return {
    title: post.title,
    description: post.summary,
    openGraph: {
      title: post.title,
      description: post.summary,
      siteName: siteMetadata.title,
      locale: 'en_US',
      type: 'article',
      publishedTime: publishedAt,
      modifiedTime: modifiedAt,
      url: './',
      images: ogImages,
      authors: authors.length > 0 ? authors : [siteMetadata.author],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.summary,
      images: imageList,
    },
  }
}

export const generateStaticParams = async () => {
  const posts = getAllPosts()
  return posts.map((p) => ({ slug: p.slug.split('/') }))
}

export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug: slugParts } = await params
  const slug = decodeURI(slugParts.join('/'))
  const posts = getAllPosts()
  const postIndex = posts.findIndex((p) => p.slug === slug)
  if (postIndex === -1) {
    return notFound()
  }

  const prev = posts[postIndex + 1]
  const next = posts[postIndex - 1]
  const post = posts[postIndex] as BlogPost
  const authorList = post.authors || ['default']
  const authorDetails = authorList.map((a) => getAuthorBySlug(a)).filter(Boolean) as Author[]

  const jsonLd = {
    ...post.structuredData,
    author: authorDetails.map((author) => ({ '@type': 'Person', name: author.name })),
  }

  const Layout = layouts[(post.layout as keyof typeof layouts) || defaultLayout]

  const mdxContent = (
    <MDXRemote
      source={post.body}
      components={components}
      options={{
        mdxOptions: {
          remarkPlugins: [remarkGfm, remarkMath] as PluggableList,
          rehypePlugins: [
            rehypeSlug,
            rehypeAutolinkHeadings,
            [rehypePrismPlus, { ignoreMissing: true }],
            rehypeKatex,
          ] as PluggableList,
        },
      }}
    />
  )

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Layout content={post} authorDetails={authorDetails} next={next} prev={prev}>
        {mdxContent}
      </Layout>
    </>
  )
}
