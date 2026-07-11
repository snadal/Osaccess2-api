# Guía de tests E2E (live server)

Scripts Node independientes que llaman a la API **ya en ejecución** (`npm run start:dev`). No levantan Nest ni TypeORM por sí mismos.

Documentación RBAC detallada: **[RBAC-E2E.md](./RBAC-E2E.md)**.  
Códigos HTTP esperados: **[HTTP_STATUS_CODES.md](./HTTP_STATUS_CODES.md)**.

## Prerrequisitos

- Node.js 18+ (fetch nativo)
- API en `http://localhost:56220` (o `API_URL`)
- **OSAdmin** en `http://localhost:56210` (resolución de tenant)
- PostgreSQL del tenant activo
- Tenant y usuario root/admin según [`config.js`](./config.js)

## Comandos

```bash
npm run test:e2e              # run-all.js — todas las suites live
npm run test:rbac:unit          # Jest — rights, interceptor, root protection
npm run test:rbac:e2e           # rbac-rights.test.js
npm run test:e2e:health:live    # health.test.js
npm run test:e2e:migrations:live

# Suites individuales
node test/auth.test.js
node test/staff-roles.test.js
node test/rbac-rights.test.js
node test/staff-users.test.js
```

### Variables de entorno

| Variable | Default | Uso |
|----------|---------|-----|
| `API_URL` | `http://localhost:56220` | Base URL |
| `TENANT_ID` | `danielbarreto` | Header `x-tenant-id` |
| `ADMIN_EMAIL` | `root@omnitecsystems.com` | Login E2E |
| `ADMIN_PASSWORD` | (ver `config.js`) | Login E2E |

```bash
API_URL=http://localhost:56220 TENANT_ID=mi-tenant npm run test:e2e
```

## Estructura del directorio

```
test/
├── config.js              # URL, tenant, credenciales
├── common.js              # makeRequest, logPass/Fail, resúmenes
├── run-all.js             # Orquestador + wait health + log/
├── helpers/
│   ├── e2e-buildings.js     # Capacidad edificios activos (max 5) + resolveBuildingForTests
│   └── e2e-cleanup.js       # Registry usuarios/roles/buildings → cleanup
├── fixtures/
│   └── e2e-role-rights.js # Rights válidos mínimos para POST roles
├── auth.test.js
├── health.test.js
├── migrations.test.js
├── rbac-rights.test.js    # RBAC integración
├── staff-roles.test.js    # CRUD roles + rights + cleanup
├── staff-*.test.js        # Resto extensión Staff
├── hotel-*.test.js        # Extensión Hotel
└── …                      # Core: buildings, spaces, settings, …
```

## `run-all.js`

1. Espera `GET /health` (hasta 30 s) en `${API_URL}/health` (sin `/v1`).
2. Prepara capacidad de edificios activos (`ensureActiveBuildingCapacity`).
3. Ejecuta suites en orden (`spawnSync` en Windows).
4. Escribe resumen y `test/log/e2e-<timestamp>.txt`.

**No incluye** (sin HTTP core activo): `incidence-reports.test.js`.

## Convenciones

### Respuestas HTTP

```javascript
const response = await makeRequest('GET', '/health');
// response.status — número HTTP
// response.body   — JSON parseado (usar esto)
// response.headers
```

### Cleanup de datos creados

**Regla:** si un test crea tenant data (usuarios, roles, edificios), debe borrarlos al final.

Patrón recomendado:

```javascript
const { createEntityRegistry } = require('./helpers/e2e-cleanup');
const registry = createEntityRegistry({ makeRequest, authHeaders });

try {
  // … tests que hacen POST y registry.trackRole(id)
} finally {
  await registry.cleanup(adminToken);
  printSummary();
  exit();
}
```

Referencias: `rbac-rights.test.js`, `staff-roles.test.js`.

### Autenticación

Login estándar:

```javascript
POST /v1/extensions/iam/auth/login
Headers: x-tenant-id, Content-Type: application/json
Body: { email, password }
→ accessToken en body (no dentro de data)
```

Sesión actual: `GET /v1/extensions/iam/session` → `body.data.user`, `body.data.settings`.

### Rutas Staff vs core legacy

Ver tabla en [RBAC-E2E.md](./RBAC-E2E.md#rutas-http-en-tests-e2e). Los tests que aún usan `/v1/users` (sin prefijo extension) para CRUD fallarán con **404**; excepción documentada: `PUT /v1/users/:id/password` sigue en core.

### Permisos y contraseña

| Operación | Ruta | Permiso típico |
|-----------|------|----------------|
| Cambiar contraseña | `PUT /v1/users/:id/password` | `staff.users.update` |
| Actualizar usuario staff | `PUT /v1/extensions/staff/users/:id` | `staff.users.update` |

Los tests de “update con token del usuario creado” validan **403** si el rol no incluye ese permiso.

## Suites principales

| Suite | Enfoque |
|-------|---------|
| `auth.test.js` | Login IAM, tenant, validación |
| `health.test.js` | `GET /health` (sin `/v1`), forma JSON |
| `staff-roles.test.js` | Roles + `rights` JSONB, protección Root/Admin |
| `rbac-rights.test.js` | Enforcement 403, bypass, presets |
| `staff-users.test.js` | Usuarios STAFF |
| `staff-access-credentials.test.js` | Generación credenciales staff (`MOBILE_KEY`, `PIN_CODE_ONLINE`, `PIN_CODE_OFFLINE`, keycards) |
| `online-access-queues.test.js` | `settings.useQueues`: keys online con `value=null`, tasks PENDING, offline sync |
| `hotel-access-credentials.test.js` | Credenciales hotel / check-in |
| `roles.test.js` | Core `/v1/roles` (requiere `rights` en POST) |
| `buildings.test.js` / `spaces.test.js` | Facilities |

## Datos en base de datos

1. **Tenant** acorde a `TENANT_ID`.
2. **Usuario** `ADMIN_EMAIL` con contraseña `ADMIN_PASSWORD` y al menos una cuenta OSAccess activa.
3. **Roles seed:** Root, Admin, Operator, Guest (para tests de protección).

## Solución de problemas

| Síntoma | Causa habitual |
|---------|----------------|
| `fetch failed` | API caída o reiniciando (hot-reload); reintentar tras health 200 |
| 503 login / tenant | OSAdmin caído o PostgreSQL inaccesible |
| 409 max buildings (5) | Usar `resolveBuildingForTests` o liberar edificios inactivos |
| 500 POST `/spaces` con `Date.now()` como code | `code` es `integer` PG — usar códigos &lt; 2^31 en tests |
| 404 en CRUD usuarios | Ruta core; usar `/v1/extensions/staff/users` o hotel |
| 404 en `.../staff/users/:id/password` | Usar `PUT /v1/users/:id/password` (core) |
| 400 `property extension should not exist` | Quitar `extension` del body en endpoints Staff |
| 400 al crear rol | Falta `rights: string[]` válidos del catálogo |
| 400 settings “should not exist” | Nombres de campo obsoletos; ver [RBAC-E2E.md § Settings](./RBAC-E2E.md#settings-v1settings) |
| 400 space-groups “id must be a number” | Bug DTO: `id` no debe ser obligatorio en body (ver hallazgos) |
| 400 `include=accessKeys` | Usar `include=keys` en access-credentials |
| 403 al asignar usuario a rol | No usar Root; crear usuario de prueba |
| 404 tras test “change floor/space” | Revertir entidad antes de borrar floor/space temporal |
| 403 update user con token propio | Falta `staff.users.update`; esperar 403 en test |
| Health test falla forma | Usar `response.body`, no `response.data` |
| Login 401 tras `npm run test:e2e` completo | `rbac-rights` pudo borrar root si la API no bloqueaba delete; restaurar tenant (ver abajo) |
| Muchos fallos tras deploy | Ejecutar migraciones tenant; revisar `TENANT_ID` |

### Restaurar tenant tras borrado accidental de root

Si `POST /v1/extensions/iam/auth/login` devuelve `User not found` para `ADMIN_EMAIL`:

1. Reinicia la API con el fix de protección root (`assertDeletableUserRole` + resolución por `roleId`).
2. Re-seed del tenant (dev): `POST /v1/extensions/root/tenant/initialize` con el body del tenant (ver Swagger / `root-initialize-tenant.dto.ts`).
3. Actualiza `ADMIN_PASSWORD` en `test/config.js` con la contraseña que devuelve el seed en logs de desarrollo.
4. Vuelve a ejecutar `npm run test:e2e:online-queues:live` o la suite completa.

Si el login **sí funciona** pero casi todo devuelve **403** (`Missing required rights`), el root quedó a medias en BD (`role_id` null y/o `deleted_at` set). Reparación rápida (local):

```bash
node test/scripts/repair-root-user.js
```

El script resuelve la BD del tenant vía OSAdmin (igual que runtime) y asigna rol `Root`, limpia `deleted_at` y activa el usuario.

**Hallazgos detallados:** [RBAC-E2E.md — Hallazgos y trampas frecuentes](./RBAC-E2E.md#hallazgos-y-trampas-frecuentes-e2e).

**Última pasada completa:** 29 archivos, 667 tests (`npm run test:e2e`).

## Tests Jest (no live)

```bash
npm run test:e2e:jest           # health + migrations in-process
npm run test:e2e:migrations     # alias migrations jest
```

## Enlaces

- [RBAC en API](../src/modules/core/iam/rights/README.md)
- [Access credentials](../src/modules/core/access/ACCESS-CREDENTIALS.md)
- [RBAC E2E](./RBAC-E2E.md)
- [README principal](../README.md)
