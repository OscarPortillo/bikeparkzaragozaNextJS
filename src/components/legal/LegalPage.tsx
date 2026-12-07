import type { ReactNode } from 'react'

import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { Texto } from '@/components/ui/Texto'
import { formatDate } from '@/lib/format'
import { pendiente } from '@/lib/pendiente'

type Props = { title: string; actualizado: string; intro?: ReactNode; children: ReactNode }

/** Plantilla de las páginas legales: cabecera, texto con medida de lectura y fecha. */
export function LegalPage({ title, actualizado, intro, children }: Props) {
  return (
    <>
      <PageHeader eyebrow="Información legal" title={title}>
        {intro}
      </PageHeader>
      {/* Mismo borde izquierdo que la cabecera; el texto, con medida de lectura. */}
      <Container className="pt-6 pb-20">
        <div className="prose prose-stone prose-a:text-accent prose-headings:font-sans prose-headings:tracking-wide prose-h2:mt-12 prose-h2:text-xl prose-li:my-1 max-w-3xl">
          {children}
        </div>
        <p className="mt-14 max-w-3xl border-t border-stone-300 pt-5 text-sm text-stone-600">
          Última actualización:{' '}
          <time dateTime={actualizado}>{formatDate(`${actualizado}T12:00:00Z`)}</time>
        </p>
      </Container>
    </>
  )
}

/** Dato del panel o, si falta, el marcador [PENDIENTE: …] resaltado. */
export function Dato({ value, que }: { value?: string | null; que: string }) {
  return <Texto>{value?.trim() || pendiente(que)}</Texto>
}

/** Email como enlace; si falta, marcador [PENDIENTE: …]. */
export function Email({ value, que }: { value?: string | null; que: string }) {
  const email = value?.trim()
  if (!email) return <Texto>{pendiente(que)}</Texto>
  return <a href={`mailto:${email}`}>{email}</a>
}

/** Enlace externo (pestaña nueva). */
export function Externo({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> (abre en una pestaña nueva)</span>
    </a>
  )
}
