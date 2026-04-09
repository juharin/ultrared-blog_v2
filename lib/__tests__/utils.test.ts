import { describe, it, expect } from 'vitest'
import { formatDate } from '../utils'

describe('formatDate', () => {
  it('formats a date string to long US format', () => {
    expect(formatDate('2026-01-15')).toBe('January 15, 2026')
  })

  it('respects locale parameter', () => {
    const result = formatDate('2026-01-15', 'fi-FI')
    // Finnish locale: "15. tammikuuta 2026" or similar
    expect(result).toContain('2026')
    expect(result).not.toBe('January 15, 2026')
  })
})
