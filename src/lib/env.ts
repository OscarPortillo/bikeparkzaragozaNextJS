/** URL pública canónica del sitio, sin barra final. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(
  /\/$/,
  '',
)

export const isProduction = process.env.NODE_ENV === 'production'

/** R2 solo se activa si están todas sus variables; si no, los archivos se guardan en disco local. */
export const r2Enabled = Boolean(
  process.env.R2_BUCKET &&
  process.env.R2_ACCOUNT_ID &&
  process.env.R2_ACCESS_KEY_ID &&
  process.env.R2_SECRET_ACCESS_KEY,
)

export const smtpEnabled = Boolean(process.env.SMTP_HOST)
