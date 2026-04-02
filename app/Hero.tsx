import Link from '@/components/Link'
import projectsData from '@/data/projectsData'

const spectrumColors = ['#ff1744', '#d500f9', '#651fff', '#2979ff', '#00e5ff']

export default function Hero() {
  const featured = projectsData.filter((p) => p.featured)

  return (
    <div className="pt-12 pb-16">
      {/* Hero */}
      <div className="mb-16">
        <p className="mb-4 font-mono text-xs text-neutral-400 dark:text-neutral-600">
          {'// wavelength > 700nm'}
        </p>
        <h1 className="text-5xl leading-[0.95] font-black tracking-tighter text-black sm:text-7xl dark:text-white">
          BEYOND THE
        </h1>
        <p className="text-5xl leading-[0.95] font-thin tracking-tight italic sm:text-7xl">
          <span className="bg-gradient-to-br from-[#d50000] via-[#aa00ff] to-[#6200ea] bg-clip-text text-transparent dark:from-[#ff1744] dark:via-[#d500f9] dark:to-[#651fff]">
            visible spectrum.
          </span>
        </p>
        <p className="mt-6 font-mono text-sm text-neutral-500">
          Software engineer · maker of things
        </p>
      </div>

      {/* Featured projects grid */}
      <div className="grid grid-cols-1 gap-px bg-neutral-200 sm:grid-cols-3 dark:bg-neutral-800">
        {featured.map((project, i) => (
          <div key={project.title} className="bg-[#fafafa] p-5 dark:bg-black">
            <p className="mb-1 font-mono text-xs" style={{ color: spectrumColors[i] }}>
              {String(i + 1).padStart(2, '0')}
            </p>
            <h2 className="text-sm font-bold text-black dark:text-white">{project.title}</h2>
            <p className="mt-1 text-xs text-neutral-500">{project.tech}</p>
            {project.href && (
              <Link
                href={project.href}
                className="mt-2 inline-block font-mono text-xs text-neutral-400 hover:text-black dark:hover:text-white"
              >
                view →
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
