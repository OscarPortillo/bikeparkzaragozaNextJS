import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'

import { ParkStatus } from '@/components/blocks/ParkStatus'
import { Container } from '@/components/ui/Container'
import { Icon, type IconName } from '@/components/ui/Icon'
import { MediaImage } from '@/components/ui/MediaImage'
import { Texto } from '@/components/ui/Texto'
import { TrailDivider } from '@/components/ui/TrailDivider'
import { formatDate, isoDate } from '@/lib/format'
import { asMedia } from '@/lib/media'
import { paths } from '@/lib/paths'
import { getAjustes, getEstadoParque, getInicio, getUltimasNoticias, getWilly } from '@/lib/queries'

// Las páginas se regeneran al guardar en el panel; esto es solo un seguro.
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const ajustes = await getAjustes()
  return {
    title: { absolute: ajustes.nombre },
    description: ajustes.descripcion ?? undefined,
  }
}

const ACCESOS: { href: string; label: string; icon: IconName }[] = [
  { href: paths.normas, label: 'Normas', icon: 'escudo' },
  { href: paths.horario, label: 'Horario', icon: 'reloj' },
  { href: paths.ubicacion, label: 'Ubicación', icon: 'pin' },
  { href: paths.comoAyudar, label: 'Cómo ayudar', icon: 'pala' },
]

export default async function HomePage() {
  const [ajustes, inicio, willy, estado, noticias] = await Promise.all([
    getAjustes(),
    getInicio(),
    getWilly(),
    getEstadoParque(),
    getUltimasNoticias(3),
  ])
  const fotoHero = asMedia(inicio.fotoHero)
  const willyFoto = asMedia(inicio.willyFoto) ?? asMedia(willy.foto)
  const willyTitulo = inicio.willyTitulo || willy.nombre
  const hayWilly = Boolean(willyTitulo || inicio.willyTexto || willyFoto)

  return (
    <>
      {/* ─── Cabecera ─────────────────────────────────────────────── */}
      {/*
        Con foto: en móvil la foto (vertical) ocupa todo el fondo; en escritorio ocupa
        la mitad derecha a toda altura y se funde en oscuro hacia el logo y la frase.
      */}
      <section
        className={`relative isolate flex overflow-hidden ${fotoHero ? 'on-dark text-paper min-h-[70svh] items-end bg-stone-950 md:min-h-[78svh] md:items-center' : 'min-h-[50svh] items-end'}`}
      >
        {fotoHero && (
          <div className="absolute inset-0 -z-20 md:left-auto md:w-[48%]">
            <MediaImage media={fotoHero} fill priority sizes="(min-width: 768px) 48vw, 100vw" />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/45 to-stone-950/10 md:bg-gradient-to-r md:from-stone-950 md:via-stone-950/30 md:to-transparent"
            />
          </div>
        )}
        <Container
          className={`flex flex-col items-center py-14 text-center sm:py-20 ${fotoHero ? 'md:mx-0 md:w-[52%] md:max-w-none' : ''}`}
        >
          {/* El logo es el título principal de la portada (único <h1>). */}
          <h1>
            <Image
              src={fotoHero ? '/brand/logo-bikepark-blanco.svg' : '/brand/logo-bikepark.svg'}
              alt={ajustes.nombre}
              width={280}
              height={252}
              priority
              unoptimized
              className="h-auto w-44 sm:w-60"
            />
          </h1>
          {inicio.fraseHero && (
            <p className="mt-8 max-w-2xl font-serif text-xl leading-relaxed text-balance italic sm:text-2xl">
              <Texto>{inicio.fraseHero}</Texto>
            </p>
          )}
        </Container>
      </section>

      {/* ─── Estado del parque ────────────────────────────────────── */}
      <Container className="relative z-10 -mt-6">
        <ParkStatus estado={estado} />
      </Container>

      {/* ─── Willy ────────────────────────────────────────────────── */}
      {hayWilly && (
        <section aria-labelledby="home-willy" className="py-16 sm:py-24">
          <Container className="grid items-start gap-10 md:grid-cols-2 md:gap-16">
            {willyFoto && (
              <div className="relative order-2 aspect-[4/5] overflow-hidden bg-stone-200">
                <MediaImage media={willyFoto} fill sizes="(min-width: 768px) 50vw, 100vw" />
              </div>
            )}
            <div className={willyFoto ? 'order-1 md:pt-2' : 'md:col-span-2 md:max-w-2xl'}>
              <h2 id="home-willy">
                <span className="eyebrow block">En memoria de</span>
                <span className="display mt-3 block text-3xl sm:text-4xl">{willyTitulo}</span>
              </h2>
              {inicio.willyTexto && (
                <p className="prose-homenaje mt-6 text-stone-800">
                  <Texto>{inicio.willyTexto}</Texto>
                </p>
              )}
              <Link
                href={paths.willy}
                className="border-ink hover:bg-ink hover:text-paper mt-8 inline-flex min-h-11 items-center gap-2 border px-5 text-sm font-semibold tracking-[0.12em] uppercase transition-colors"
              >
                Su historia <Icon name="flecha" className="h-4 w-4" />
              </Link>
            </div>
          </Container>
        </section>
      )}

      <Container>
        <TrailDivider />
      </Container>

      {/* ─── Accesos rápidos ──────────────────────────────────────── */}
      <section aria-labelledby="home-info" className="py-16 sm:py-20">
        <Container>
          <h2 id="home-info" className="display text-2xl sm:text-3xl">
            Para venir a rodar
          </h2>
          {inicio.introParque && (
            <p className="mt-4 max-w-2xl text-lg text-stone-700">
              <Texto>{inicio.introParque}</Texto>
            </p>
          )}
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {ACCESOS.map((a) => (
              <li key={a.href}>
                <Link
                  href={a.href}
                  className="group hover:border-accent flex h-full min-h-32 flex-col justify-between border border-stone-300 bg-white/60 p-4 transition-colors sm:p-6"
                >
                  <Icon name={a.icon} className="text-accent h-8 w-8" />
                  <span className="mt-6 flex items-center justify-between gap-2 text-sm font-semibold tracking-[0.12em] uppercase">
                    {a.label}
                    <Icon
                      name="flecha"
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* ─── Noticias (solo si hay) ───────────────────────────────── */}
      {noticias.length > 0 && (
        <section aria-labelledby="home-noticias" className="bg-stone-100 py-16 sm:py-20">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="home-noticias" className="display text-2xl sm:text-3xl">
                Noticias
              </h2>
              <Link href={paths.noticias} className="link text-sm font-medium">
                Ver todas
              </Link>
            </div>
            <ul className="mt-8 grid gap-6 md:grid-cols-3">
              {noticias.map((a) => (
                <li key={a.id}>
                  <article className="flex h-full flex-col">
                    {asMedia(a.imagen) && (
                      <div className="relative mb-4 aspect-[3/2] overflow-hidden bg-stone-200">
                        <MediaImage media={a.imagen} fill sizes="(min-width: 768px) 33vw, 100vw" />
                      </div>
                    )}
                    <time dateTime={isoDate(a.fecha)} className="text-sm text-stone-600">
                      {formatDate(a.fecha)}
                    </time>
                    <h3 className="mt-1 text-lg font-semibold">
                      <Link
                        href={paths.noticia(a.slug ?? '')}
                        className="hover:text-accent hover:underline"
                      >
                        {a.titulo}
                      </Link>
                    </h3>
                    {a.resumen && <p className="mt-2 text-stone-700">{a.resumen}</p>}
                  </article>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  )
}
