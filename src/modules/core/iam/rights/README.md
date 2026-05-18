# IAM Rights (RBAC)

Control de acceso basado en **permisos granulares** almacenados en `role.rights` (JSONB). Los endpoints de mutación (y algunos de lectura sensibles) declaran el permiso requerido con `@RequireRights('dominio.recurso.acción')`.

## Catálogo

- **Fuente de verdad:** `rights-catalog.ts`
- Claves cerradas: `RIGHT_KEYS`, validadas en DTOs con `@IsValidRights()`
- Formato: `dominio.recurso.acción` (p. ej. `staff.users.create`, `facilities.lockSlots.list`)
- Wildcards en runtime: `staff.users.*`, `[*]` (vía `expandRights()`)

Grupos UI / documentación: `RIGHTS_CATALOG_GROUPS`.

### Presets de seed

| Rol (nombre) | Comportamiento |
|--------------|----------------|
| **Root** | Bypass total salvo reglas root-only |
| **Admin** | Bypass IAM (equivalente a acceso completo en UI) |
| **Operator** | `OPERATOR_PRESET_RIGHTS`: `list` + `create` + `dashboard.view` |
| **Guest** | Solo lecturas básicas en seed |

Constantes en `src/lib/constants/roles.constants.ts`.

## Enforcement

Orden de interceptores en `auth.module.ts` (relevante):

1. Tenant
2. User (carga `req.user` + `role` desde BD)
3. **Rights** (`RightsEnforcementInterceptor`)

`RightsGuard` está deprecado; no registrarlo como provider.

### Bypass privilegiado

`iam-privileged-role.ts` — roles **Root** y **Admin** omiten comprobación de `rights` en el interceptor.

Excepción: permisos **root-only** (`ROOT_ONLY_RIGHT_KEYS` en catálogo), p. ej. `observability.httpLogs.*`. Solo el rol **Root** puede usarlos; Admin con `[*]` **no** accede a HTTP logs.

### Protección de roles/usuarios de sistema

`iam-root-protection.ts`:

- Roles **Root** / **Admin**: no actualizar ni borrar vía API staff
- Usuario **Root**: no actualizar ni borrar
- Usuario con rol **Admin**: no borrar

## API — Roles

### Core (`/v1/roles`)

Use-cases activos; controladores HTTP del core pueden estar comentados en `roles.module.ts`. Uso principal vía extensión Staff.

### Staff (`/v1/extensions/staff/roles`)

| Método | Ruta | Permiso típico |
|--------|------|----------------|
| GET | `/v1/extensions/staff/roles` | `staff.roles.list` |
| GET | `/v1/extensions/staff/roles/:id` | `staff.roles.list` |
| POST | `/v1/extensions/staff/roles` | `staff.roles.create` |
| PUT | `/v1/extensions/staff/roles/:id` | `staff.roles.update` |
| DELETE | `/v1/extensions/staff/roles/:id` | `staff.roles.delete` |

**Create / Update body (obligatorio en create):**

```json
{
  "name": "Recepción",
  "rights": ["dashboard.view", "staff.users.list", "staff.users.create"]
}
```

`StaffCreateRoleDto` exige `rights: string[]` válidos según catálogo.

## Sesión

`GET /v1/extensions/iam/session` devuelve `user`, `tenant`, `settings` y el rol con `rights` para el front (`osaccess2-web`: hook `useRights`).

## Tests

| Tipo | Comando |
|------|---------|
| Unitarios RBAC | `npm run test:rbac:unit` |
| E2E RBAC + roles staff | `npm run test:rbac:e2e`, `node test/staff-roles.test.js` |
| Guía E2E | [`../../../../test/RBAC-E2E.md`](../../../../test/RBAC-E2E.md) |

## Usuarios — Staff vs core

| Operación | Ruta HTTP | Notas |
|-----------|-----------|--------|
| CRUD staff | `/v1/extensions/staff/users` | DTO **sin** campo `extension` (fijado a STAFF) |
| CRUD hotel | `/v1/extensions/hotel/users` | Sin `extension` en body |
| Cambiar contraseña | `PUT /v1/users/:id/password` | `@RequireRights('staff.users.update')`; body `{ currentPassword?, newPassword }` |
| Core users controllers | Comentados en `users.module.ts` | Use-cases exportados; HTTP vía extensiones |

Un usuario autenticado **sin** `staff.users.update` recibe **403** al intentar `PUT .../staff/users/:id` aunque sea su propio id.

## Frontend

Catálogo espejo y visibilidad por extensiones activas en `osaccess2-web` (`rights-catalog-visibility`, editor de roles). Mantener alineación manual con `RIGHT_KEYS` del API hasta existir paquete compartido.

## E2E y mantenimiento

- Guía de suites RBAC: [`test/RBAC-E2E.md`](../../../../test/RBAC-E2E.md)
- Trampas frecuentes (extension en body, includes, settings field names): misma guía, sección *Hallazgos*
