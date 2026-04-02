export interface Project {
  title: string
  description: string
  tech: string
  slug: string
  href?: string
  repo?: string
  featured?: boolean
  images?: string[]
}

const projectsData: Project[] = [
  {
    title: 'Project Alpha',
    description: 'Fast deployment CLI',
    tech: 'rust / cli',
    slug: 'project-alpha',
    href: 'https://github.com/juharin/project-alpha',
    repo: 'https://github.com/juharin/project-alpha',
    featured: true,
    images: ['/static/images/ocean.jpeg'],
  },
  {
    title: 'Project Beta',
    description: 'Real-time data visualizer',
    tech: 'typescript / react',
    slug: 'project-beta',
    href: 'https://github.com/juharin/project-beta',
    repo: 'https://github.com/juharin/project-beta',
    featured: true,
    images: ['/static/images/ocean.jpeg'],
  },
  {
    title: 'Project Gamma',
    description: 'Markdown note-taking app',
    tech: 'go / tui',
    slug: 'project-gamma',
    href: 'https://github.com/juharin/project-gamma',
    repo: 'https://github.com/juharin/project-gamma',
    featured: true,
    images: ['/static/images/ocean.jpeg'],
  },
]

export default projectsData
