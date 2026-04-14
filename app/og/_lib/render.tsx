import type { ReactElement } from 'react'
import { pickFontSize } from './sizing'

const BG = '#000000'
const FG = '#ffffff'
const DIM = '#aaaaaa'
const GRADIENT = 'linear-gradient(90deg, #ff1744, #d500f9, #651fff)'

const PADDING = '72px 80px'
const FONT = 'Space Grotesk'

function Frame({ children }: { children: ReactElement | ReactElement[] }) {
  return (
    <div
      style={{
        width: '1200px',
        height: '630px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: PADDING,
        background: BG,
        color: FG,
        fontFamily: FONT,
        boxSizing: 'border-box',
      }}
    >
      {children}
    </div>
  )
}

function GradientLabel({ children }: { children: string }) {
  return (
    <div
      style={{
        fontSize: 20,
        fontWeight: 300,
        fontStyle: 'italic',
        letterSpacing: '0.3em',
        textTransform: 'uppercase',
        backgroundImage: GRADIENT,
        backgroundClip: 'text',
        color: 'transparent',
      }}
    >
      {children}
    </div>
  )
}

function Footer({ left, right }: { left: string; right: string }) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        fontSize: 22,
        fontWeight: 300,
      }}
    >
      <span>{left}</span>
      <span style={{ fontWeight: 700, letterSpacing: '0.15em' }}>{right}</span>
    </div>
  )
}

export function renderPost(title: string): ReactElement {
  const size = pickFontSize(title)
  return (
    <Frame>
      <GradientLabel>Beyond the visible spectrum</GradientLabel>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          fontSize: size,
          fontWeight: 700,
          lineHeight: 1.05,
          letterSpacing: '-0.02em',
          maxWidth: 960,
        }}
      >
        {title}
      </div>
      <Footer left="juha rinne · ultrared.dev" right="ULTRARED" />
    </Frame>
  )
}

export function renderHome(): ReactElement {
  return (
    <Frame>
      <GradientLabel>juha rinne · software architect</GradientLabel>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            fontSize: 160,
            fontWeight: 700,
            letterSpacing: '0.02em',
            lineHeight: 1,
          }}
        >
          ULTRARED
        </div>
        <div
          style={{
            fontSize: 44,
            fontWeight: 300,
            fontStyle: 'italic',
            marginTop: 8,
            backgroundImage: GRADIENT,
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          beyond the visible spectrum.
        </div>
      </div>
      <Footer left="software, projects, writing" right="ultrared.dev" />
    </Frame>
  )
}

export function renderNewsletter(): ReactElement {
  return (
    <Frame>
      <GradientLabel>Beyond the visible spectrum</GradientLabel>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            fontSize: 108,
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: '-0.02em',
          }}
        >
          Ultrared Newsletter
        </div>
        <div
          style={{
            fontSize: 28,
            fontWeight: 300,
            color: DIM,
            marginTop: 16,
            maxWidth: 900,
            lineHeight: 1.3,
            display: 'flex',
          }}
        >
          Frontend at scale, mobile in the enterprise, AI for developers — from a Nordic software architect.
        </div>
      </div>
      <Footer left="juha rinne · ultrared.dev/newsletter" right="ULTRARED" />
    </Frame>
  )
}
