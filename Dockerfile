# syntax=docker/dockerfile:1
# Imagen de producción de BikePark Zaragoza (Next.js standalone + Payload).
#
# `next build` genera las páginas estáticas leyendo de Postgres, así que la build
# necesita acceso a la base de datos (ver `build.network: host` en docker-compose.yml).

ARG NODE_VERSION=24-alpine

FROM node:${NODE_VERSION} AS base
RUN apk add --no-cache libc6-compat
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable pnpm
WORKDIR /app

# ─── Dependencias ──────────────────────────────────────────────────────────
FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile

# ─── Build ─────────────────────────────────────────────────────────────────
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG NEXT_PUBLIC_SERVER_URL
ARG DATABASE_URI
ARG R2_PUBLIC_URL
ENV NEXT_TELEMETRY_DISABLED=1 \
    NEXT_PUBLIC_SERVER_URL=${NEXT_PUBLIC_SERVER_URL} \
    DATABASE_URI=${DATABASE_URI} \
    R2_PUBLIC_URL=${R2_PUBLIC_URL}

# PAYLOAD_SECRET se pasa como secreto de build para que no quede en las capas.
RUN --mount=type=secret,id=payload_secret,env=PAYLOAD_SECRET \
    pnpm build

# ─── Runtime ───────────────────────────────────────────────────────────────
FROM node:${NODE_VERSION} AS runner
RUN apk add --no-cache libc6-compat
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
# media: fotos del CMS · media-recuerdos: fotos del libro de recuerdos (si no hay R2)
RUN mkdir .next media media-recuerdos && chown nextjs:nodejs .next media media-recuerdos
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
