/** Iconos de trazo, del mismo grosor que el logo. Decorativos (aria-hidden). */
const paths = {
  casco: 'M4 15a8 8 0 0 1 16 0v2H4zM12 7v4M8 9l2 3M16 9l-2 3M3 17h18',
  reloj: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  pin: 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  pala: 'M14 3l7 7M17.5 6.5L9 15M9 15l-4 4a2.1 2.1 0 0 1-3-3l4-4 3 3z',
  corazon: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  material: 'M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7M12 11v10',
  difundir: 'M4 12v7h16v-7M12 3v12M7 8l5-5 5 5',
  escudo: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z',
  mano: 'M7 11V6a1.5 1.5 0 0 1 3 0v4M10 10V4.5a1.5 1.5 0 0 1 3 0V10M13 10V5.5a1.5 1.5 0 0 1 3 0V12M16 9a1.5 1.5 0 0 1 3 0v4a8 8 0 0 1-8 8h-.5A6.5 6.5 0 0 1 5 17l-2-4a1.5 1.5 0 0 1 2.6-1.5L7 13',
  sendero: 'M3 18c4 0 6-2 9-2s3 2 6 2M5 12c3 0 4-3 7-3s4 3 7 3M8 6l2-3 2 3 2-2 2 2',
  hoja: 'M5 19c0-8 5-14 15-15-1 10-7 15-15 15zM5 19l7-7',
  flecha: 'M5 12h14M13 6l6 6-6 6',
  externo: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  lluvia: 'M7 15a4 4 0 0 1 0-8 5 5 0 0 1 9.6-1.5A4 4 0 1 1 17 15M8 18l-1 2M12 18l-1 2M16 18l-1 2',
  obras: 'M3 20h18M5 20l4-14h6l4 14M7 13h10M8 9h8',
  check: 'M5 12l5 5 9-10',
  cerrado: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM6 6l12 12',
  // Redes y contacto
  email: 'M3 6h18v12H3zM3 7l9 6 9-6',
  instagram:
    'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zM16 11.4A4 4 0 1 1 12.6 8 4 4 0 0 1 16 11.4zM17.5 6.5h.01',
  tiktok: 'M9 12a4 4 0 1 0 4 4V3c0 3 2.5 5 5 5',
  youtube:
    'M2.5 17a24 24 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49 49 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24 24 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49 49 0 0 1-16.2 0A2 2 0 0 1 2.5 17zM10 15l5-3-5-3z',
  facebook: 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z',
  whatsapp:
    'M3 21l1.65-4.95A9 9 0 1 1 7.5 19.4zM9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1a3 3 0 0 1-2-2l1-1-1-2z',
} as const

export type IconName = keyof typeof paths

export function Icon({ name, className = 'h-6 w-6' }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={paths[name]} />
    </svg>
  )
}
