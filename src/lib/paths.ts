/** Rutas públicas de la web (una sola fuente para enlaces, revalidación y sitemap). */
export const paths = {
  home: '/',
  willy: '/willy',
  parque: '/el-parque',
  normas: '/normas',
  horario: '/horario',
  comoAyudar: '/como-ayudar',
  ubicacion: '/ubicacion',
  galeria: '/galeria',
  album: (slug: string) => `/galeria/${slug}`,
  recuerdos: '/libro-de-recuerdos',
  noticias: '/noticias',
  noticia: (slug: string) => `/noticias/${slug}`,
  contacto: '/contacto',
  avisoLegal: '/aviso-legal',
  privacidad: '/privacidad',
  cookies: '/cookies',
} as const
