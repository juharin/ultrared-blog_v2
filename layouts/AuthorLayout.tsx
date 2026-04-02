import { ReactNode } from 'react'
import type { Author as Authors } from '@/lib/content'
import Image from '@/components/Image'
import SocialIcon from '@/components/social-icons'

interface Props {
  children: ReactNode
  content: Authors
}

export default function AuthorLayout({ children, content }: Props) {
  const { name, avatar, occupation, email, bluesky, linkedin, github } = content

  return (
    <div className="pt-12 pb-16">
      {/* Header */}
      <div className="mb-12">
        {avatar && (
          <div className="mb-8">
            <Image
              src={avatar}
              alt={name || 'Profile'}
              width={120}
              height={120}
              className="h-28 w-28 object-cover grayscale"
            />
          </div>
        )}
        <h1 className="text-6xl font-black tracking-tighter text-black sm:text-7xl lg:text-8xl dark:text-white">
          {name ? name.toUpperCase() : 'ABOUT'}
        </h1>
        {occupation && <p className="mt-2 font-mono text-sm text-neutral-500">{occupation}</p>}
        <div className="mt-4 flex gap-3">
          <SocialIcon kind="mail" href={`mailto:${email}`} size={5} />
          <SocialIcon kind="github" href={github} size={5} />
          <SocialIcon kind="linkedin" href={linkedin} size={5} />
          <SocialIcon kind="bluesky" href={bluesky} size={5} />
        </div>
      </div>

      {/* Content */}
      <div className="prose prose-lg dark:prose-invert max-w-none">{children}</div>
    </div>
  )
}
