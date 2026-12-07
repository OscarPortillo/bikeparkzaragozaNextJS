/**
 * Seed de desarrollo: `make seed`. Idempotente: solo rellena lo que esté vacío.
 * * No se ejecuta en producción salvo con SEED_ALLOW_PRODUCTION=1 (entonces carga contenido y marcadores, sin admin).
 *  - Crea un administrador local si no existe.
 *  - Carga el contenido real ya facilitado (src/seed/contenido.ts).
 *  - Pone marcadores [PENDIENTE: …] en todo el contenido real que falta. No inventa nada.
 */
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

import { seedContenido } from './contenido'
import { seedPlaceholders } from './placeholders'

const EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@bikepark.local'
const PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'bikepark-admin-local'

async function seedAdmin(payload: Payload) {
  const found = await payload.find({
    collection: 'users',
    where: { email: { equals: EMAIL } },
    limit: 1,
    overrideAccess: true,
  })
  if (found.docs[0]) return console.log(`• ${EMAIL} ya existe.`)
  await payload.create({
    collection: 'users',
    data: { email: EMAIL, password: PASSWORD, name: 'Administrador' },
    overrideAccess: true,
  })
  console.log(`✔ Administrador creado: ${EMAIL} / ${PASSWORD}`)
}

try {
  const payload = await getPayload({ config })
  if (process.env.NODE_ENV === 'production' && process.env.SEED_ALLOW_PRODUCTION !== '1') {
    throw new Error(
      'El seed no se ejecuta en producción (SEED_ALLOW_PRODUCTION=1 para cargar contenido y marcadores).',
    )
  }
  if (process.env.NODE_ENV !== 'production') await seedAdmin(payload)
  await seedContenido(payload)
  await seedPlaceholders(payload)
  process.exit(0)
} catch (err) {
  console.error(err)
  process.exit(1)
}
