import type { Metadata } from 'next'
import Hero from './Hero'
import siteMetadata from '@/data/siteMetadata'

const ogUrl = `${siteMetadata.siteUrl.replace(/\/+$/, '')}/og?type=home`

export const metadata: Metadata = {
  openGraph: {
    images: [ogUrl],
  },
  twitter: {
    images: [ogUrl],
  },
}

export default function Page() {
  return <Hero />
}
