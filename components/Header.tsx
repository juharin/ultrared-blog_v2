'use client'

import headerNavLinks from '@/data/headerNavLinks'
import LightLogo from '@/data/Ultrared-logo-white-no-bg.svg'
import DarkLogo from '@/data/Ultrared-logo-black-no-bg.svg'
import Link from './Link'
import MobileNav from './MobileNav'
import ThemeSwitch from './ThemeSwitch'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'

const Header = () => {
  const [mounted, setMounted] = useState(false)
  const { theme, resolvedTheme } = useTheme()

  useEffect(() => setMounted(true), [])

  const isDark = mounted && (theme === 'dark' || resolvedTheme === 'dark')

  return (
    <header className="flex items-center justify-between py-8">
      <Link href="/" aria-label="Ultrared">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8">{isDark ? <LightLogo /> : <DarkLogo />}</div>
          <span className="text-sm font-extrabold tracking-[0.2em] uppercase">ULTRARED</span>
        </div>
      </Link>
      <div className="flex items-center gap-6">
        <nav className="hidden items-center gap-6 sm:flex">
          {headerNavLinks.map((link) => (
            <Link
              key={link.title}
              href={link.href}
              className="text-xs font-medium tracking-widest text-neutral-500 uppercase transition-colors hover:text-black dark:hover:text-white"
            >
              {link.short}
            </Link>
          ))}
        </nav>
        <ThemeSwitch />
        <MobileNav />
      </div>
    </header>
  )
}

export default Header
