export function pickFontSize(title: string): number {
  const n = title.length
  if (n <= 35) return 88
  if (n <= 55) return 68
  return 52
}
