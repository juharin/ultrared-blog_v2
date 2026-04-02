import Link from 'next/link'
import { slug } from 'github-slugger'
interface Props {
  text: string
}

const Tag = ({ text }: Props) => {
  return (
    <Link
      href={`/tags/${slug(text)}`}
      className="font-mono text-xs text-neutral-400 hover:text-black dark:hover:text-white"
    >
      #{text.split(' ').join('-')}
    </Link>
  )
}

export default Tag
