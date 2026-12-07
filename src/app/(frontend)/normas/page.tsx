import type { Metadata } from 'next'

import { Container } from '@/components/ui/Container'
import { Icon, type IconName } from '@/components/ui/Icon'
import { PageHeader } from '@/components/ui/PageHeader'
import { RichText } from '@/components/ui/RichText'
import { Texto } from '@/components/ui/Texto'
import { CATEGORIAS_NORMA } from '@/globals/Normas'
import { isRichTextEmpty } from '@/lib/lexical'
import { getNormas } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Normas',
  description: 'Normas de uso del BikePark Zaragoza.',
}

const ICONO: Record<string, IconName> = {
  seguridad: 'casco',
  respeto: 'mano',
  lineas: 'sendero',
  entorno: 'hoja',
}

export default async function NormasPage() {
  const { intro, normas, avisoResponsabilidad } = await getNormas()
  const lista = normas ?? []

  return (
    <>
      <PageHeader eyebrow="Antes de rodar" title="Normas">
        {intro && <Texto>{intro}</Texto>}
      </PageHeader>
      <Container className="pt-6 pb-20">
        {!isRichTextEmpty(avisoResponsabilidad) && (
          <aside
            aria-label="Aviso de responsabilidad y uso de casco"
            className="border-ink mb-12 flex gap-4 border-2 bg-white p-5 sm:p-7"
          >
            <Icon name="casco" className="text-accent h-10 w-10 shrink-0" />
            <RichText data={avisoResponsabilidad} className="prose-p:my-2" />
          </aside>
        )}
        {lista.length > 0 && (
          <ol className="grid gap-px border border-stone-300 bg-stone-300">
            {lista.map((n, i) => {
              const cat = CATEGORIAS_NORMA.find((c) => c.value === n.categoria)
              return (
                <li key={n.id ?? i} className="bg-paper flex gap-4 p-5 sm:gap-6 sm:p-6">
                  <span
                    aria-hidden="true"
                    className="display text-accent w-8 shrink-0 text-xl tabular-nums sm:w-10 sm:text-2xl"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-lg font-semibold">
                      <Texto>{n.texto}</Texto>
                    </p>
                    {n.detalle && (
                      <p className="mt-1 text-stone-700">
                        <Texto>{n.detalle}</Texto>
                      </p>
                    )}
                    {cat && (
                      <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.12em] text-stone-600 uppercase">
                        <Icon name={ICONO[cat.value] ?? 'escudo'} className="h-4 w-4" />
                        {cat.label}
                      </p>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </Container>
    </>
  )
}
