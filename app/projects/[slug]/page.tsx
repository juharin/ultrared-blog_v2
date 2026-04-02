import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import type { PluggableList } from 'unified'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import Image from '@/components/Image'
import Link from '@/components/Link'
import { components } from '@/components/MDXComponents'
import { getProjectContent } from '@/lib/content'
import projectsData from '@/data/projectsData'
import siteMetadata from '@/data/siteMetadata'

const spectrumColors = ['#ff1744', '#d500f9', '#651fff', '#2979ff', '#00e5ff']

export async function generateStaticParams() {
  return projectsData.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata | undefined> {
  const { slug } = await params
  const project = projectsData.find((p) => p.slug === slug)
  if (!project) return
  return {
    title: project.title,
    description: project.description,
    openGraph: {
      title: project.title,
      description: project.description,
      siteName: siteMetadata.title,
      type: 'article',
    },
  }
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const projectIndex = projectsData.findIndex((p) => p.slug === slug)
  if (projectIndex === -1) return notFound()

  const project = projectsData[projectIndex]
  const color = spectrumColors[projectIndex % spectrumColors.length]
  const content = getProjectContent(slug)

  return (
    <article className="pt-12 pb-16">
      {/* Header */}
      <header className="mb-10">
        <span className="font-mono text-sm font-bold" style={{ color }}>
          {String(projectIndex + 1).padStart(2, '0')}
        </span>
        <h1 className="mt-1 text-4xl font-black tracking-tighter text-black sm:text-5xl lg:text-6xl dark:text-white">
          {project.title}
        </h1>
        <p className="mt-2 text-lg text-neutral-500 dark:text-neutral-400">
          {project.description}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <span className="font-mono text-sm text-neutral-400 dark:text-neutral-600">
            {project.tech}
          </span>
          {project.repo && (
            <Link
              href={project.repo}
              className="font-mono text-sm text-neutral-400 hover:text-black dark:hover:text-white"
            >
              repo →
            </Link>
          )}
          {project.href && (
            <Link
              href={project.href}
              className="font-mono text-sm text-neutral-400 hover:text-black dark:hover:text-white"
            >
              site →
            </Link>
          )}
        </div>
      </header>

      {/* Screenshots */}
      {project.images && project.images.length > 0 && (
        <div className="mb-10 grid grid-cols-1 gap-4">
          {project.images.map((img, i) => (
            <div
              key={i}
              className="relative aspect-video w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900"
            >
              <Image
                src={img}
                alt={`${project.title} screenshot ${i + 1}`}
                fill
                className="object-cover"
              />
            </div>
          ))}
        </div>
      )}

      {/* MDX Content */}
      {content ? (
        <div className="prose prose-lg dark:prose-invert max-w-none">
          <MDXRemote
            source={content.body}
            components={components}
            options={{
              mdxOptions: {
                remarkPlugins: [remarkGfm] as PluggableList,
              },
            }}
          />
        </div>
      ) : (
        <p className="font-mono text-sm text-neutral-500">No detailed description yet.</p>
      )}

      {/* Back link */}
      <div className="mt-12 border-t border-neutral-200 pt-6 dark:border-neutral-800">
        <Link
          href="/projects"
          className="font-mono text-sm text-neutral-400 hover:text-black dark:hover:text-white"
        >
          ← back to projects
        </Link>
      </div>
    </article>
  )
}
