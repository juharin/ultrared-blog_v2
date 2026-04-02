import { ReactNode } from 'react'
import type { Author as Authors } from '@/lib/content'
import SocialIcon from '@/components/social-icons'

interface Props {
  children: ReactNode
  content: Authors
}

export default function AuthorLayout({ children, content }: Props) {
  const { name, occupation, email, twitter, linkedin, github } = content

  return (
    <div className="pt-12 pb-16">
      {/* Header */}
      <div className="mb-12">
        <h1 className="text-5xl font-black tracking-tighter text-black sm:text-6xl dark:text-white">
          {name ? name.toUpperCase() : 'ABOUT'}
        </h1>
        {occupation && <p className="mt-2 font-mono text-sm text-neutral-500">{occupation}</p>}
        <div className="mt-4 flex gap-3">
          <SocialIcon kind="mail" href={`mailto:${email}`} size={5} />
          <SocialIcon kind="github" href={github} size={5} />
          <SocialIcon kind="linkedin" href={linkedin} size={5} />
          <SocialIcon kind="twitter" href={twitter} size={5} />
        </div>
      </div>

      {/* Content */}
      <div className="prose dark:prose-invert max-w-none">{children}</div>
    </div>
  )
}
