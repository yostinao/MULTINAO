# MULTINAO — v0.6.0-alpha.1

Plataforma competitiva de minijuegos de cultura geek. Universo inicial: My Hero Academia. Minijuego: Build. Hasta 4 participantes en PC y móvil.

## Inicio rápido (Windows / PowerShell)

1. Extrae la carpeta `MULTINAO` en un directorio nuevo. Conserva el proyecto anterior y su `.git` como respaldo.
2. Abre PowerShell en la carpeta que contiene `package.json`. Usa Node.js y npm compatibles con las versiones del lockfile (el entorno original usaba Node 26 y npm 11).

```powershell
npm ci
npm run types --workspace apps/server
npm run typecheck:server
npm run build
npm test
```

Si npm muestra advertencias de scripts de instalación, revísalas antes de autorizar paquetes. No es necesario borrar `package-lock.json`.

3. En dos terminales independientes:

```powershell
npm run dev:server
```

```powershell
npm run dev:web
```

Abre **http://localhost:5173**. El servidor responde en **http://127.0.0.1:8787/api/health** y el diagnóstico de salas en **http://127.0.0.1:8787/api/rooms/health**. Vite reenvía HTTP y WebSocket de `/api` al Worker local; no necesitas configurar una URL de API para desarrollo.

## Jugar con amigos

- Inicio → Crear sala → Multijugador → selecciona formato y escribe tu nombre → Crear sala.
- Comparte el código de seis caracteres o el enlace `/sala/CODIGO`.
- El invitado abre Unirse a sala, introduce el código y su nombre. Para probar en el mismo PC usa otro perfil o ventana de incógnito: cada participante necesita una sesión distinta.
- El anfitrión puede añadir CPU, modificar dificultad, organizar equipos, configurar reglas, expulsar participantes e iniciar la partida. Deben conectarse al menos dos humanos, ocupar todos los puestos y marcarse listos.
- Los cuatro formatos admitidos son 1v1, FFA3, FFA4 y 2v2. Solo se muestran los puntos competitivos y ganadores; los 700 valores originales permanecen en el servidor.
- Tras siete rondas, el anfitrión puede iniciar una revancha o volver a la misma sala. Una sala inactiva expira al cabo de una hora. Las sesiones CPU expiran tras 30 minutos sin solicitudes.
- La conexión conserva su token en `sessionStorage` y vuelve a conectarse al recargar la misma pestaña. Tras una desconexión detectada, hay 15 segundos de gracia; una CPU normal temporal sustituye al jugador si no vuelve. Si regresa después de la gracia, recupera el control en la siguiente ronda. Se mantiene la marca de abandono. La detección de una pérdida silenciosa de red puede demorarse por los heartbeats y el runtime.
- Para jugar contra CPU, elige esa modalidad y sigue el flujo de preparación. Las tres dificultades calibradas y sus tiempos de reacción se mantienen. Las partidas CPU también se guardan en un Durable Object.

### Desde otro dispositivo de la misma red

1. Mantén ambas terminales abiertas en el PC anfitrión. Vite escucha en la red local.
2. Ejecuta `ipconfig` y busca la dirección IPv4 del adaptador Wi-Fi o Ethernet activo (por ejemplo `192.168.1.20`).
3. En el otro dispositivo conectado a la misma red, abre `http://IP_DEL_PC:5173`. No uses `localhost` del teléfono.
4. Si Windows solicita acceso por firewall, habilita únicamente la red privada de confianza. No abras el puerto en el router ni desactives el firewall. En HTTP local, el botón de copiar puede no estar disponible: comparte el código manualmente.

### Pruebas de extremo a extremo

```powershell
npx playwright install chromium
npm run test:e2e
```

La suite incluye el flujo de dos navegadores independientes, las siete rondas, una recarga con reconexión, resultados, regreso a sala e ingresos simultáneos. Playwright puede iniciar los dos servidores si no están abiertos.

## Despliegue por Internet (pendiente de ejecutar con tus cuentas)

Consulta `docs/multiplayer-v0.6.md` para Cloudflare Workers + Durable Objects y Vercel. No se han creado cuentas, recursos remotos ni cargos. No publiques antes de validar los pasos locales y configurar orígenes autorizados. No se incluyen secretos.

## Hoja de ruta

- [x] v0.1.0 — Fundamentos
- [x] v0.2.0 — Interfaz y diseño
- [~] v0.3.0 — Catálogo integrado; imágenes pendientes
- [x] v0.4.0 — Motor de Build
- [x] v0.5.0 — Inteligencia artificial calibrada
- [~] v0.6.0-alpha.1 — Código de multijugador integrado; validación del runtime real y despliegue pendientes
- [ ] v0.7.0 — Cuentas y perfiles (Supabase)
- [ ] v0.8.0 — Partidas personalizadas y filtros avanzados
- [ ] v0.9.0 — Audio y acabado visual
- [ ] v1.0.0 — Primera versión estable

## Tecnologías

React, Vite, TypeScript, Tailwind CSS, Motion, Cloudflare Workers, Durable Objects SQLite, npm Workspaces, Vitest y Playwright.
