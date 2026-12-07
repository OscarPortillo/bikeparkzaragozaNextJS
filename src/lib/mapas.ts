/**
 * Enlace de Google Maps que abre la ruta hasta el punto desde donde esté el usuario
 * (Maps detecta su ubicación). En el móvil abre la app de Google Maps.
 */
export const comoLlegarUrl = (lat: number, lng: number) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
