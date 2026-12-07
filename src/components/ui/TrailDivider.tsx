/**
 * Motivo gráfico recurrente: el perfil de una línea de saltos vista de lado
 * (rodillo, meseta, doble con un rider en una dirt jump en pleno salto y otro rodillo).
 * Separador de secciones. Decorativo: oculto a lectores de pantalla.
 */
export const TRAIL_PATH = [
  'M2 50 H120',
  // Rodillo
  'C 150 50 158 40 170 40 C 182 40 190 50 220 50',
  'H300',
  // Meseta: despegue, mesa plana y recepción
  'C 340 50 360 36 372 22 H470 C 500 24 535 46 565 50',
  'H660',
  // Doble: despegue con labio, hueco y recepción
  'C 692 50 714 40 722 20 C 727 32 734 46 744 50',
  'H800',
  'C 807 46 812 30 818 24 C 850 24 885 44 925 50',
  'H1010',
  // Rodillo
  'C 1035 50 1043 42 1055 42 C 1067 42 1075 50 1100 50',
  'H1198',
].join(' ')

/** Trayectoria del salto sobre el doble (discontinua). */
const VUELO_PATH = 'M724 17 Q 782 -2 842 25'

/**
 * Posición del rider en la cima del vuelo, en % del dibujo (viewBox 1200×60).
 * La cima de la curva Q (724,17)→(842,25) con control (782,-2) cae en x≈782, y≈9.5.
 */
const RIDER = { left: `${(782 / 1200) * 100}%`, top: `${(9.5 / 60) * 100}%` }

type Props = { className?: string; tone?: 'ink' | 'accent' | 'muted' }

const tones = { ink: 'text-ink', accent: 'text-accent', muted: 'text-stone-300' }

const trazo = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

/** Rider en una dirt jump, en el aire y con el morro un poco arriba. Proporciones fijas. */
function Rider({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 48 40" className={className} {...trazo} strokeWidth="2.2">
      <g transform="rotate(-14 24 30)">
        {/* Ruedas */}
        <circle cx="11" cy="31" r="7" />
        <circle cx="37" cy="31" r="7" />
        {/* Cuadro, horquilla y manillar */}
        <path d="M11 31 L22 31 L19 22 Z M19 22 L32 20 L33 24 L22 31 M33 24 L37 31 M32 20 L32 15 M30 15 h4" />
        {/* Rider: de pie en los pedales, cadera atrás y brazos estirados */}
        <path d="M22 31 L27 24 L17 20 L27 15 L32 15" />
        <circle cx="31" cy="10.5" r="3.2" />
      </g>
    </svg>
  )
}

export function TrailDivider({ className = '', tone = 'muted' }: Props) {
  return (
    <div aria-hidden="true" className={`relative ${tones[tone]} ${className}`}>
      <svg
        focusable="false"
        viewBox="0 0 1200 60"
        preserveAspectRatio="none"
        className="block h-8 w-full sm:h-11"
      >
        <path d={TRAIL_PATH} {...trazo} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        <path
          d={VUELO_PATH}
          {...trazo}
          strokeWidth="1.5"
          strokeDasharray="2 6"
          opacity="0.9"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span className="absolute -translate-x-1/2 -translate-y-full" style={RIDER}>
        <Rider className="block h-8 w-auto sm:h-10" />
      </span>
    </div>
  )
}
