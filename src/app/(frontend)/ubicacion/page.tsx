import type { Metadata } from 'next'

import { MapaUbicacion } from '@/components/blocks/MapaUbicacion'
import { Container } from '@/components/ui/Container'
import { Icon } from '@/components/ui/Icon'
import { PageHeader } from '@/components/ui/PageHeader'
import { RichText } from '@/components/ui/RichText'
import { Texto } from '@/components/ui/Texto'
import { isRichTextEmpty } from '@/lib/lexical'
import { comoLlegarUrl } from '@/lib/mapas'
import { getAjustes } from '@/lib/queries'

export const metadata: Metadata = {
  title: 'Ubicación',
  description: 'Dónde está el BikePark Zaragoza, cómo llegar y dónde aparcar.',
}

export default async function UbicacionPage() {
  const a = await getAjustes()
  const hasCoords = typeof a.latitud === 'number' && typeof a.longitud === 'number'
  const localidad = [a.codigoPostal, a.localidad].filter(Boolean).join(' ')
  const hasDireccion = Boolean(a.direccion || localidad)
  // Con coordenadas, ruta directa desde la ubicación del usuario; si no, el enlace del panel.
  const rutaUrl = hasCoords
    ? comoLlegarUrl(a.latitud as number, a.longitud as number)
    : a.googleMapsUrl

  return (
    <>
      <PageHeader eyebrow="Cómo llegar" title="Ubicación" />
      <Container className="grid gap-12 pt-6 pb-20 lg:grid-cols-[1fr_22rem]">
        <div className="grid content-start gap-10">
          {hasCoords && (
            <MapaUbicacion lat={a.latitud as number} lng={a.longitud as number} label={a.nombre} />
          )}
          {!isRichTextEmpty(a.indicaciones) && (
            <section aria-labelledby="indicaciones">
              <h2 id="indicaciones" className="display text-xl sm:text-2xl">
                Indicaciones
              </h2>
              <RichText data={a.indicaciones} className="mt-4" />
            </section>
          )}
          {!isRichTextEmpty(a.aparcamiento) && (
            <section aria-labelledby="aparcamiento">
              <h2 id="aparcamiento" className="display text-xl sm:text-2xl">
                Dónde aparcar
              </h2>
              <RichText data={a.aparcamiento} className="mt-4" />
            </section>
          )}
        </div>

        <aside className="grid content-start gap-8">
          {hasDireccion && (
            <section aria-labelledby="direccion">
              <h2 id="direccion" className="eyebrow">
                Dirección
              </h2>
              <address className="mt-3 text-lg not-italic">
                <strong className="block">{a.nombre}</strong>
                {a.direccion && <Texto>{a.direccion}</Texto>}
                {localidad && <span className="block">{localidad}</span>}
              </address>
            </section>
          )}
          {rutaUrl && (
            <a
              href={rutaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-ink text-paper hover:bg-accent-strong inline-flex min-h-12 items-center justify-center gap-2 px-6 text-sm font-semibold tracking-[0.12em] uppercase transition-colors"
            >
              Cómo llegar <Icon name="externo" className="h-4 w-4" />
              <span className="sr-only">(abre Google Maps en una pestaña nueva)</span>
            </a>
          )}
        </aside>
      </Container>
    </>
  )
}
