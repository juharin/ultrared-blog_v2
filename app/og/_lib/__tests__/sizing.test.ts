import { describe, it, expect } from 'vitest'
import { pickFontSize } from '../sizing'

describe('pickFontSize', () => {
  it('returns 88 for short titles (≤35 chars)', () => {
    expect(pickFontSize('OAuth at Scale')).toBe(88)
    expect(pickFontSize('x'.repeat(35))).toBe(88)
  })

  it('returns 68 for medium titles (36–55 chars)', () => {
    expect(pickFontSize('x'.repeat(36))).toBe(68)
    expect(pickFontSize('x'.repeat(55))).toBe(68)
  })

  it('returns 52 for long titles (≥56 chars)', () => {
    expect(pickFontSize('x'.repeat(56))).toBe(52)
    expect(pickFontSize('What I Learned Building Micro-Frontends for 100+ Developers')).toBe(52)
  })

  it('handles empty title as short', () => {
    expect(pickFontSize('')).toBe(88)
  })
})
