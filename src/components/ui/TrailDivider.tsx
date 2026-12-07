/**
 * Motivo gráfico recurrente: la línea del sendero del logo (llega en curva,
 * hace una curva cerrada en zigzag y se aleja). Separador de secciones.
 * Decorativo: oculto a lectores de pantalla.
 */
export const TRAIL_PATH =
  'M2 46 C 160 46 300 30 420 22 C 470 19 500 18 512 24 C 524 31 506 36 476 38 C 452 40 450 47 470 48 C 560 50 700 44 860 38 C 980 34 1100 34 1198 36'

type Props = { className?: string; tone?: 'ink' | 'accent' | 'muted' }

const tones = { ink: 'text-ink', accent: 'text-accent', muted: 'text-stone-300' }

export function TrailDivider({ className = '', tone = 'muted' }: Props) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1200 60"
      preserveAspectRatio="none"
      className={`block h-6 w-full sm:h-8 ${tones[tone]} ${className}`}
    >
      <path
        d={TRAIL_PATH}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
