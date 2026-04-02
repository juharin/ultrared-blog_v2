import Link from '@/components/Link'
import type { Project } from '@/data/projectsData'

const spectrumColors = ['#ff1744', '#d500f9', '#651fff', '#2979ff', '#00e5ff']

export default function ProjectCard({ project, index }: { project: Project; index: number }) {
  const color = spectrumColors[index % spectrumColors.length]

  return (
    <div className="group border-b border-neutral-200 py-8 first:pt-0 last:border-b-0 dark:border-neutral-800">
      <div className="flex items-start gap-6">
        {/* Spectrum-colored index */}
        <span
          className="shrink-0 font-mono text-3xl leading-none font-bold sm:text-4xl"
          style={{ color }}
        >
          {String(index + 1).padStart(2, '0')}
        </span>

        <div className="min-w-0 flex-1">
          {/* Title */}
          <h2 className="text-lg font-bold tracking-tight text-black sm:text-xl dark:text-white">
            {project.href ? (
              <Link href={project.href} className="hover:underline">
                {project.title}
              </Link>
            ) : (
              project.title
            )}
          </h2>

          {/* Description */}
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {project.description}
          </p>

          {/* Tech + links row */}
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <span className="font-mono text-xs text-neutral-400 dark:text-neutral-600">
              {project.tech}
            </span>
            {project.repo && (
              <Link
                href={project.repo}
                className="font-mono text-xs text-neutral-400 hover:text-black dark:hover:text-white"
              >
                repo →
              </Link>
            )}
            {project.href && (
              <Link
                href={project.href}
                className="font-mono text-xs text-neutral-400 hover:text-black dark:hover:text-white"
              >
                view →
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
