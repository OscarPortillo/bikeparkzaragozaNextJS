import type { Metadata } from 'next'
import Link from 'next/link'

import { Container } from '@/components/ui/Container'
import { MediaImage } from '@/components/ui/MediaImage'
import { PageHeader } from '@/components/ui/PageHeader'
import { formatDate, isoDate } from '@/lib/format'
import { asMedia } from '@/lib/media'
import { paths } from '@/lib/paths'
import { getNoticias } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Noticias',
  description: 'Noticias y novedades del BikePark Zaragoza.',
  alternates: { canonical: paths.noticias },
}

export default async function NoticiasPage() {
  const noticias = await getNoticias()

  return (
    <>
      <PageHeader eyebrow="Novedades" title="Noticias" />
      <Container size="prose" className="pt-6 pb-20">
        {noticias.length === 0 ? (
          <p className="text-lg text-stone-700">Todavía no hay noticias publicadas.</p>
        ) : (
          <ul className="grid gap-px border-y border-stone-300 bg-stone-300">
            {noticias.map((n) => (
              <li key={n.id} className="bg-paper">
                <article className="group relative grid gap-4 py-6 sm:grid-cols-[1fr_10rem] sm:gap-6">
                  <div className="min-w-0">
                    <time dateTime={isoDate(n.fecha)} className="text-sm text-stone-600">
                      {formatDate(n.fecha)}
                    </time>
                    <h2 className="mt-1 text-xl font-semibold break-words">
                      <Link
                        href={paths.noticia(n.slug ?? '')}
                        className="group-hover:text-accent group-hover:underline after:absolute after:inset-0"
                      >
                        {n.titulo}
                      </Link>
                    </h2>
                    {n.resumen && <p className="mt-2 text-stone-700">{n.resumen}</p>}
                  </div>
                  {asMedia(n.imagen) && (
                    <div className="relative aspect-[3/2] overflow-hidden bg-stone-200">
                      <MediaImage media={n.imagen} fill sizes="(min-width: 640px) 160px, 100vw" />
                    </div>
                  )}
                </article>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  )
}
