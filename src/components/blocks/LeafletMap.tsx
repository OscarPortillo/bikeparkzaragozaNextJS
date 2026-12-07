'use client'

import 'leaflet/dist/leaflet.css'

import L from 'leaflet'
import { useEffect, useRef } from 'react'

export type LeafletMapProps = { lat: number; lng: number; label: string; zoom?: number }

/** Marcador en SVG con el acento de la web (sin imágenes de Leaflet). */
const pin = L.divIcon({
  className: 'bp-pin',
  html: `<svg viewBox="0 0 32 42" width="32" height="42" aria-hidden="true"><path d="M16 41s14-13.2 14-24A14 14 0 0 0 2 17c0 10.8 14 24 14 24z" fill="#a8481f" stroke="#1c1a17" stroke-width="2"/><circle cx="16" cy="17" r="5" fill="#f7f4ef"/></svg>`,
  iconSize: [32, 42],
  iconAnchor: [16, 41],
  popupAnchor: [0, -38],
})

/** Mapa OpenStreetMap. Solo en cliente (lo carga MapaUbicacion con ssr: false). */
export default function LeafletMap({ lat, lng, label, zoom = 15 }: LeafletMapProps) {
  const el = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!el.current) return
    const map = L.map(el.current, {
      center: [lat, lng],
      zoom,
      // La rueda del ratón desplaza la página, no hace zoom (se usan los botones + / −).
      scrollWheelZoom: false,
    })
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map)
    L.marker([lat, lng], { icon: pin, title: label, alt: label }).addTo(map).bindPopup(label)
    return () => {
      map.remove()
    }
  }, [lat, lng, label, zoom])

  return <div ref={el} className="h-full w-full" />
}
