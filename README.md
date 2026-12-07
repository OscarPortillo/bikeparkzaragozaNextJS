# BikePark Zaragoza

Web conmemorativa del BikePark Zaragoza, en recuerdo de Willy. Next.js 16 + Payload CMS 3 + PostgreSQL + Cloudflare R2.

## Arranque local

```bash
make setup   # .env, dependencias, Postgres (Docker, puerto 5435), migraciones y seed
make dev     # http://localhost:3001 · panel en /admin
```

Admin local del seed: `admin@bikepark.local` / `bikepark-admin-local` (se cambia con `SEED_ADMIN_*`).

`make` muestra todos los comandos. Las variables de entorno están documentadas en `.env.example`.

## Contenido

Todo el contenido real sale de Payload. Lo que aún no está escrito aparece como `[PENDIENTE: …]`:
búscalo en el panel o en la web y sustitúyelo. No se inventan datos.

## Diseño

- Paleta y tipografía: tokens en `src/app/(frontend)/globals.css` (único sitio).
- Logo vectorizado en `public/brand/` (`logo-bikepark.svg`, versión blanca y marca sin texto).
