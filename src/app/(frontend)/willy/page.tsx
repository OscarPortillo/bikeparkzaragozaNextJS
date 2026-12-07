import type { Metadata } from 'next'
import Link from 'next/link'

import { Gallery } from '@/components/blocks/Gallery'
import { TrailScroll } from '@/components/blocks/TrailScroll'
import { Container } from '@/components/ui/Container'
import { Icon } from '@/components/ui/Icon'
import { MediaImage } from '@/components/ui/MediaImage'
import { RichText } from '@/components/ui/RichText'
import { Texto } from '@/components/ui/Texto'
import { TrailDivider } from '@/components/ui/TrailDivider'
import { toGalleryPhotos } from '@/lib/gallery'
import { isRichTextEmpty } from '@/lib/lexical'
import { asMedia } from '@/lib/media'
import { paths } from '@/lib/paths'
import { getWilly } from '@/lib/queries'

export async function generateMetadata(): Promise<Metadata> {
  const willy = await getWilly()
  const foto = asMedia(willy.foto)
  return {
    title: willy.nombre,
    description: willy.entradilla || `En recuerdo de ${willy.nombre}, del BikePark Zaragoza.`,
    openGraph: foto?.sizes?.og?.url
      ? { images: [{ url: foto.sizes.og.url, width: 1200, height: 630 }] }
      : undefined,
  }
}

export default async function WillyPage() {
  const willy = await getWilly()
  const foto = asMedia(willy.foto)
  const fechas = [willy.nacimiento, willy.fallecimiento].filter(Boolean).join(' – ')
  const hitos = willy.hitos ?? []
  const frases = willy.frases ?? []
  const galeria = toGalleryPhotos(willy.galeria)
  const hayTexto = !isRichTextEmpty(willy.texto)

  return (
    <article>
      {/* ─── Presentación ─────────────────────────────────────────── */}
      <header className="pt-12 pb-12 sm:pt-16 sm:pb-20">
        <Container
          className={`grid items-start gap-10 ${foto ? 'md:grid-cols-[1.1fr_1fr] md:gap-16' : ''}`}
        >
          {/* En móvil el texto va primero; en escritorio, a la derecha alineado arriba. */}
          {foto && (
            <div className="relative order-2 aspect-[4/5] overflow-hidden bg-stone-200 md:order-1">
              <MediaImage media={foto} fill priority sizes="(min-width: 768px) 55vw, 100vw" />
            </div>
          )}
          <div className={foto ? 'order-1 md:order-2 md:pt-2' : 'max-w-3xl'}>
            <h1>
              <span className="eyebrow block">En memoria de</span>
              <span className="display mt-3 block text-5xl break-words sm:text-7xl">
                {willy.nombre}
              </span>
            </h1>
            {willy.nombreCompleto && (
              <p className="mt-3 text-lg tracking-wide text-stone-700">{willy.nombreCompleto}</p>
            )}
            {fechas && <p className="display mt-6 text-base text-stone-600 sm:text-lg">{fechas}</p>}
            {willy.entradilla && (
              <p className="prose-homenaje mt-8 text-xl text-stone-800 italic">
                <Texto>{willy.entradilla}</Texto>
              </p>
            )}
          </div>
        </Container>
      </header>

      {/* ─── Texto, con el sendero que se dibuja al leer ─────────── */}
      {hayTexto && (
        <section aria-label="Su historia" className="pb-16 sm:pb-24">
          <Container size="prose">
            <TrailScroll>
              <RichText data={willy.texto} variant="homenaje" className="py-2" />
            </TrailScroll>
          </Container>
        </section>
      )}

      {/* ─── Frases o recuerdos destacados ────────────────────────── */}
      {frases.length > 0 && (
        <section aria-labelledby="frases" className="bg-stone-100 py-16 sm:py-24">
          <Container size="prose">
            <h2 id="frases" className="sr-only">
              Recuerdos destacados
            </h2>
            <ul className="grid gap-14">
              {frases.map((f, i) => (
                <li key={f.id ?? i}>
                  <figure>
                    <blockquote className="font-serif text-2xl leading-snug text-balance sm:text-3xl">
                      <p>
                        <span aria-hidden="true" className="text-accent">
                          «
                        </span>
                        <Texto>{f.texto}</Texto>
                        <span aria-hidden="true" className="text-accent">
                          »
                        </span>
                      </p>
                    </blockquote>
                    {f.autor && (
                      <figcaption className="mt-4 text-sm font-semibold tracking-[0.12em] text-stone-600 uppercase">
                        {f.autor}
                      </figcaption>
                    )}
                  </figure>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {/* ─── Línea de tiempo ──────────────────────────────────────── */}
      {hitos.length > 0 && (
        <section aria-labelledby="hitos" className="py-16 sm:py-24">
          <Container size="prose">
            <h2 id="hitos" className="display text-2xl sm:text-3xl">
              El parque, paso a paso
            </h2>
            <ol className="mt-10 border-l-2 border-stone-300">
              {hitos.map((h, i) => (
                <li key={h.id ?? i} className="relative pb-12 pl-8 last:pb-0 sm:pl-10">
                  <span
                    aria-hidden="true"
                    className="bg-paper border-accent absolute top-1.5 -left-[9px] h-4 w-4 rotate-45 border-2"
                  />
                  <p className="display text-accent text-sm">{h.fecha}</p>
                  <h3 className="mt-1 text-xl font-semibold">
                    <Texto>{h.titulo}</Texto>
                  </h3>
                  {h.descripcion && (
                    <p className="mt-2 font-serif text-lg leading-relaxed text-stone-800">
                      <Texto>{h.descripcion}</Texto>
                    </p>
                  )}
                  {asMedia(h.foto) && (
                    <div className="relative mt-5 aspect-[3/2] overflow-hidden bg-stone-200">
                      <MediaImage media={h.foto} fill sizes="(min-width: 768px) 640px, 100vw" />
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </Container>
        </section>
      )}

      {/* ─── Galería ──────────────────────────────────────────────── */}
      {galeria.length > 0 && (
        <section aria-labelledby="galeria-willy" className="py-16 sm:py-24">
          <Container>
            <h2 id="galeria-willy" className="display text-2xl sm:text-3xl">
              Fotos
            </h2>
            <div className="mt-8">
              <Gallery photos={galeria} label={`Fotos de ${willy.nombre}`} />
            </div>
          </Container>
        </section>
      )}

      {/* ─── Libro de recuerdos ───────────────────────────────────── */}
      <section aria-labelledby="libro" className="pb-20">
        <Container size="prose" className="text-center">
          <TrailDivider tone="accent" className="mx-auto mb-12 max-w-md" />
          <h2 id="libro" className="display text-2xl sm:text-3xl">
            Libro de recuerdos
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-stone-700">
            Si tienes un recuerdo de {willy.nombre}, puedes dejarlo en el libro de recuerdos.
          </p>
          <Link
            href={paths.recuerdos}
            className="bg-ink text-paper hover:bg-accent-strong mt-8 inline-flex min-h-12 items-center gap-2 px-6 text-sm font-semibold tracking-[0.12em] uppercase transition-colors"
          >
            Ir al libro de recuerdos <Icon name="flecha" className="h-4 w-4" />
          </Link>
        </Container>
      </section>
    </article>
  )
}
