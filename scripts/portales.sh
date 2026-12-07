#!/usr/bin/env bash
# Genera PORTALES.md (URLs y credenciales locales) a partir de .env.
# El archivo contiene contraseñas: está en .gitignore y nunca se sube.
set -euo pipefail
cd "$(dirname "$0")/.."
set -a
# shellcheck disable=SC1091
[ -f .env ] && . ./.env
set +a

URL="${NEXT_PUBLIC_SERVER_URL:-http://localhost:3001}"
ADMIN_EMAIL="${SEED_ADMIN_EMAIL:-admin@bikepark.local}"
ADMIN_PASS="${SEED_ADMIN_PASSWORD:-bikepark-admin-local}"

cat > PORTALES.md <<MD
# Portales y accesos (LOCAL)

> Generado con \`make portales\` a partir de \`.env\`. **Contiene contraseñas: no se sube a git.**
> Arranca la web con \`make up\` (segundo plano) o \`make dev\` (en esta terminal).

## Web pública — ${URL}

| Página | URL | Estado |
|---|---|---|
| Inicio | ${URL}/ | ✅ hecha |
| Willy | ${URL}/willy | ✅ hecha |
| El parque | ${URL}/el-parque | ✅ hecha |
| Normas | ${URL}/normas | ✅ hecha |
| Horario | ${URL}/horario | ✅ hecha |
| Ubicación | ${URL}/ubicacion | ✅ hecha |
| Galería | ${URL}/galeria (álbumes en /galeria/<slug>) | ✅ hecha |
| Cómo ayudar | ${URL}/como-ayudar | ✅ hecha |
| Noticias | ${URL}/noticias (detalle en /noticias/<slug>; /avisos redirige aquí) | ✅ hecha (fotos, vídeos de YouTube y galerías dentro del texto) |
| Contacto | ${URL}/contacto | ✅ hecha (el formulario aparece al poner el email en Ajustes → Contacto y redes) |
| Libro de recuerdos | ${URL}/libro-de-recuerdos | ✅ hecha (lo enviado no aparece hasta aprobarlo en el panel) |
| Legales | ${URL}/aviso-legal · /privacidad · /cookies | ✅ hecha (datos del titular en Ajustes → Datos legales) |

Mientras una página no esté hecha, su URL da 404.

## Panel de administración (Payload)

- URL: ${URL}/admin
- Usuario: \`${ADMIN_EMAIL}\`
- Contraseña: \`${ADMIN_PASS}\`

| Atajo | URL |
|---|---|
| Estado del parque | ${URL}/admin/globals/estado-parque |
| Recuerdos pendientes | ${URL}/admin/collections/recuerdos?where[estado][equals]=pendiente |
| Horario | ${URL}/admin/globals/horario |
| Normas | ${URL}/admin/globals/normas |
| Willy | ${URL}/admin/globals/willy |
| Portada | ${URL}/admin/globals/inicio |
| Ajustes (contacto, ubicación, legales) | ${URL}/admin/globals/ajustes |
| Noticias | ${URL}/admin/collections/avisos |
| Fotos | ${URL}/admin/collections/media |

Contenido por escribir: busca \`[PENDIENTE\` en la web o en el panel.

## Base de datos (PostgreSQL en Docker)

- Host: \`127.0.0.1\` · Puerto: \`${POSTGRES_PORT:-5435}\`
- Base de datos: \`${POSTGRES_DB:-}\`
- Usuario: \`${POSTGRES_USER:-}\`
- Contraseña: \`${POSTGRES_PASSWORD:-}\`
- Cadena de conexión: \`${DATABASE_URI:-}\`
- Consola: \`make db-shell\`

## API

- REST: ${URL}/api (p. ej. ${URL}/api/globals/estado-parque)
- GraphQL playground: ${URL}/api/graphql-playground

## Correo en local (Mailpit)

- Buzón: http://localhost:8025 (arrancar con \`make mail-up\`, parar con \`make mail-down\`)
- La web envía ahí si \`.env\` tiene \`SMTP_HOST=127.0.0.1\` y \`SMTP_PORT=1025\` (luego \`make restart\`).
- Para recibir el formulario de contacto y los avisos de recuerdos nuevos, pon un email en Ajustes → Contacto y redes.

## En local

- Sin \`SMTP_HOST\`, los correos se escriben en el log (\`make logs\`).
- Sin R2, las fotos se guardan en \`./media\` y las de recuerdos en \`./media-recuerdos\`.
MD
echo "✓ PORTALES.md actualizado"
