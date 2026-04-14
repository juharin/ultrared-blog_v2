import type { ReactElement } from 'react'
import { ImageResponse } from 'next/og'
import { NextResponse } from 'next/server'
import { loadFonts } from './_lib/fonts'
import { renderHome, renderNewsletter, renderPost } from './_lib/render'

export const runtime = 'edge'

const FALLBACK_PATH = '/og/default.png'
const MAX_TITLE_LENGTH = 200

function fallback(request: Request) {
  const target = new URL(FALLBACK_PATH, request.url)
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
        if (!title || title.length > MAX_TITLE_LENGTH) return fallback(request)
        element = renderPost(title)
        break
      case 'newsletter':
        element = renderNewsletter()
        break
      case 'home':
        element = renderHome()
        break
      default:
        return fallback(request)
    }

    const fonts = await loadFonts()
    return new ImageResponse(element, {
      width: 1200,
      height: 630,
      fonts,
      headers: {
        'Cache-Control': 'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800',
      },
    })
  } catch (err) {
    console.error('OG render failed:', err)
    return fallback(request)
  }
}
