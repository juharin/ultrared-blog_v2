import type { Metadata } from 'next'
import Hero from './Hero'
import NewsletterCTA from '@/components/NewsletterCTA'
import siteMetadata from '@/data/siteMetadata'

const ogUrl = `${siteMetadata.siteUrl}/og?type=home`

export const metadata: Metadata = {
  openGraph: {
    images: [ogUrl],
  },
  twitter: {
    images: [ogUrl],
  },
}

export default function Page() {
  return (
    <>
      <Hero />
      <NewsletterCTA source="homepage" />
    </>
  )
}
