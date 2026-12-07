import type { Metadata } from 'next'
import Link from 'next/link'

import { Externo, LegalPage } from '@/components/legal/LegalPage'
import { LEGAL_ACTUALIZADO } from '@/lib/legal'
import { paths } from '@/lib/paths'

export const metadata: Metadata = {
  title: 'Política de cookies',
  description: 'Esta web no usa cookies de análisis, publicidad ni seguimiento.',
}

/** Cookies del panel de Payload (comprobadas en su código: cookiePrefix «payload»). */
const COOKIES_PANEL = [
  {
    nombre: 'payload-token',
    uso: 'Mantener la sesión iniciada en el panel. Se crea al entrar con usuario y contraseña.',
    duracion: '30 días o hasta cerrar sesión',
  },
  {
    nombre: 'payload-theme',
    uso: 'Recordar el tema claro u oscuro del panel, si quien lo usa lo elige.',
    duracion: '1 año',
  },
  {
    nombre: 'payload-lng',
    uso: 'Recordar el idioma del panel, si quien lo usa lo cambia.',
    duracion: '1 año',
  },
]

export default function CookiesPage() {
  return (
    <LegalPage
      title="Cookies"
      actualizado={LEGAL_ACTUALIZADO}
      intro={
        <p>
          Esta web no usa cookies de análisis, publicidad ni seguimiento. Por eso no te pedimos que
          aceptes nada al entrar.
        </p>
      }
    >
      <h2>Qué son las cookies</h2>
      <p>
        Son pequeños archivos que una web guarda en tu navegador para recordar algo, por ejemplo que
        has iniciado sesión. La ley (art. 22.2 de la LSSI-CE) exige pedir permiso para usarlas,
        salvo las que son imprescindibles para que la web funcione.
      </p>

      <h2>Cookies de esta web</h2>
      <p>
        Al visitar la web como público <strong>no se guarda ninguna cookie</strong>. Solo se usan
        cookies en el panel de administración, para las personas que gestionan el contenido. Son
        técnicas y no necesitan consentimiento:
      </p>
      <ul
        aria-label="Cookies del panel de administración"
        className="not-prose my-6 grid gap-px border border-stone-300 bg-stone-300"
      >
        {COOKIES_PANEL.map((c) => (
          <li key={c.nombre} className="bg-paper p-4 sm:p-5">
            <p className="font-mono text-sm font-semibold">{c.nombre}</p>
            <p className="mt-1 text-stone-700">{c.uso}</p>
            <p className="mt-2 text-sm text-stone-600">Duración: {c.duracion} · Técnica, propia</p>
          </li>
        ))}
      </ul>

      <h2>Contenido de otras webs</h2>
      <p>Algunas páginas muestran contenido de servicios externos:</p>
      <ul>
        <li>
          <strong>Mapa (página de ubicación):</strong> las imágenes del mapa vienen de
          OpenStreetMap, que recibe tu dirección IP pero no guarda cookies.
        </li>
        <li>
          <strong>Vídeos (galería):</strong> se usan en el modo de privacidad mejorada de YouTube
          (youtube-nocookie.com) y no se carga nada hasta que pulsas reproducir. Al reproducir,
          YouTube puede guardar información en tu navegador; eso lo decide Google según{' '}
          <Externo href="https://policies.google.com/technologies/cookies">
            su política de cookies
          </Externo>
          . Si no quieres, puedes usar el enlace «Ver en YouTube» o no reproducir el vídeo.
        </li>
      </ul>

      <h2>Cómo borrar o bloquear cookies</h2>
      <p>
        Puedes borrar las cookies guardadas o impedir que se guarden desde los ajustes de tu
        navegador: <Externo href="https://support.google.com/chrome/answer/95647">Chrome</Externo>,{' '}
        <Externo href="https://support.mozilla.org/es/kb/Borrar%20cookies">Firefox</Externo>,{' '}
        <Externo href="https://support.apple.com/es-es/guide/safari/sfri11471/mac">Safari</Externo>{' '}
        o{' '}
        <Externo href="https://support.microsoft.com/es-es/microsoft-edge/eliminar-las-cookies-en-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09">
          Edge
        </Externo>
        . Bloquearlas no afecta a la web pública.
      </p>

      <h2>Cambios</h2>
      <p>
        Si en el futuro la web empezara a usar cookies que necesiten tu permiso, te lo pediríamos
        antes de guardarlas y actualizaríamos esta página. Para lo demás sobre tus datos, consulta
        la <Link href={paths.privacidad}>política de privacidad</Link>.
      </p>
    </LegalPage>
  )
}
