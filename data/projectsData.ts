export type ProjectStatus = 'active' | 'maintained' | 'experiment' | 'archived'
export type ProjectCategory = 'app' | 'tool' | 'experiment' | 'library'

export interface Project {
  title: string
  description: string
  body: string
  tech: string
  slug: string
  repo: string
  href?: string
  status: ProjectStatus
  category: ProjectCategory
  featured?: boolean
}

export const statusColors: Record<ProjectStatus, string> = {
  active: '#4caf50',
  maintained: '#ffc107',
  experiment: '#2979ff',
  archived: '#666',
}

const projectsData: Project[] = [
  {
    title: 'Pack It Up',
    description: 'Advanced cross-platform packing list app',
    body: 'A feature-rich packing list application built with Flutter. Designed to make travel packing organized and stress-free across iOS and Android.',
    tech: 'flutter / dart',
    slug: 'pack-it-up',
    repo: 'https://github.com/juharin/pack-it-up',
    status: 'active',
    category: 'app',
    featured: true,
  },
  {
    title: 'Macodoro',
    description: 'Pomodoro timer app for macOS menu bar',
    body: 'A lightweight Pomodoro timer that lives in your macOS menu bar. Built with Swift and AppKit for a native experience with minimal footprint.',
    tech: 'swift / macos',
    slug: 'macodoro',
    repo: 'https://github.com/juharin/macodoro',
    status: 'active',
    category: 'tool',
    featured: true,
  },
  {
    title: 'Embed Flutter',
    description: 'Demo project for exploring embedding Flutter apps',
    body: 'An experiment in embedding Flutter modules into existing native iOS and Android applications. Explores the add-to-app workflow and platform channel communication.',
    tech: 'flutter / dart',
    slug: 'embed-flutter',
    repo: 'https://github.com/juharin/embed-flutter',
    status: 'experiment',
    category: 'experiment',
    featured: true,
  },
  {
    title: 'Claude Usage',
    description: 'Helper macOS menu bar widget for tracking Claude usage',
    body: 'A macOS menu bar widget that helps track Claude API and subscription usage. Built with Swift for a native menu bar experience.',
    tech: 'swift / macos',
    slug: 'claude-usage',
    repo: 'https://github.com/juharin/claude-usage',
    status: 'active',
    category: 'tool',
  },
  {
    title: 'Web Tricks',
    description: 'Vanilla HTML + CSS + JS web dev playground',
    body: 'A collection of small web development experiments using vanilla HTML, CSS, and JavaScript. No frameworks — just exploring what the platform gives you.',
    tech: 'html / css / js',
    slug: 'web-tricks',
    repo: 'https://github.com/juharin/web-tricks',
    status: 'maintained',
    category: 'experiment',
  },
  {
    title: 'Ultrared',
    description: 'This portfolio site',
    body: 'The site you are looking at. Built with Next.js, MDX, and Tailwind CSS. A personal portfolio and blog with a brutalist design aesthetic.',
    tech: 'next.js / react',
    slug: 'ultrared-blog',
    repo: 'https://github.com/juharin/ultrared-blog_v2',
    status: 'active',
    category: 'app',
  },
]

export default projectsData
