/**
 * Importa las fotos de Willy que dejó Oscar en public/imagenes (sesión del 2-3-2021).
 * `make importar-fotos`. Idempotente:
 *  - No duplica fotos (busca por texto alternativo).
 *  - Solo rellena la foto principal, la galería y el fondo de portada si están vacíos.
 *
 * Los textos alternativos describen lo que se ve en cada foto; se pueden
 * editar después en el panel (Fotos).
 */
import config from '@payload-config'
import fs from 'node:fs'
import path from 'node:path'
import { getPayload, type Payload } from 'payload'

const DIR = path.resolve(process.cwd(), 'public/imagenes')
const ctx = { disableRevalidate: true }

type Foto = { file: string; alt: string; focal?: [number, number] }

/** Foto principal de la página de Willy. */
const PORTADA: Foto = {
  file: 'portada.JPG',
  alt: 'Willy, con gorra hacia atrás y camiseta negra, mira a lo lejos bajo un cielo nublado',
  focal: [45, 25],
}

/** Galería, en orden por hora de la foto (EXIF). IMG_8219 - copia.JPG es un duplicado. */
const GALERIA: Foto[] = [
  { file: 'IMG_8123.JPG', alt: 'Willy camina sonriente por un camino de tierra entre pinos' },
  {
    file: 'IMG_8124.JPG',
    alt: 'Willy sonríe con las manos en los bolsillos junto a un montículo de tierra',
  },
  { file: 'IMG_8134.JPG', alt: 'Willy se remanga la chaqueta y mira su reloj', focal: [45, 30] },
  {
    file: 'IMG_8135.JPG',
    alt: 'Willy, con gorra hacia atrás, se arremanga junto a los pinos',
    focal: [50, 30],
  },
  {
    file: 'IMG_8200.JPG',
    alt: 'Willy de pie sobre un montículo de tierra, con el cielo gris de fondo',
  },
  {
    file: 'IMG_8201.JPG',
    alt: 'Willy, vestido de negro, de pie sobre la tierra mirando a un lado',
  },
  {
    file: 'IMG_8211.JPG',
    alt: 'Willy, con maillot azul y casco, se ajusta el equipo junto a una furgoneta blanca',
  },
  { file: 'IMG_8212.JPG', alt: 'Willy se abrocha el casco junto a la furgoneta' },
  { file: 'IMG_8214.JPG', alt: 'Primer plano de Willy con casco y maillot azul', focal: [50, 35] },
  {
    file: 'IMG_8216.JPG',
    alt: 'Willy, de espaldas, con su bici entre los saltos de tierra',
    focal: [45, 70],
  },
  {
    file: 'IMG_8219.JPG',
    alt: 'Willy, sentado en la bici, sujeta una pala junto a los saltos',
    focal: [50, 55],
  },
]

/** Fondo de la cabecera de la portada. */
const FONDO_PORTADA = 'IMG_8219.JPG'

async function subir(payload: Payload, foto: Foto): Promise<number> {
  const existing = await payload.find({
    collection: 'media',
    where: { alt: { equals: foto.alt } },
    limit: 1,
    depth: 0,
  })
  if (existing.docs[0]) {
    console.log(`• ya existe: ${foto.file}`)
    return existing.docs[0].id
  }
  const filePath = path.join(DIR, foto.file)
  if (!fs.existsSync(filePath)) throw new Error(`No encuentro ${filePath}`)
  const doc = await payload.create({
    collection: 'media',
    data: {
      alt: foto.alt,
      ...(foto.focal ? { focalX: foto.focal[0], focalY: foto.focal[1] } : {}),
    },
    filePath,
    context: ctx,
  })
  console.log(`✔ subida: ${foto.file} → ${doc.filename} (${doc.width}×${doc.height})`)
  return doc.id
}

async function run(payload: Payload) {
  const portadaId = await subir(payload, PORTADA)
  const ids = new Map<string, number>()
  for (const f of GALERIA) ids.set(f.file, await subir(payload, f))

  const willy = await payload.findGlobal({ slug: 'willy', depth: 0 })
  const willyData: Record<string, unknown> = {}
  if (!willy.foto) willyData.foto = portadaId
  if (!willy.galeria?.length) willyData.galeria = GALERIA.map((f) => ({ foto: ids.get(f.file) }))
  if (Object.keys(willyData).length) {
    await payload.updateGlobal({ slug: 'willy', data: willyData, context: ctx })
    console.log(`✔ willy: ${Object.keys(willyData).join(', ')}`)
  } else console.log('• willy: ya tenía foto y galería.')

  const inicio = await payload.findGlobal({ slug: 'inicio', depth: 0 })
  if (!inicio.fotoHero) {
    await payload.updateGlobal({
      slug: 'inicio',
      data: { fotoHero: ids.get(FONDO_PORTADA) },
      context: ctx,
    })
    console.log('✔ inicio: fotoHero')
  } else console.log('• inicio: ya tenía foto de fondo.')
}

try {
  await run(await getPayload({ config }))
  process.exit(0)
} catch (err) {
  console.error(err)
  process.exit(1)
}
