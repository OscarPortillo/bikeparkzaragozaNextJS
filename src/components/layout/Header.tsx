import Image from 'next/image'
import Link from 'next/link'

import { mainNav, recuerdosNav } from '@/lib/nav'
import { paths } from '@/lib/paths'

import { Container } from '../ui/Container'
import { MobileMenu } from './MobileMenu'
import { NavLink } from './NavLink'

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-stone-200">
      {/*
        El fondo translúcido va en una capa aparte: un backdrop-filter en el <header> haría
        que el panel `fixed` del menú móvil se posicionara dentro de la cabecera, no en la pantalla.
      */}
      <div
        aria-hidden="true"
        className="bg-paper/95 supports-[backdrop-filter]:bg-paper/85 absolute inset-0 -z-10 backdrop-blur"
      />
      <Container size="wide" className="flex h-16 items-center justify-between gap-6 sm:h-20">
        <Link
          href={paths.home}
          className="flex shrink-0 items-center gap-3"
          aria-label="BikePark Zaragoza, inicio"
        >
          <Image
            src="/brand/logo-bikepark.svg"
            alt=""
            width={280}
            height={252}
            priority
            className="h-11 w-auto sm:h-[3.25rem]"
            unoptimized
          />
          <span className="display text-sm leading-tight">
            BikePark
            <span className="block text-[0.65rem] tracking-[0.3em] text-stone-600">Zaragoza</span>
          </span>
        </Link>

        <nav aria-label="Principal" className="hidden xl:block">
          <ul className="flex items-center gap-6">
            {mainNav.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href}>{item.label}</NavLink>
              </li>
            ))}
            <li>
              <Link
                href={recuerdosNav.href}
                className="hover:bg-ink hover:text-paper border-ink inline-flex h-10 items-center border px-4 text-xs font-semibold tracking-[0.14em] uppercase transition-colors"
              >
                {recuerdosNav.label}
              </Link>
            </li>
          </ul>
        </nav>

        <MobileMenu
          items={[...mainNav, recuerdosNav, { href: paths.contacto, label: 'Contacto' }]}
        />
      </Container>
    </header>
  )
}
