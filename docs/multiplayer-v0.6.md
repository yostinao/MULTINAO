# MULTINAO v0.6.0-alpha.1 — entrega de multijugador

## Implementación

| Área | Código entregado |
|---|---|
| 10.1 Durable Objects | BUILD_ROOMS y CPU_MATCHES, configuración SQLite declarativa |
| 10.2 Arquitectura | Contratos compartidos, estado interno, revisiones y proyección pública |
| 10.3 Crear sala | Códigos seguros de 6 caracteres, detección de colisiones, persistencia |
| 10.4 Ingreso | Validación de solicitudes, límite de capacidad y tokens individuales |
| 10.5 Participantes | Listo, anfitrión, transferencia, expulsión y cierre |
| 10.6 Equipos | 1v1, FFA3, FFA4, 2v2; CPU por puesto, dos humanos mínimos |
| 10.7 WebSocket | Autenticación por subprotocolo y mensajes de estado personalizados |
| 10.8 Sincronización | Comandos HTTP autenticados, revisiones y estado autoritativo |
| 10.9 Temporizadores | Alarmas persistentes, rondas simultáneas, selección al expirar |
| 10.10 Reconexión | Heartbeats, reconexión con token, 15 s de gracia, sustitución temporal |
| 10.11 Resultados | Puntuación real de los cuatro formatos, revancha, regreso a sala |
| 10.12 Interfaz | Creación, invitación, lobby, partida y resultados; acceso móvil mediante Vite |
| 10.13 Pruebas | Casos unitarios adicionales y pruebas E2E reales añadidas, ejecución E2E pendiente |
| 10.14 Despliegue | Configuración y guía; publicación real pendiente |

Las acciones viajan por HTTP autenticado; el WebSocket distribuye los estados. Cada sala procesa las operaciones mediante una cola de ejecución y guarda su estado antes de notificar a los clientes. La interfaz nunca recibe los valores privados de los personajes. Los cambios de reglas o equipos invalidan el estado listo de los humanos. Los equipos llenos permiten intercambiar participantes. Para volver a la sala se eliminan los datos de la partida anterior. El estado de juego es temporal y se elimina al cerrar o expirar la sala. Las estadísticas de perfil permanentes se implementarán en v0.7.

### API

- `POST /api/rooms/create` — `{username, settings}`
- `POST /api/rooms/join` — `{code, username}`
- `GET /api/rooms/:code/state` — Bearer token
- `POST /api/rooms/:code/command` — Bearer token, cuerpo `RoomCommand`
- `GET /api/rooms/:code/socket` — upgrade WebSocket con subprotocolo `multinao.<token>`
- `POST /api/build/cpu`, `GET /api/build/state`, `POST /api/build/action`, `DELETE /api/build/session` — CPU persistente. Las tres últimas rutas requieren Bearer token.

Las rutas de creación e ingreso son accesibles a invitados sin cuenta. El código de sala es una invitación, no una credencial de anfitrión. Evita compartir los tokens. No se implementó un sistema general de login ni rate limiting de producción; para publicar a gran escala se requiere una capa adicional de protección contra abuso y revisar los límites de Cloudflare. La app no debe exponerse a Internet directamente mediante el servidor de desarrollo Vite.

## Validación realizada en la preparación del ZIP

- Se extrajo el RAR original y se conservaron los archivos fuente, imágenes y catálogo existentes.
- TypeScript del frontend, configuración de Vite y servidor: sin errores con el compilador global 5.8.3, utilizando las declaraciones de dependencias del RAR. En el equipo de destino debe ejecutarse el compilador fijado por el proyecto.
- 384 comprobaciones de los archivos de tests unitarios se ejecutaron correctamente mediante un ejecutor alternativo Node.js con aserciones equivalentes a las utilizadas por la suite. No equivale a una ejecución oficial de Vitest.
- Prueba de transporte HTTP con almacenamiento simulado: creación, ingresos simultáneos, autorización, reconstrucción del objeto con estado persistente, cierre y sesión CPU. No demuestra el funcionamiento del runtime real de Durable Objects.
- Se intentó ejecutar Vitest, pero el RAR trae binarios nativos para Windows y el entorno Linux no tenía el binding de Rolldown correspondiente. No fue posible descargar nuevas dependencias. Vite, Wrangler y Playwright reales no fueron ejecutados en este entorno.
- Sin despliegue remoto ni verificación visual en un navegador. No etiquetar como versión estable hasta superar `npm run build`, `npm run typecheck:server`, `npm test`, `npm run test:e2e` y una partida desde dos dispositivos.

## Despliegue con Cloudflare y Vercel

1. Crea o conecta tus cuentas. Revisa los límites gratuitos vigentes y no contrates planes de pago sin decidirlo. El uso de Durable Objects y alarmas consume cuotas.
2. En el repositorio local, después de superar las pruebas:

```powershell
npx wrangler login
npm run deploy --workspace apps/server
```

3. Wrangler mostrará una URL HTTPS del Worker. Prueba `/api/health` y `/api/rooms/health` en esa URL. Copia la URL base sin `/api` ni barra final.
4. Importa el repositorio privado a Vercel. Mantén el directorio raíz en la raíz del monorepo: `vercel.json` establece `npm ci`, `npm run build`, `apps/web/dist` y la reescritura SPA. En las variables del proyecto añade `VITE_API_URL` con la URL HTTPS del Worker. Vite incorpora esta variable durante la compilación, por lo que debes volver a desplegar al cambiarla.
5. Cuando conozcas el dominio HTTPS de Vercel, configura en `apps/server/wrangler.jsonc` el campo de nivel superior `"vars": { "ALLOWED_ORIGINS": "https://TU-DOMINIO.vercel.app" }`. Para varios orígenes exactos, separa con comas; no uses `*`. Conserva todas las propiedades existentes y despliega de nuevo el Worker. Las URLs de preview necesitan autorización explícita si se quieren usar.
6. Abre el dominio de Vercel desde dos redes distintas y comprueba la creación de sala, ingreso, ronda, reconexión y resultado. Las conexiones usan `wss:` automáticamente cuando el API usa `https:`.

La configuración usa la propiedad declarativa `exports` de Wrangler, conservando el formato de la configuración original. Referencias oficiales:
- https://developers.cloudflare.com/workers/wrangler/configuration/
- https://developers.cloudflare.com/durable-objects/best-practices/websockets/
- https://developers.cloudflare.com/durable-objects/reference/durable-objects-migrations/

## Git

Este ZIP no contiene `.git`, dependencias instaladas ni bases locales de Wrangler. Para conservar tu historial, extrae primero en un directorio separado y prueba allí. Después copia los archivos fuente actualizados a tu repositorio original, sin sustituir su carpeta `.git`, sin borrar archivos personales y sin copiar `node_modules` o `.wrangler`.

Cuando hayas superado las comprobaciones, revisa `git status`, confirma que estás en `develop`, y solo entonces:

```powershell
git add .
git commit -m "feat: implement persistent multiplayer rooms and online Build"
git tag v0.6.0-alpha.1
```

No se ha creado un commit ni una etiqueta en tu repositorio original desde esta entrega.
