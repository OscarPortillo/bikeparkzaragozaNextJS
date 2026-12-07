import type { Metadata, Viewport } from 'next'
import { Archivo, Source_Serif_4 } from 'next/font/google'
import type { ReactNode } from 'react'

import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { SITE_URL } from '@/lib/env'

import './globals.css'

// Títulos y UI: Archivo con eje de anchura (en los títulos se expande como las letras del logo).
const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  display: 'swap',
  variable: '--font-archivo',
})
// Textos largos del homenaje.
const sourceSerif = Source_Serif_4({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-source-serif',
})

/**
 * La CDN de Hostinger respeta `s-maxage` pero no se entera de `revalidatePath()`.
 * Con 60 s, lo que se guarda en el panel aparece en la web en uno o dos minutos
 * (Next regenera en segundo plano como mucho una vez por minuto y por página).
 * Las páginas con un `revalidate` mayor heredan este, que es el menor.
 */
export const revalidate = 60

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'BikePark Zaragoza', template: '%s · BikePark Zaragoza' },
  applicationName: 'BikePark Zaragoza',
  formatDetection: { telephone: false, email: false, address: false },
}

export const viewport: Viewport = { themeColor: '#f7f4ef' }

export default function FrontendLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${archivo.variable} ${sourceSerif.variable}`}>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <a
          href="#contenido"
          className="bg-ink text-paper sr-only z-50 px-4 py-3 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Saltar al contenido
        </a>
        <Header />
        <main id="contenido" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}
