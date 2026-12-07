import { notFound } from 'next/navigation'

/** Cualquier ruta desconocida usa el 404 con el layout de la web. */
export default function CatchAll() {
  notFound()
}
