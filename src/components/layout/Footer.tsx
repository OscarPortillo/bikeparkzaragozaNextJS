import Image from 'next/image'
import Link from 'next/link'

import { footerNav, legalNav } from '@/lib/nav'
import { getAjustes } from '@/lib/queries'

import { Redes } from '../blocks/Redes'
import { Container } from '../ui/Container'
import { TrailDivider } from '../ui/TrailDivider'

export async function Footer() {
  const ajustes = await getAjustes()
  return (
    <footer className="on-dark bg-stone-900 text-stone-100">
      <TrailDivider tone="muted" className="-translate-y-px text-stone-700" />
      <Container size="wide" className="grid gap-10 py-12 sm:grid-cols-[auto_1fr] sm:gap-16">
        <Image
          src="/brand/logo-bikepark-blanco.svg"
          alt="BikePark Zaragoza"
          width={120}
          height={108}
          className="h-24 w-auto"
          unoptimized
        />
        <div className="grid gap-10 md:grid-cols-[2fr_1fr]">
          <nav aria-label="Secciones">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
              {footerNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="hover:text-accent-soft inline-block py-1 text-sm hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Legal">
            <ul className="flex flex-col gap-2">
              {legalNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block py-1 text-sm text-stone-400 hover:text-stone-100 hover:underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </Container>
      <Container
        size="wide"
        className="flex flex-wrap items-center justify-between gap-4 border-t border-stone-800 py-6 text-xs text-stone-400"
      >
        <p>
          © {new Date().getFullYear()} {ajustes.nombre}
        </p>
        <Redes
          redes={ajustes.redes?.filter((r) => !r.perfil)}
          variante="iconos"
          linkClassName="text-sm text-stone-100 hover:text-accent-soft hover:underline"
        />
      </Container>
    </footer>
  )
}
