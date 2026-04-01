export interface Project {
  title: string
  description: string
  tech: string
  href?: string
  repo?: string
  featured?: boolean
}

const projectsData: Project[] = [
  {
    title: 'Project Alpha',
    description: 'Fast deployment CLI',
    tech: 'rust / cli',
    href: 'https://github.com/juharin/project-alpha',
    repo: 'https://github.com/juharin/project-alpha',
    featured: true,
  },
  {
    title: 'Project Beta',
    description: 'Real-time data visualizer',
    tech: 'typescript / react',
    href: 'https://github.com/juharin/project-beta',
    repo: 'https://github.com/juharin/project-beta',
    featured: true,
  },
  {
    title: 'Project Gamma',
    description: 'Markdown note-taking app',
    tech: 'go / tui',
    href: 'https://github.com/juharin/project-gamma',
    repo: 'https://github.com/juharin/project-gamma',
    featured: true,
  },
]

export default projectsData
