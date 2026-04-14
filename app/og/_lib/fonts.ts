export type LoadedFont = {
  name: string
  data: ArrayBuffer
  weight: 300 | 700
  style: 'normal' | 'italic'
}

async function loadFont(url: URL): Promise<ArrayBuffer> {
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`Failed to load font at ${url.toString()}: ${res.status}`)
  }
  return res.arrayBuffer()
}

export async function loadFonts(): Promise<LoadedFont[]> {
  const [bold, light] = await Promise.all([
    loadFont(new URL('../_fonts/SpaceGrotesk-Bold.woff', import.meta.url)),
    loadFont(new URL('../_fonts/SpaceGrotesk-Light.woff', import.meta.url)),
  ])
  return [
    { name: 'Space Grotesk', data: bold, weight: 700, style: 'normal' },
    { name: 'Space Grotesk', data: light, weight: 300, style: 'normal' },
  ]
}
