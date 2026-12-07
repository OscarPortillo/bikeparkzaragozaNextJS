import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Gallery } from '@/components/blocks/Gallery'
import { VideoEmbed } from '@/components/blocks/VideoEmbed'
import { Container } from '@/components/ui/Container'
import { Icon } from '@/components/ui/Icon'
import { PageHeader } from '@/components/ui/PageHeader'
import { Texto } from '@/components/ui/Texto'
import { formatDate, isoDate } from '@/lib/format'
import { toGalleryPhotos } from '@/lib/gallery'
import { asMedia } from '@/lib/media'
import { paths } from '@/lib/paths'
import { getAlbum, getAlbumes } from '@/lib/queries'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const albumes = await getAlbumes()
  return albumes.filter((a) => a.slug).map((a) => ({ slug: a.slug as string }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const album = await getAlbum((await params).slug)
  if (!album) return {}
  const portada = asMedia(album.portada) ?? asMedia(album.fotos?.[0]?.foto)
  return {
    title: album.titulo,
    description:
      album.descripcion ?? `Álbum «${album.titulo}» de la galería del BikePark Zaragoza.`,
    openGraph: portada?.sizes?.og?.url
      ? { images: [{ url: portada.sizes.og.url, width: 1200, height: 630 }] }
      : undefined,
  }
}

export default async function AlbumPage({ params }: Props) {
  const album = await getAlbum((await params).slug)
  if (!album) notFound()
  const fotos = toGalleryPhotos(album.fotos)
  const videos = album.videos ?? []

  return (
    <>
      <PageHeader eyebrow="Galería" title={album.titulo}>
        {album.fecha && (
          <time dateTime={isoDate(album.fecha)} className="block text-base text-stone-600">
            {formatDate(album.fecha)}
          </time>
        )}
        {album.descripcion && (
          <p className="mt-3">
            <Texto>{album.descripcion}</Texto>
          </p>
        )}
      </PageHeader>
      <Container className="grid gap-14 pt-6 pb-20">
        {fotos.length > 0 && (
          <section aria-label="Fotos">
            <Gallery photos={fotos} label={`Fotos: ${album.titulo}`} />
          </section>
        )}
        {videos.length > 0 && (
          <section aria-labelledby="videos">
            <h2 id="videos" className="display text-xl sm:text-2xl">
              Vídeos
            </h2>
            <ul className="mt-6 grid gap-8 md:grid-cols-2">
              {videos.map((v, i) => (
                <li key={v.id ?? i}>
                  <VideoEmbed url={v.url} title={v.titulo} />
                </li>
              ))}
            </ul>
          </section>
        )}
        <Link
          href={paths.galeria}
          className="link inline-flex items-center gap-2 justify-self-start"
        >
          <Icon name="flecha" className="h-4 w-4 rotate-180" /> Volver a la galería
        </Link>
      </Container>
    </>
  )
}
