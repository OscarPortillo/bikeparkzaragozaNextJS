import type { Metadata } from 'next'

import { Container } from '@/components/ui/Container'
import { Icon } from '@/components/ui/Icon'
import { MediaImage } from '@/components/ui/MediaImage'
import { PageHeader } from '@/components/ui/PageHeader'
import { RichText } from '@/components/ui/RichText'
import { Texto } from '@/components/ui/Texto'
import { BICIS, DIFICULTADES } from '@/collections/Zonas'
import { isRichTextEmpty } from '@/lib/lexical'
import { asMedia } from '@/lib/media'
import { getParque, getZonas } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'El parque',
  description: 'Líneas y zonas del BikePark Zaragoza y quién lo mantiene.',
}

/** Nivel 1–4 para el indicador visual de dificultad (siempre con texto). */
const NIVEL: Record<string, number> = { iniciacion: 1, media: 2, avanzada: 3, experta: 4 }

export default async function ParquePage() {
  const [parque, zonas] = await Promise.all([getParque(), getZonas()])
  const foto = asMedia(parque.foto)

  return (
    <>
      <PageHeader eyebrow="El BikePark" title="El parque" />
      <Container className="pt-6 pb-20">
        {parque.aviso && (
          <aside
            aria-label="Aviso: instalaciones abiertas, cada uno es responsable"
            className="border-ink mb-12 flex gap-4 border-2 bg-white p-5 sm:p-7"
          >
            <Icon name="casco" className="text-accent h-10 w-10 shrink-0" />
            <div className="grid gap-2 text-lg">
              {parque.aviso.split(/\n\s*\n/).map((p, i) => (
                <p key={i} className={i === 0 ? 'font-semibold' : 'text-stone-700'}>
                  <Texto>{p.trim()}</Texto>
                </p>
              ))}
            </div>
          </aside>
        )}
        {foto && (
          <div className="relative mb-12 aspect-[16/9] overflow-hidden bg-stone-200 sm:aspect-[21/9]">
            <MediaImage media={foto} fill priority sizes="(min-width: 1152px) 1152px, 100vw" />
          </div>
        )}
        <RichText data={parque.descripcion} className="max-w-3xl" />

        {zonas.length > 0 && (
          <section aria-labelledby="zonas" className="mt-16">
            <h2 id="zonas" className="display text-2xl sm:text-3xl">
              Líneas y zonas
            </h2>
            <ul className="mt-8 grid gap-8 md:grid-cols-2">
              {zonas.map((z) => {
                const dif = DIFICULTADES.find((d) => d.value === z.dificultad)
                const bicis = (z.bicis ?? [])
                  .map((b) => BICIS.find((x) => x.value === b)?.label)
                  .filter(Boolean)
                return (
                  <li key={z.id}>
                    <article className="flex h-full flex-col border border-stone-300 bg-white/60">
                      {asMedia(z.foto) && (
                        <div className="relative aspect-[3/2] overflow-hidden bg-stone-200">
                          <MediaImage media={z.foto} fill sizes="(min-width: 768px) 50vw, 100vw" />
                        </div>
                      )}
                      <div className="flex flex-1 flex-col p-5 sm:p-6">
                        <p className="eyebrow !text-stone-600">
                          {z.tipo === 'zona' ? 'Zona' : 'Línea'}
                        </p>
                        <h3 className="mt-1 text-xl font-semibold">
                          <Texto>{z.nombre}</Texto>
                        </h3>
                        {(dif || bicis.length > 0) && (
                          <dl className="mt-4 grid gap-2 text-sm">
                            {dif && (
                              <div className="flex items-center gap-3">
                                <dt className="w-28 shrink-0 text-stone-600">Dificultad</dt>
                                <dd className="flex items-center gap-2 font-medium">
                                  <span aria-hidden="true" className="flex gap-0.5">
                                    {[1, 2, 3, 4].map((n) => (
                                      <span
                                        key={n}
                                        className={`h-2.5 w-2.5 rotate-45 ${n <= (NIVEL[dif.value] ?? 0) ? 'bg-accent' : 'bg-stone-300'}`}
                                      />
                                    ))}
                                  </span>
                                  {dif.label}
                                </dd>
                              </div>
                            )}
                            {bicis.length > 0 && (
                              <div className="flex items-start gap-3">
                                <dt className="w-28 shrink-0 text-stone-600">Bici recomendada</dt>
                                <dd className="font-medium">{bicis.join(', ')}</dd>
                              </div>
                            )}
                          </dl>
                        )}
                        {z.descripcion && (
                          <p className="mt-4 text-stone-700">
                            <Texto>{z.descripcion}</Texto>
                          </p>
                        )}
                      </div>
                    </article>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        {!isRichTextEmpty(parque.mantenimiento) && (
          <section
            aria-labelledby="mantenimiento"
            className="mt-16 border-t border-stone-300 pt-12"
          >
            <h2 id="mantenimiento" className="display text-2xl sm:text-3xl">
              Quién lo mantiene
            </h2>
            <RichText data={parque.mantenimiento} className="mt-6 max-w-3xl" />
          </section>
        )}
      </Container>
    </>
  )
}
