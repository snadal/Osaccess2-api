# Tests E2E — RBAC y roles

Documentación de las suites que validan **rights en roles**, enforcement HTTP y CRUD de roles bajo la extensión Staff.

## Comandos

```bash
# API en marcha (p. ej. npm run start:dev)
npm run test:rbac:unit    # Jest: catálogo, interceptor, root protection
npm run test:rbac:e2e     # node test/rbac-rights.test.js
node test/staff-roles.test.js
npm run test:e2e          # Todas las suites live (incluye rbac + staff-roles)
```

Variables: ver [`config.js`](./config.js) (`API_URL`, `TENANT_ID`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`).

## `rbac-rights.test.js`

Valida el modelo de autorización de punta a punta:

| Área | Qué comprueba |
|------|----------------|
| Privilegiados | Root/Admin bypass en mutaciones; Admin **no** en HTTP logs |
| Inmutabilidad | Root/Admin roles y usuario Root no editables/borrables |
| Roles custom | Viewer (solo list), Operator (list+create), wildcard `[*]` |
| Escalada | Viewer no puede ampliar rights de un rol |
| Recursos | Denegación 403 con mensaje `Missing required rights: …` |

**Cleanup:** usa [`helpers/e2e-cleanup.js`](./helpers/e2e-cleanup.js). Todo usuario/rol/edificio creado se registra con `track*` y se elimina en `finally` (usuarios admin reasignados antes de borrar si aplica).

## `staff-roles.test.js`

CRUD y validaciones de `/v1/extensions/staff/roles`:

- Create con `rights` y verificación en respuesta
- Update de nombre y de `rights`
- Nombre duplicado (409)
- Body sin `name`, sin `rights`, `rights` inválidos (400)
- 404 en id inexistente; 401 sin token
- Protección DELETE Root / PUT Admin (403)
- Smoke DELETE + GET 404
- **Cleanup final** de todos los roles registrados (no se dejan roles `StaffRole_*` en BD)

Rights de prueba: [`fixtures/e2e-role-rights.js`](./fixtures/e2e-role-rights.js).

## Helper `e2e-cleanup.js`

```javascript
const { createEntityRegistry } = require('./helpers/e2e-cleanup');

const registry = createEntityRegistry({ makeRequest, authHeaders });

registry.trackRole(roleId);
registry.trackUser(userId);
registry.trackBuilding(buildingId);

// al final del suite:
await registry.cleanup(adminToken, { reassignRoleId: fallbackRoleId });
```

Orden de borrado: buildings → reasignar usuarios admin → users → roles.

## Rutas HTTP en tests E2E

Muchos tests legacy apuntaban a rutas **core** deshabilitadas (`/v1/users`, `/v1/permissions`, …). La API expone operaciones de tenant vía **extensiones**:

| Legacy (404) | Usar en tests |
|--------------|----------------|
| `/v1/users` | `/v1/extensions/staff/users` o `/v1/extensions/hotel/users` |
| `/v1/permissions` | `/v1/extensions/staff/access-policies` |
| `/v1/access-schedulers` | `/v1/extensions/staff/access-schedulers` |
| `/v1/profiles` | `/v1/extensions/staff/access-profiles` |
| `/v1/extensions/staff/keys` | `/v1/extensions/staff/access-keys` |
| `/v1/users/me` | `/v1/extensions/iam/session` (`data.user`) |

Core que sigue activo: `/v1/roles`, `/v1/buildings`, `/v1/spaces`, `/v1/settings`, etc.

## Suites excluidas de `run-all.js`

| Archivo | Motivo |
|---------|--------|
| `incidence-reports.test.js` | Sin ruta HTTP pública equivalente en extensiones |

Pueden ejecutarse manualmente cuando se reactive el HTTP layer.

## Health check en tests

`makeRequest` devuelve `{ status, body, headers }`. Los tests deben leer **`response.body`**, no `response.data`.

Checks actuales en `/health`: `memory_heap`, `memory_rss`, `process` (sin `disk` en todos los entornos).

## Informes

`run-all.js` escribe reportes en `test/log/e2e-<timestamp>.txt` y espera hasta 30 s a que `/health` responda antes de lanzar suites.

**Estado de referencia (mayo 2026):** `run-all.js` — **28 suites**, **651 tests** en verde con API en `localhost:56220` y tenant de `config.js`.

## Hallazgos y trampas frecuentes (E2E)

Conocimiento acumulado al alinear tests con RBAC, extensiones Staff/Hotel y entidades renombradas.

### DTOs Staff — no enviar `extension`

Los endpoints Staff **fijan** la extensión en servidor (`STAFF`). Enviar `extension` en body produce **400** (`property extension should not exist`):

| Endpoint | Regla en tests |
|----------|----------------|
| `POST/PUT /v1/extensions/staff/users` | Sin `extension`; usuarios hotel → `/v1/extensions/hotel/users` |
| `POST /v1/extensions/staff/access-profiles` | Sin `extension` |
| `POST /v1/extensions/staff/access-schedulers` | Sin `extension` |

Validación negativa: enviar `extension` en staff y esperar **400**, no un enum inválido.

### Settings (`/v1/settings`)

**Singleton:** una sola fila activa por tenant (`is_active = true`, `deleted_at IS NULL`). `POST` solo si no existe → **409** en duplicado. Ver [`SETTINGS.md`](../src/modules/core/organization/settings/SETTINGS.md).

Tras renombrar *method* → *access credential* en la entidad, los tests deben usar los nombres del DTO/entity actuales, p. ej.:

| Obsoleto (tests legacy) | Usar |
|-------------------------|------|
| `hasPasscodeMethodExtension` | `hasPasscodeAccessCredentialExtension` |
| `hasMifareClassicCardMethodExtension` | `hasMifareClassicCardAccessCredentialExtension` |
| `ekeyMethodMovileAppIOSURL` | `ekeyAccessCredentialMovileAppIOSURL` |
| `mifareClassicCardMethodShowFullCardUid` | `mifareClassicCardAccessCredentialShowFullCardUid` |

Las URLs ekey deben ser URLs válidas (`@IsUrl`).

### `include` / relaciones TypeORM

El validador de `include` usa **nombres de propiedad** de la entidad, no alias de API legacy:

| Recurso | Incorrecto | Correcto |
|---------|------------|----------|
| `AccessCredential` | `include=accessKeys` | `include=keys` |
| `list-spaces` (nested) | join `lockSlots.access-keys` | join `lockSlots.keys` |

### Space groups — `id` en body

`POST/DELETE /v1/space-groups/:id/spaces` asigna `id` desde el path **después** de validar el body. El DTO debe tener `id` **opcional** (`@IsOptional()`); si es obligatorio en body → **400** *"id must be a number"*.

### Contraseña de usuario

- Ruta activa: `PUT /v1/users/:id/password` (`ChangeUserPasswordController`, permiso `staff.users.update`).
- Body: `{ currentPassword?, newPassword }`.
- **No** existe `/v1/extensions/staff/users/:id/password` (404).
- El test E2E usa token **admin** para cambiar contraseña del usuario creado.

### RBAC en tests de usuarios

Un usuario recién creado **sin** `staff.users.update` que hace `PUT .../staff/users/:id` con su propio JWT debe recibir **403** (comportamiento esperado), no 200.

### Roles — no usar Root en relaciones

`GET /v1/extensions/staff/users?limit=1` suele devolver **Root** (id=1). Asignarlo con `PUT /v1/roles/:id` + `userIds: [1]` → **403** (*root user cannot be updated*). Crear un usuario E2E dedicado en setup (ver `roles.test.js`).

### Facilities — cleanup en cascada

En tests que **mueven** un space/sub-space a otro floor/space y luego **borran** el contenedor temporal:

1. Tras el assert, **revertir** `floorId` / `spaceId` al valor original.
2. Después borrar floor/space temporal.

Si no, el DELETE en cascada deja el id principal inexistente y los PUT siguientes devuelven **404** (`spaces.test.js`, `subspaces.test.js`).

### Controladores HTTP core comentados

Varios módulos core tienen use-cases activos pero **sin** controller HTTP (usuarios, access-profiles, access-schedulers, change-password estuvo comentado y se reactivó para password). Operaciones de tenant vía extensiones; ver tabla de rutas arriba.
