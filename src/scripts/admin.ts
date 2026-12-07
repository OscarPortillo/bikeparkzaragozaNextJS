/**
 * Crea un administrador o restablece su contraseña (y lo desbloquea).
 * Uso: `make admin email=persona@ejemplo.com` (pide la contraseña sin mostrarla).
 * Actúa sobre la base de datos de DATABASE_URI en .env: si apunta a Neon, es PRODUCCIÓN.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
const password = process.env.ADMIN_PASSWORD ?? ''

try {
  if (!email || !email.includes('@')) throw new Error('Falta ADMIN_EMAIL.')
  if (password.length < 12) throw new Error('La contraseña debe tener al menos 12 caracteres.')

  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    overrideAccess: true,
  })

  if (docs[0]) {
    await payload.update({
      collection: 'users',
      id: docs[0].id,
      data: { password, loginAttempts: 0, lockUntil: null },
      overrideAccess: true,
    })
    console.log(`✔ Contraseña restablecida y cuenta desbloqueada: ${email}`)
  } else {
    await payload.create({
      collection: 'users',
      data: { email, password, name: process.env.ADMIN_NAME || email.split('@')[0]! },
      overrideAccess: true,
    })
    console.log(`✔ Administrador creado: ${email}`)
  }
  process.exit(0)
} catch (err) {
  console.error(err instanceof Error ? `✖ ${err.message}` : err)
  process.exit(1)
}
