import NewsletterForm from './NewsletterForm'

type Source = 'post' | 'homepage' | 'newsletter-page'

interface Props {
  source: Source
}

export default function NewsletterCTA({ source }: Props) {
  return (
    <section
      aria-label="Newsletter signup"
      className="mt-12 border-t border-neutral-200 pt-10 dark:border-neutral-800"
    >
      {/* eslint-disable-next-line react/jsx-no-comment-textnodes */}
      <p className="font-mono text-xs tracking-widest text-neutral-400 uppercase dark:text-neutral-600">
        // ultrared newsletter
      </p>
      <h2 className="mt-2 text-2xl font-black tracking-tighter text-black sm:text-3xl dark:text-white">
        Essays on frontend at scale, mobile, and AI tooling.
      </h2>
      <p className="mt-2 max-w-xl font-mono text-sm text-neutral-500">
        One email when a new post goes out. No spam. Unsubscribe any time.
      </p>
      <div className="mt-6 max-w-xl">
        <NewsletterForm source={source} />
      </div>
    </section>
  )
}
