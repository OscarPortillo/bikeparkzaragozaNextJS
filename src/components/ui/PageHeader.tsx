import type { ReactNode } from 'react'

import { Container } from './Container'
import { TrailDivider } from './TrailDivider'

type Props = { eyebrow?: string; title: string; children?: ReactNode }

/** Cabecera de las páginas interiores. */
export function PageHeader({ eyebrow, title, children }: Props) {
  return (
    <header className="pt-12 pb-2 sm:pt-16">
      <Container>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="display mt-3 text-3xl break-words sm:text-5xl">{title}</h1>
        {children && <div className="mt-5 max-w-2xl text-lg text-stone-700">{children}</div>}
        <TrailDivider className="mt-8" />
      </Container>
    </header>
  )
}
