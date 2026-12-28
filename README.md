# La25 · Sabor casero

Front en `apps/web` y API en `apps/api`. La API usa MongoDB y la galería usa Cloudinary bajo `la25_admin_gallery`.

## Render · API

1. Creá un **Web Service** para `main`, con raíz `apps/api`, Node 22, build `npm ci --include=dev && npm run build` y start `npm start`.
2. Configurá `MONGO_URI` con una base de MongoDB Atlas propia de La25, `JWT_SECRET` con un secreto largo y aleatorio, `NODE_ENV=production`, `CLIENT_URL` con la URL final de Vercel y las tres variables `CLOUDINARY_*` de [apps/api/.env.example](apps/api/.env.example). Render provee `PORT`. Usá `/api/health` como ruta de salud.
3. En una terminal con las variables de la API, definí temporalmente `LA25_ADMIN_EMAIL` y `LA25_ADMIN_PASSWORD` y ejecutá `npm run admin:create`. Después ejecutá `npm run seed` con `LA25_API_URL` apuntando a la URL HTTPS de Render, sin el sufijo `/api`. La carga inicial conserva los registros existentes. La pizza miti miti se muestra con el precio pendiente hasta elegir la regla en el panel.

## Vercel · web

1. Importá `main`, elegí **Next.js** y poné `apps/web` como directorio raíz.
2. Configurá `NEXT_PUBLIC_API_URL` con la URL HTTPS de Render sin `/api` y `NEXT_PUBLIC_SITE_URL` con la URL final de Vercel. Desplegá la web y actualizá `CLIENT_URL` en Render con esa misma URL de Vercel.

El panel está en `/login`. Las credenciales y las bases de datos locales quedan fuera de Git.

## Desarrollo local

La instalación de esta máquina apunta a la web en el puerto 3025 y a la API en el 4025. Con MongoDB en marcha, ejecutá `npm run dev` en `apps/api` y `npm run dev -- --port 3025` en `apps/web`.

La cuenta local de esta instalación está en `apps/api/.local/admin.json`. En un entorno nuevo se puede crear con `npm run admin:create` y cargar la carta mediante `npm run seed`.
