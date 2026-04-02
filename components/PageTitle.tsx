import { ReactNode } from 'react'

interface Props {
  children: ReactNode
}

export default function PageTitle({ children }: Props) {
  return (
    <h1 className="text-3xl font-black tracking-tighter text-black sm:text-4xl dark:text-white">
      {children}
    </h1>
  )
}
