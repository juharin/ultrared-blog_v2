import Link from '@/components/Link'

export default function NotFound() {
  return (
    <div className="pt-12 pb-16">
      <h1 className="text-7xl font-black tracking-tighter text-black sm:text-9xl dark:text-white">
        404
      </h1>
      <p className="mt-4 font-mono text-sm text-neutral-500">page not found</p>
      <Link
        href="/"
        className="mt-8 inline-block font-mono text-sm text-neutral-400 hover:text-black dark:hover:text-white"
      >
        ← back home
      </Link>
    </div>
  )
}
