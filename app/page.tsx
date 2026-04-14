import type { Metadata } from 'next'
import Hero from './Hero'
import siteMetadata from '@/data/siteMetadata'

export const metadata: Metadata = {
  openGraph: {
    images: [`${siteMetadata.siteUrl}/og?type=home`],
  },
  twitter: {
    images: [`${siteMetadata.siteUrl}/og?type=home`],
  },
}

export default function Page() {
  return <Hero />
}
