import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { es } from '@payloadcms/translations/languages/es'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Albumes } from './collections/Albumes'
import { Avisos } from './collections/Avisos'
import { FotosRecuerdos } from './collections/FotosRecuerdos'
import { Jornadas } from './collections/Jornadas'
import { Media } from './collections/Media'
import { Recuerdos } from './collections/Recuerdos'
import { Users } from './collections/Users'
import { Zonas } from './collections/Zonas'
import { Ajustes } from './globals/Ajustes'
import { ComoAyudar } from './globals/ComoAyudar'
import { EstadoParque } from './globals/EstadoParque'
import { Horario } from './globals/Horario'
import { Inicio } from './globals/Inicio'
import { Normas } from './globals/Normas'
import { Parque } from './globals/Parque'
import { Willy } from './globals/Willy'
import { r2Enabled, SITE_URL, smtpEnabled } from './lib/env'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const r2PublicUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, '')

export default buildConfig({
  serverURL: SITE_URL,
  secret: process.env.PAYLOAD_SECRET || '',
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    components: {
      graphics: {
        Logo: '/components/admin/Logo#Logo',
        Icon: '/components/admin/Icon#Icon',
      },
      beforeDashboard: ['/components/admin/AccesoRapido#AccesoRapido'],
    },
    meta: {
      titleSuffix: ' · BikePark Zaragoza',
      icons: [{ rel: 'icon', type: 'image/png', url: '/brand/favicon-bikepark.png' }],
    },
    timezones: {
      supportedTimezones: [{ label: 'Madrid', value: 'Europe/Madrid' }],
      defaultTimezone: 'Europe/Madrid',
    },
  },
  i18n: { supportedLanguages: { es }, fallbackLanguage: 'es' },
  // El orden define el del menú del panel (agrupado por `admin.group`).
  collections: [Recuerdos, FotosRecuerdos, Avisos, Albumes, Media, Zonas, Jornadas, Users],
  globals: [EstadoParque, Horario, Normas, Parque, ComoAyudar, Inicio, Willy, Ajustes],
  editor: lexicalEditor({
    // El H1 lo pone la plantilla: en el contenido solo H2–H4.
    features: ({ defaultFeatures }) => [
      ...defaultFeatures.filter((feature) => feature.key !== 'heading'),
      HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
    ],
  }),
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URI || '' },
    migrationDir: path.resolve(dirname, 'migrations'),
    // El esquema cambia solo con migraciones (make migration name=…), también en local.
    push: false,
    // En producción se aplican las migraciones pendientes al arrancar.
    prodMigrations: migrations,
  }),
  sharp,
  email: smtpEnabled
    ? nodemailerAdapter({
        defaultFromAddress: process.env.EMAIL_FROM_ADDRESS || process.env.SMTP_USER || '',
        defaultFromName: process.env.EMAIL_FROM_NAME || 'BikePark Zaragoza',
        transportOptions: {
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: Number(process.env.SMTP_PORT) === 465,
          // Sin usuario (servidor SMTP local de pruebas) no se autentica.
          auth: process.env.SMTP_USER
            ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
            : undefined,
        },
      })
    : undefined, // Sin SMTP, Payload escribe los correos en la consola.
  plugins: [
    s3Storage({
      enabled: r2Enabled,
      // Mismas columnas con y sin R2 (_objectKey, prefix): el esquema y las migraciones no
      // dependen de que R2 esté configurado en el entorno donde se generan.
      alwaysInsertFields: true,
      bucket: process.env.R2_BUCKET || '',
      collections: {
        media: r2PublicUrl
          ? {
              disablePayloadAccessControl: true,
              generateFileURL: ({ filename, prefix }) =>
                [r2PublicUrl, prefix, filename].filter(Boolean).join('/'),
            }
          : true,
        // Fotos del libro de recuerdos: siempre a través de Payload (control de acceso).
        'fotos-recuerdos': true,
      },
      config: {
        endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
        region: 'auto',
        forcePathStyle: true,
        credentials: {
          accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],
})
