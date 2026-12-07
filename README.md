# BikePark Zaragoza

Web conmemorativa del BikePark Zaragoza, en recuerdo de Willy: https://bikeparkzaragoza.com.
Next.js 16 + Payload CMS 3 + PostgreSQL (Neon) + Cloudflare R2, alojada en Hostinger.

Servicios, cuentas y accesos: `docs/ACCESOS.md` (solo en local, no se sube al repo).

## Arranque local

```bash
make setup   # .env, dependencias, Postgres (Docker, puerto 5435), migraciones y seed
make dev     # http://localhost:3001 · panel en /admin
```

Admin local del seed: `admin@bikepark.local` / `bikepark-admin-local` (se cambia con `SEED_ADMIN_*`).
**Solo para tu base de datos local:** ese usuario nunca debe existir en producción.

`make` muestra todos los comandos. Las variables de entorno están documentadas en `.env.example`.

## Contenido

Todo el contenido real sale de Payload. Lo que aún no está escrito aparece como `[PENDIENTE: …]`:
búscalo en el panel o en la web y sustitúyelo. No se inventan datos.

## Diseño

- Paleta y tipografía: tokens en `src/app/(frontend)/globals.css` (único sitio).
- Logo vectorizado en `public/brand/` (`logo-bikepark.svg`, versión blanca y marca sin texto).

## Despliegue

**Producción:** push a `main` → Hostinger compila y publica solo. Variables, logs, «Retroceder» y
«Redistribuir» en hPanel. Detalle en `docs/ACCESOS.md` (local).

Copia de la BD de producción: `make db-backup-prod`. Crear o recuperar un admin: `make admin email=…`.

### Alternativa: VPS con Docker y Caddy

La web corre en Docker (`make deploy`) en `127.0.0.1:3001`, con Caddy delante para el HTTPS
(`deploy/Caddyfile`). El VPS no necesita Node: solo Docker, `make` y Caddy.

**Primera vez**

1. En local: `make db-backup` y `make media-pack` → `backups/bikepark-….dump` y `backups/media.tar.gz`.
2. DNS: registros A (y AAAA si hay IPv6) de `bikeparkzaragoza.com` y `www.bikeparkzaragoza.com` → IP del VPS.
3. En el VPS: `git clone` del repo y crear `.env` de producción a partir de `.env.example`
   (`NEXT_PUBLIC_SERVER_URL=https://bikeparkzaragoza.com`, `PAYLOAD_SECRET` nuevo con `openssl rand -hex 32`,
   contraseña de Postgres nueva, SMTP real; sin `SEED_*`).
4. Subir los dos archivos a `backups/` del VPS (`scp`).
5. En el VPS: `make db-up`, `make db-restore file=backups/bikepark-….dump`, `make deploy`, `make media-unpack`.
6. Añadir los bloques de `deploy/Caddyfile` a `/etc/caddy/Caddyfile` y `sudo systemctl reload caddy`.
7. Entrar en `/admin`, crear tu usuario con contraseña fuerte y borrar `admin@bikepark.local`.

**Actualizar**: `git pull && make deploy` (las migraciones se aplican solas al arrancar).

**Copias**: programa `make db-backup` con cron y copia `backups/` fuera del servidor
(también los volúmenes `media` y `media-recuerdos` si no se usa R2).

> La build **lee Postgres** para generar las páginas estáticas: por eso Postgres debe estar
> arrancado y con datos antes de `make deploy`.
