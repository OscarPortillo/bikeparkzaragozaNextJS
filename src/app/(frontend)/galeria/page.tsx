import type { Metadata } from 'next'
import Link from 'next/link'

import { Container } from '@/components/ui/Container'
import { MediaImage } from '@/components/ui/MediaImage'
import { PageHeader } from '@/components/ui/PageHeader'
import { formatDate, isoDate } from '@/lib/format'
import { asMedia } from '@/lib/media'
import { paths } from '@/lib/paths'
import { getAlbumes } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Galería',
  description: 'Fotos y vídeos del BikePark Zaragoza.',
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

export default async function GaleriaPage() {
  const albumes = await getAlbumes()

  return (
    <>
      <PageHeader eyebrow="Fotos y vídeos" title="Galería" />
      <Container className="pt-6 pb-20">
        {albumes.length === 0 ? (
          <p className="text-lg text-stone-700">Todavía no hay álbumes publicados.</p>
        ) : (
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {albumes.map((a) => {
              const portada = asMedia(a.portada) ?? asMedia(a.fotos?.[0]?.foto)
              const fotos = a.fotos?.length ?? 0
              const videos = a.videos?.length ?? 0
              const cuenta = [
                fotos && plural(fotos, 'foto', 'fotos'),
                videos && plural(videos, 'vídeo', 'vídeos'),
              ]
                .filter(Boolean)
                .join(' · ')
              return (
                <li key={a.id}>
                  <article className="group relative">
                    <div className="relative aspect-[4/3] overflow-hidden bg-stone-200">
                      {portada && (
                        <MediaImage
                          media={portada}
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      )}
                    </div>
                    <h2 className="mt-4 text-xl font-semibold">
                      <Link
                        href={paths.album(a.slug ?? '')}
                        className="group-hover:text-accent group-hover:underline after:absolute after:inset-0"
                      >
                        {a.titulo}
                      </Link>
                    </h2>
                    <p className="mt-1 text-sm text-stone-600">
                      {a.fecha && <time dateTime={isoDate(a.fecha)}>{formatDate(a.fecha)}</time>}
                      {a.fecha && cuenta && ' · '}
                      {cuenta}
                    </p>
                  </article>
                </li>
              )
            })}
          </ul>
        )}
      </Container>
    </>
  )
}
