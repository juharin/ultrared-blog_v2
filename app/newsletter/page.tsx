import type { Metadata } from 'next'
import Link from '@/components/Link'
import NewsletterForm from '@/components/NewsletterForm'
import { getAllPosts } from '@/lib/content'
import siteMetadata from '@/data/siteMetadata'

const ogUrl = `${siteMetadata.siteUrl}/og?type=newsletter`

export const metadata: Metadata = {
  title: 'Ultrared Newsletter',
  description:
    'Essays on frontend at scale, mobile, AI tooling, and building in public — by Juha Rinne.',
  openGraph: {
    title: 'Ultrared Newsletter',
    description:
      'Essays on frontend at scale, mobile, AI tooling, and building in public — by Juha Rinne.',
    url: `${siteMetadata.siteUrl}/newsletter`,
    images: [ogUrl],
  },
  twitter: {
    title: 'Ultrared Newsletter',
    description:
      'Essays on frontend at scale, mobile, AI tooling, and building in public — by Juha Rinne.',
    images: [ogUrl],
  },
}

const pillars = [
  {
    title: 'Frontend at Scale',
    body: 'Micro-frontends, design systems, and what actually governs 100+ developers.',
  },
  {
    title: 'Mobile & Cross-Platform',
    body: 'Flutter in the enterprise, platform decisions, and honest tradeoffs.',
  },
  {
    title: 'AI for Developers',
    body: 'Local LLMs, Cursor, Copilot, Claude Code — what helps, what hurts.',
  },
  {
    title: 'Building in Public',
    body: 'The FitCore journey and lessons from shipping as a solo founder.',
  },
  {
    title: 'Nordic Tech Scene',
    body: 'A perspective from Finland that most global writers never bring.',
  },
]

export default function NewsletterPage() {
  const recentPosts = getAllPosts().slice(0, 3)

  return (
    <div className="pt-12 pb-16">
      {/* Hero */}
      <section>
        <p className="font-mono text-xs tracking-widest text-neutral-400 uppercase dark:text-neutral-600">
          {'// ultrared newsletter'}
        </p>
        <h1 className="mt-4 text-5xl leading-[0.95] font-black tracking-tighter text-black sm:text-6xl lg:text-7xl dark:text-white">
          Essays on frontend at scale, mobile, and AI tooling.
        </h1>
        <p className="mt-6 max-w-2xl font-mono text-base text-neutral-500">
          One email when a new post goes out. No spam. Unsubscribe any time.
        </p>
        <div className="mt-8 max-w-xl">
          <NewsletterForm source="newsletter-page" />
        </div>
      </section>

      {/* Content pillars */}
      <section className="mt-20 border-t border-neutral-200 pt-10 dark:border-neutral-800">
        <h2 className="text-2xl font-black tracking-tighter text-black sm:text-3xl dark:text-white">
          What you'll get
        </h2>
        <ul className="mt-6 grid grid-cols-1 gap-px bg-neutral-200 sm:grid-cols-2 dark:bg-neutral-800">
          {pillars.map((p) => (
            <li key={p.title} className="bg-[#fafafa] p-6 dark:bg-black">
              <h3 className="text-sm font-bold text-black dark:text-white">{p.title}</h3>
              <p className="mt-2 font-mono text-xs text-neutral-500">{p.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Who it's for */}
      <section className="mt-20 border-t border-neutral-200 pt-10 dark:border-neutral-800">
        <h2 className="text-2xl font-black tracking-tighter text-black sm:text-3xl dark:text-white">
          Who this is for
        </h2>
        <p className="mt-4 max-w-2xl font-mono text-sm text-neutral-500">
          Engineering leaders, staff-plus engineers, and founders who ship software for a living.
          If you care about scale, taste, and the boring parts nobody posts about on LinkedIn,
          you'll get something out of this.
        </p>
      </section>

      {/* Recent posts */}
      {recentPosts.length > 0 && (
        <section className="mt-20 border-t border-neutral-200 pt-10 dark:border-neutral-800">
          <h2 className="text-2xl font-black tracking-tighter text-black sm:text-3xl dark:text-white">
            Recent posts
          </h2>
          <ul className="mt-6 space-y-4">
            {recentPosts.map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/${post.path}`}
                  className="block text-black hover:underline dark:text-white"
                >
                  <p className="font-mono text-xs text-neutral-400 dark:text-neutral-600">
                    {new Date(post.date).toLocaleDateString(siteMetadata.locale, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                  <p className="mt-1 text-base font-bold">{post.title}</p>
                  {post.summary && (
                    <p className="mt-1 font-mono text-xs text-neutral-500">{post.summary}</p>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Repeat signup */}
      <section className="mt-20 border-t border-neutral-200 pt-10 dark:border-neutral-800">
        <h2 className="text-2xl font-black tracking-tighter text-black sm:text-3xl dark:text-white">
          Still reading? Join in.
        </h2>
        <div className="mt-6 max-w-xl">
          <NewsletterForm source="newsletter-page" />
        </div>
      </section>
    </div>
  )
}
