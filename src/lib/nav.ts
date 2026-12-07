import { paths } from './paths'

export type NavItem = { href: string; label: string }

/** Menú principal (cabecera). */
export const mainNav: NavItem[] = [
  { href: paths.willy, label: 'Willy' },
  { href: paths.parque, label: 'El parque' },
  { href: paths.normas, label: 'Normas' },
  { href: paths.horario, label: 'Horario' },
  { href: paths.ubicacion, label: 'Ubicación' },
  { href: paths.galeria, label: 'Galería' },
  { href: paths.comoAyudar, label: 'Cómo ayudar' },
  { href: paths.noticias, label: 'Noticias' },
]

/** Enlace destacado de la cabecera. */
export const recuerdosNav: NavItem = { href: paths.recuerdos, label: 'Libro de recuerdos' }

/** Pie: todo lo anterior más el libro de recuerdos y contacto. */
export const footerNav: NavItem[] = [
  ...mainNav,
  recuerdosNav,
  { href: paths.contacto, label: 'Contacto' },
]

export const legalNav: NavItem[] = [
  { href: paths.avisoLegal, label: 'Aviso legal' },
  { href: paths.privacidad, label: 'Privacidad' },
  { href: paths.cookies, label: 'Cookies' },
]
