import { withPayload } from '@payloadcms/next/withPayload'

/**
 * Dominio público opcional de R2 (p. ej. https://media.bikeparkzaragoza.es) para servir
 * imágenes directamente desde el bucket sin pasar por Payload.
 */
const r2PublicUrl = process.env.R2_PUBLIC_URL ? new URL(process.env.R2_PUBLIC_URL) : null

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Imagen Docker mínima (ver Dockerfile).
  output: 'standalone',
  poweredByHeader: false,
  // Tope de `stale-while-revalidate` para la CDN: como mucho 5 min sirviendo una copia vieja.
  expireTime: 300,
  experimental: {
    // Libro de recuerdos: la foto se reduce en el navegador, pero si eso falla
    // llega el original (máx. 8 MB, validado en servidor) + cabeceras multipart.
    serverActions: { bodySizeLimit: '9mb' },
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    localPatterns: [{ pathname: '/api/media/file/**' }, { pathname: '/**' }],
    remotePatterns: r2PublicUrl
      ? [
          {
            protocol: /** @type {'https' | 'http'} */ (r2PublicUrl.protocol.replace(':', '')),
            hostname: r2PublicUrl.hostname,
            pathname: '/**',
          },
        ]
      : [],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }
    return webpackConfig
  },
}

const config = withPayload(nextConfig, { devBundleServerPackages: false })

/**
 * withPayload añade Accept-CH / Vary / Critical-CH (tema del panel) a TODAS las rutas.
 * Critical-CH obliga al navegador a repetir la primera petición en cada página pública,
 * así que se limitan al panel.
 */
const payloadHeaders = config.headers
config.headers = async () =>
  (await payloadHeaders()).map((rule) =>
    rule.source === '/:path*' && rule.headers.some((h) => h.key === 'Critical-CH')
      ? { ...rule, source: '/admin/:path*' }
      : rule,
  )

/** «Avisos» pasó a llamarse «Noticias»: las direcciones antiguas redirigen de forma permanente. */
const payloadRedirects = config.redirects
config.redirects = async () => [
  ...(payloadRedirects ? await payloadRedirects() : []),
  { source: '/avisos', destination: '/noticias', permanent: true },
  { source: '/avisos/:slug', destination: '/noticias/:slug', permanent: true },
]

export default config
