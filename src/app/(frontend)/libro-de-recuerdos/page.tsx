import type { Metadata } from 'next'
import Image from 'next/image'

import { RecuerdoForm } from '@/components/forms/RecuerdoForm'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { formatDate, isoDate } from '@/lib/format'
import { mediaSrc } from '@/lib/media'
import { getRecuerdosAprobados, getWilly } from '@/lib/queries'
import type { FotosRecuerdo } from '@/payload-types'

export async function generateMetadata(): Promise<Metadata> {
  const willy = await getWilly()
  return {
    title: 'Libro de recuerdos',
    description: `Recuerdos de ${willy.nombre} compartidos por quienes le conocieron.`,
  }
}

const asFoto = (v: unknown): FotosRecuerdo | null =>
  v && typeof v === 'object' && 'url' in v ? (v as FotosRecuerdo) : null

export default async function LibroPage() {
  const [willy, recuerdos] = await Promise.all([getWilly(), getRecuerdosAprobados()])

  return (
    <>
      <PageHeader eyebrow={`En memoria de ${willy.nombre}`} title="Libro de recuerdos">
        <p>
          Si tienes un recuerdo de {willy.nombre}, puedes dejarlo aquí. Lo revisaremos antes de
          publicarlo.
        </p>
        <a
          href="#deja-tu-recuerdo"
          className="link mt-4 inline-flex min-h-11 items-center text-base font-medium lg:hidden"
        >
          Deja tu recuerdo ↓
        </a>
      </PageHeader>

      <Container className="grid gap-16 pt-6 pb-20 lg:grid-cols-[1fr_24rem] lg:gap-20">
        <section aria-labelledby="recuerdos" className="lg:order-1">
          <h2 id="recuerdos" className="display text-xl sm:text-2xl">
            Recuerdos
          </h2>
          {recuerdos.length === 0 ? (
            <p className="mt-6 text-stone-700">Aún no hay recuerdos publicados.</p>
          ) : (
            <ul className="mt-8 grid gap-10">
              {recuerdos.map((r) => {
                const foto = asFoto(r.foto)
                const src = mediaSrc(foto?.url)
                const fecha = r.aprobadoEl ?? r.createdAt
                return (
                  <li key={r.id}>
                    <article className="border-t border-stone-300 pt-8">
                      {foto && src && (
                        <div className="mb-6 overflow-hidden bg-stone-200">
                          <Image
                            src={src}
                            alt={foto.alt || `Foto compartida por ${r.nombre}`}
                            width={foto.width ?? 1200}
                            height={foto.height ?? 900}
                            sizes="(min-width: 1024px) 640px, 100vw"
                            // Sin optimizador: así, si un recuerdo se retira, su foto deja
                            // de estar accesible al momento (no queda copia en caché).
                            unoptimized
                            className="h-auto max-h-[32rem] w-full object-contain"
                          />
                        </div>
                      )}
                      <p className="prose-homenaje whitespace-pre-line text-stone-900">
                        {r.mensaje}
                      </p>
                      <footer className="mt-4 text-sm text-stone-600">
                        <span className="font-semibold text-stone-800">{r.nombre}</span>
                        {fecha && (
                          <>
                            {' · '}
                            <time dateTime={isoDate(fecha)}>{formatDate(fecha)}</time>
                          </>
                        )}
                      </footer>
                    </article>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="dejar" className="lg:order-2">
          <div id="deja-tu-recuerdo" className="scroll-mt-28">
            <h2 id="dejar" className="display text-xl sm:text-2xl">
              Deja tu recuerdo
            </h2>
            <div className="mt-6">
              <RecuerdoForm nombreWilly={willy.nombre} />
            </div>
          </div>
        </section>
      </Container>
    </>
  )
}
