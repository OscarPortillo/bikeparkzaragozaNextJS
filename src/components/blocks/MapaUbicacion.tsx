'use client'

import dynamic from 'next/dynamic'

import type { LeafletMapProps } from './LeafletMap'

const LeafletMap = dynamic(() => import('./LeafletMap'), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-stone-200" />,
})

/** Contenedor del mapa: Leaflet se carga solo en el navegador. */
export function MapaUbicacion(props: LeafletMapProps) {
  return (
    <div
      role="region"
      aria-label={`Mapa: ${props.label}`}
      className="relative isolate z-0 h-[22rem] w-full overflow-hidden border border-stone-300 bg-stone-200 sm:h-[28rem]"
    >
      <LeafletMap {...props} />
    </div>
  )
}
