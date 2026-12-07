import type { Metadata } from 'next'
import Link from 'next/link'

import { Container } from '@/components/ui/Container'
import { Icon, type IconName } from '@/components/ui/Icon'
import { PageHeader } from '@/components/ui/PageHeader'
import { RichText } from '@/components/ui/RichText'
import { Texto } from '@/components/ui/Texto'
import { formatTime, formatWeekdayDate, isoDate } from '@/lib/format'
import { paths } from '@/lib/paths'
import { getComoAyudar, getProximasJornadas } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Cómo ayudar',
  description: 'Formas de colaborar para mantener el BikePark Zaragoza.',
}

// Las jornadas pasadas desaparecen solas: se regenera cada hora además de al guardar.
export const revalidate = 3600

const ICONO: Record<string, IconName> = {
  pala: 'pala',
  donacion: 'corazon',
  material: 'material',
  difundir: 'difundir',
  otro: 'mano',
}

export default async function ComoAyudarPage() {
  const [ayuda, jornadas] = await Promise.all([getComoAyudar(), getProximasJornadas()])
  const formas = ayuda.formas ?? []
  const mostrarJornadas = ayuda.mostrarJornadas !== false && jornadas.length > 0

  return (
    <>
      <PageHeader eyebrow="Colabora" title="Cómo ayudar" />
      <Container className="grid gap-16 pt-6 pb-20">
        <RichText data={ayuda.intro} className="max-w-3xl" />

        {formas.length > 0 && (
          <section aria-labelledby="formas">
            <h2 id="formas" className="sr-only">
              Formas de colaborar
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {formas.map((f, i) => (
                <li
                  key={f.id ?? i}
                  className="flex flex-col border border-stone-300 bg-white/60 p-6"
                >
                  <Icon name={ICONO[f.icono ?? 'otro'] ?? 'mano'} className="text-accent h-9 w-9" />
                  <h3 className="mt-5 text-xl font-semibold">
                    <Texto>{f.titulo}</Texto>
                  </h3>
                  {f.descripcion && (
                    <p className="mt-2 flex-1 text-stone-700">
                      <Texto>{f.descripcion}</Texto>
                    </p>
                  )}
                  {f.enlaceUrl && (
                    <a
                      href={f.enlaceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link mt-4 inline-flex min-h-11 items-center gap-1 font-medium"
                    >
                      {f.enlaceTexto || 'Más información'}{' '}
                      <Icon name="externo" className="h-4 w-4" />
                      <span className="sr-only">(abre en una pestaña nueva)</span>
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {mostrarJornadas && (
          <section aria-labelledby="jornadas">
            <h2 id="jornadas" className="display text-2xl sm:text-3xl">
              Próximas jornadas de trabajo
            </h2>
            <ul className="mt-8 grid gap-4">
              {jornadas.map((j) => (
                <li
                  key={j.id}
                  className="border-accent grid gap-4 border-l-4 bg-white/70 p-5 sm:grid-cols-[14rem_1fr] sm:p-6"
                >
                  <p>
                    <time
                      dateTime={isoDate(j.inicio)}
                      className="block font-semibold first-letter:uppercase"
                    >
                      {formatWeekdayDate(j.inicio)}
                    </time>
                    <span className="text-stone-700">
                      {formatTime(j.inicio)}
                      {j.fin && <> – {formatTime(j.fin)}</>}
                    </span>
                  </p>
                  <div>
                    <h3 className="text-lg font-semibold">{j.titulo}</h3>
                    <dl className="mt-2 grid gap-2 text-stone-800">
                      {j.puntoEncuentro && (
                        <div>
                          <dt className="inline font-medium">Punto de encuentro: </dt>
                          <dd className="inline">{j.puntoEncuentro}</dd>
                        </div>
                      )}
                      {j.descripcion && (
                        <div>
                          <dt className="sr-only">Qué se va a hacer</dt>
                          <dd>
                            <Texto>{j.descripcion}</Texto>
                          </dd>
                        </div>
                      )}
                      {j.queTraer && (
                        <div>
                          <dt className="inline font-medium">Qué traer: </dt>
                          <dd className="inline">
                            <Texto>{j.queTraer}</Texto>
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="text-stone-700">
          ¿Quieres colaborar de otra forma?{' '}
          <Link href={paths.contacto} className="link">
            Escríbenos
          </Link>
          .
        </p>
      </Container>
    </>
  )
}
