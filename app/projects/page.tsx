import projectsData from '@/data/projectsData'
import ProjectCard from '@/components/ProjectCard'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({ title: 'Projects' })

export default function Projects() {
  return (
    <div className="pt-12 pb-16">
      {/* Header */}
      <div className="mb-12">
        <h1 className="text-6xl font-black tracking-tighter text-black sm:text-7xl lg:text-8xl dark:text-white">
          PROJECTS
        </h1>
        <p className="mt-2 font-mono text-sm text-neutral-500">
          things I&apos;ve built and maintain
        </p>
      </div>

      {/* Project list */}
      <div>
        {projectsData.map((project, i) => (
          <ProjectCard key={project.title} project={project} index={i} />
        ))}
      </div>
    </div>
  )
}
