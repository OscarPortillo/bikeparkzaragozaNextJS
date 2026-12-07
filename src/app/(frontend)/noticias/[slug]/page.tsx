import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Container } from '@/components/ui/Container'
import { Icon } from '@/components/ui/Icon'
import { MediaImage } from '@/components/ui/MediaImage'
import { RichText } from '@/components/ui/RichText'
import { TrailDivider } from '@/components/ui/TrailDivider'
import { formatDate, isoDate } from '@/lib/format'
import { asMedia } from '@/lib/media'
import { paths } from '@/lib/paths'
import { getNoticia, getNoticias } from '@/lib/queries'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const noticias = await getNoticias()
  return noticias.filter((n) => n.slug).map((n) => ({ slug: n.slug as string }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const noticia = await getNoticia((await params).slug)
  if (!noticia) return {}
  const img = asMedia(noticia.imagen)
  return {
    title: noticia.titulo,
    description: noticia.resumen ?? undefined,
    alternates: { canonical: paths.noticia(noticia.slug ?? '') },
    openGraph: {
      type: 'article',
      publishedTime: noticia.fecha,
      images: img?.sizes?.og?.url
        ? [{ url: img.sizes.og.url, width: 1200, height: 630 }]
        : undefined,
    },
  }
}

export default async function NoticiaPage({ params }: Props) {
  const noticia = await getNoticia((await params).slug)
  if (!noticia) notFound()

  return (
    <article className="pt-12 pb-20 sm:pt-16">
      <Container size="prose">
        <Link href={paths.noticias} className="link inline-flex items-center gap-2 text-sm">
          <Icon name="flecha" className="h-4 w-4 rotate-180" /> Noticias
        </Link>
        <h1 className="mt-6 text-3xl leading-tight font-semibold text-balance sm:text-4xl">
          {noticia.titulo}
        </h1>
        <time dateTime={isoDate(noticia.fecha)} className="mt-3 block text-stone-600">
          {formatDate(noticia.fecha)}
        </time>
        <TrailDivider className="mt-8" />
        {asMedia(noticia.imagen) && (
          <div className="mt-8 overflow-hidden bg-stone-200">
            <MediaImage
              media={noticia.imagen}
              priority
              sizes="(min-width: 768px) 768px, 100vw"
              className="h-auto w-full"
            />
          </div>
        )}
        {noticia.resumen && <p className="mt-8 text-xl text-stone-800">{noticia.resumen}</p>}
        <RichText data={noticia.contenido} className="mt-8" />
      </Container>
    </article>
  )
}
