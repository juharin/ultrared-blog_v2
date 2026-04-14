import type { ReactElement } from 'react'
import { ImageResponse } from 'next/og'
import { NextResponse } from 'next/server'
import { loadFonts } from './_lib/fonts'
import { renderHome, renderNewsletter, renderPost } from './_lib/render'
import siteMetadata from '@/data/siteMetadata'

export const runtime = 'edge'

const FALLBACK_PATH = '/og/default.png'

function fallback(baseUrl: string) {
  const target = new URL(FALLBACK_PATH, baseUrl)
  return NextResponse.redirect(target, 302)
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const type = url.searchParams.get('type') ?? 'home'
    const title = url.searchParams.get('title') ?? ''

    let element: ReactElement
    switch (type) {
      case 'post':
        if (!title) return fallback(siteMetadata.siteUrl)
        element = renderPost(title)
        break
      case 'newsletter':
        element = renderNewsletter()
        break
      case 'home':
        element = renderHome()
        break
      default:
        return fallback(siteMetadata.siteUrl)
    }

    const fonts = await loadFonts()
    return new ImageResponse(element, {
      width: 1200,
      height: 630,
      fonts,
      headers: {
        'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
      },
    })
  } catch (err) {
    console.error('OG render failed:', err)
    return fallback(siteMetadata.siteUrl)
  }
}
