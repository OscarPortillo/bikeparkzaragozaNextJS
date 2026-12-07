/**
 * Contenido real facilitado por Oscar. Sustituye los campos vacíos o con
 * marcador [PENDIENTE: …]; nunca pisa lo que ya se haya escrito en el panel.
 */
import type { GlobalSlug, Payload } from 'payload'

import type { Zona } from '@/payload-types'
import { enlace, isRichTextEmpty, lexicalBlocks, lexicalParagraphs } from '@/lib/lexical'
import { comoLlegarUrl } from '@/lib/mapas'
import { isPendiente, PENDIENTE_RE } from '@/lib/pendiente'

const ctx = { disableRevalidate: true }

/** Vacío o todavía con marcador (también dentro de un rich text). */
const sinRellenar = (value: unknown): boolean => {
  if (value === null || value === undefined || value === '') return true
  if (isPendiente(value)) return true
  // Listas (p. ej. normas): sin elementos o solo con el elemento de ejemplo.
  if (Array.isArray(value)) return value.length === 0 || PENDIENTE_RE.test(JSON.stringify(value))
  if (typeof value === 'object' && 'root' in value) {
    return isRichTextEmpty(value) || PENDIENTE_RE.test(JSON.stringify(value))
  }
  return false
}

async function rellenarGlobal(payload: Payload, slug: GlobalSlug, datos: Record<string, unknown>) {
  const found: unknown = await payload.findGlobal({ slug, overrideAccess: true, depth: 0 })
  const actual = found as Record<string, unknown>
  const data = Object.fromEntries(
    Object.entries(datos).filter(([k, v]) => sinRellenar(actual[k]) && actual[k] !== v),
  )
  const keys = Object.keys(data)
  if (!keys.length) return console.log(`• ${slug}: contenido ya escrito.`)
  await payload.updateGlobal({ slug, data, overrideAccess: true, depth: 0, context: ctx })
  console.log(`✔ ${slug}: ${keys.join(', ')}`)
}

type ZonaData = Pick<Zona, 'nombre' | 'tipo' | 'dificultad' | 'bicis' | 'descripcion'>

const LINEAS: ZonaData[] = [
  {
    nombre: 'Línea fácil',
    tipo: 'linea',
    dificultad: 'media',
    bicis: ['bmx', 'bmx-race', 'dirt', 'slopestyle', 'trail', 'enduro', 'dh'],
    descripcion:
      'Se puede rodar entera: no hace falta saber saltar, pero sí tener cierta habilidad con la bici para romper las puntas de las mesetas y de los dobles.\n' +
      'Vale cualquier bici: BMX, BMX race, dirt jump, enduro…',
  },
  {
    nombre: 'Línea difícil',
    tipo: 'linea',
    dificultad: 'avanzada',
    bicis: ['bmx', 'bmx-race', 'dirt', 'slopestyle'],
    descripcion:
      'Solo para quien controla los saltos a un nivel avanzado.\n' +
      'Se recomienda BMX, BMX race, dirt jump o slopestyle. Si te atreves con la enduro, es bajo tu propio riesgo.',
  },
]

async function rellenarZonas(payload: Payload) {
  const { docs } = await payload.find({
    collection: 'zonas',
    overrideAccess: true,
    depth: 0,
    limit: 100,
    pagination: false,
  })

  // Quita la línea de ejemplo con marcadores que deja el seed de placeholders.
  for (const z of docs.filter((d) => isPendiente(d.nombre))) {
    await payload.delete({ collection: 'zonas', id: z.id, overrideAccess: true, context: ctx })
    console.log('✔ zonas: eliminada la línea de ejemplo')
  }

  for (const linea of LINEAS) {
    if (docs.some((d) => d.nombre === linea.nombre)) {
      console.log(`• zonas: «${linea.nombre}» ya existe.`)
      continue
    }
    await payload.create({ collection: 'zonas', data: linea, overrideAccess: true, context: ctx })
    console.log(`✔ zonas: «${linea.nombre}»`)
  }
}

export async function seedContenido(payload: Payload) {
  await rellenarGlobal(payload, 'parque', {
    aviso:
      'Instalaciones abiertas a todo el mundo: cada persona es responsable de sí misma.\n\n' +
      'No hay nadie vigilando. Si te caes, nadie va a estar pendiente de ti, así que rueda siempre dentro de tus posibilidades.',
    descripcion: lexicalParagraphs(
      'El parque tiene dos líneas de saltos: una fácil, que se puede rodar sin necesidad de saltar, y otra difícil, para quien ya domina los saltos.',
    ),
    mantenimiento: lexicalBlocks(
      'Hoy el parque lo mantienen:',
      ['Sebas', 'Pedro Palacio', 'Oscar Portillo'],
      'En el drop también han trabajado:',
      ['Mario «el Loco»', 'Manolo', 'Pablo (Tracer)'],
    ),
  })

  await rellenarZonas(payload)

  await rellenarGlobal(payload, 'normas', {
    intro: 'Pocas y sencillas: son para que todos rodemos seguros y el parque siga en buen estado.',
    avisoResponsabilidad: lexicalParagraphs(
      'El casco es obligatorio.',
      'El parque está abierto a todo el mundo y no hay nadie vigilando: cada persona es responsable de su propia seguridad y de rodar dentro de sus posibilidades.',
    ),
    normas: [
      {
        texto: 'Casco obligatorio',
        detalle:
          'Siempre, en cualquier línea y con cualquier bici. Sin casco no se rueda. Recomendamos casco integral.',
        categoria: 'seguridad',
      },
      {
        texto: 'Trae protecciones',
        detalle: 'Guantes, rodilleras y peto. Una caída con ellas se queda en un susto.',
        categoria: 'seguridad',
      },
      {
        texto: 'Hidrátate',
        detalle: 'Trae agua suficiente, sobre todo en los días de calor.',
        categoria: 'seguridad',
      },
      {
        texto: 'Respeta el circuito',
        detalle:
          'Cuida los saltos y las líneas: detrás hay muchas horas de trabajo de gente que lo hace por amor al parque.',
        categoria: 'lineas',
      },
      {
        texto: 'Respeta la naturaleza',
        detalle: 'Cuida la vegetación y el entorno del parque.',
        categoria: 'entorno',
      },
      {
        texto: 'No dejes basura',
        detalle: 'Llévate todo lo que traigas: botellas, envoltorios, cámaras pinchadas…',
        categoria: 'entorno',
      },
    ],
  })

  await rellenarGlobal(payload, 'horario', {
    nota:
      'Siempre abierto, todos los días del año.\n' +
      'No hay iluminación: solo se puede montar con luz natural.',
  })

  // Abierto por defecto; el mensaje es opcional y se quita el marcador.
  await rellenarGlobal(payload, 'estado-parque', { estado: 'abierto', mensaje: '' })

  await rellenarGlobal(payload, 'ajustes', {
    redes: [
      {
        red: 'instagram',
        url: 'https://www.instagram.com/zaragozabikepark',
        cuenta: '@zaragozabikepark',
      },
      { red: 'tiktok', url: 'https://vm.tiktok.com/ZNREBBYK8/' },
      {
        red: 'instagram',
        url: 'https://www.instagram.com/surronzaragoza',
        perfil: 'Surron Zaragoza',
        cuenta: '@surronzaragoza',
      },
      {
        red: 'tiktok',
        url: 'https://www.tiktok.com/@surronzaragoza',
        perfil: 'Surron Zaragoza',
        cuenta: '@surronzaragoza',
      },
      {
        red: 'youtube',
        url: 'https://www.youtube.com/@surronzaragoza',
        perfil: 'Surron Zaragoza',
        cuenta: '@surronzaragoza',
      },
    ],
    // En Google Maps solo figura «50007 Zaragoza»: no hay calle ni número.
    direccion: '',
    // El mapa y el botón «Cómo llegar» bastan; no hay indicaciones aparte.
    indicaciones: null,
    aparcamiento: lexicalBlocks(
      'Justo debajo del bikepark hay un pequeño espacio para aparcar, pero solo caben unos 4 coches.',
      {
        parrafo: [
          'Si está lleno, tienes el ',
          enlace('parking del circuito del club BMX Pirineos', comoLlegarUrl(41.620642, -0.899295)),
          ' (',
          enlace('bmxzaragoza.es', 'https://bmxzaragoza.es'),
          ').',
        ],
      },
    ),
  })

  await rellenarGlobal(payload, 'como-ayudar', {
    intro: lexicalParagraphs(
      'El parque se mantiene gracias a la gente que lo rueda. No pedimos dinero, pero si quieres aportar, puedes hacerlo de estas formas.',
    ),
    formas: [
      {
        titulo: 'Únete al grupo de WhatsApp',
        icono: 'difundir',
        descripcion:
          'Es donde solemos avisar cuando vamos a hacer mantenimiento, para que puedas venir a echar una mano.',
        enlaceTexto: 'Entrar al grupo',
        enlaceUrl: 'https://chat.whatsapp.com/G0IanyP6mda3rJYOMVreXL',
      },
      {
        titulo: 'Ayuda en las obras',
        icono: 'pala',
        descripcion:
          'Cuando estamos de obras o de mantenimiento, cualquier mano viene bien. Pásate y te decimos en qué puedes ayudar.',
      },
      {
        titulo: 'Dona herramienta',
        icono: 'material',
        descripcion:
          'Palas, rastrillos, carretillas… Si tienes herramienta que ya no usas, al parque le vendrá muy bien.',
      },
    ],
  })

  // El email se muestra en Contacto y recibe los mensajes del formulario.
  const found: unknown = await payload.findGlobal({ slug: 'ajustes', overrideAccess: true })
  if (!(found as { emailContacto?: string | null }).emailContacto) {
    await payload.updateGlobal({
      slug: 'ajustes',
      data: { emailContacto: 'surronzaragoza@gmail.com', emailPublico: true },
      overrideAccess: true,
      depth: 0,
      context: ctx,
    })
    console.log('✔ ajustes: emailContacto, emailPublico')
  }

  await rellenarGlobal(payload, 'inicio', {
    fraseHero: 'Bici, pala, tierra y amigos: así lo vivía Willy.',
  })
}
