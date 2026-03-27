# OSAccess 2 - Authorization and Tenant Capabilities

## Objetivo

Separar claramente dos cosas que hoy están mezcladas o poco formalizadas:

1. permisos del usuario dentro del software
2. capacidades activas del tenant

Esto debe servir para:

- guards en endpoints de `extensions`
- validación de que un tenant puede usar una extensión
- validación de que un usuario autenticado tiene derecho a ejecutar una acción concreta

---

## Problema del modelo actual

Hoy `Role` tiene muchas columnas booleanas como:

- `staffMemberCreate`
- `staffMemberEdit`
- `hotelManagementCreate`
- `hotelManagementList`

Y además existe otro plano de validación a nivel de tenant mediante `extension_settings`.

El problema es que eso escala mal:

- cada nuevo permiso obliga a añadir columnas
- los roles quedan acoplados a verticales concretos
- cuesta versionar permisos
- cuesta reutilizar el mismo permiso en varios endpoints
- el `Role` acaba mezclando permisos de software y conceptos de producto

---

## Propuesta

Separar en dos subsistemas:

## 1. Software permissions

Permisos del usuario dentro del software.

Ejemplos:

- `staff.member.create`
- `staff.member.update`
- `hotel.reservation.create`
- `hotel.checkin.execute`
- `access.credential.issue`

## 2. Tenant capabilities

Capacidades activas del tenant.

Ejemplos:

- `hotel_management`
- `staff_management`
- `office_management`
- `mobile_keys`
- `pin_codes`
- `mifare_cards`

Regla:

- un usuario puede tener permiso de software para algo
- pero si el tenant no tiene activa la capacidad correspondiente, el endpoint no debe estar disponible

---

## Modelo recomendado

## Roles y permisos de software

Mantener:

- `roles`

Pero quitar:

- columnas booleanas de permisos por cada acción

Y sustituirlas por:

- `role_permissions`

## `role_permissions`

Campos recomendados:

- `id`
- `tenant_id`
- `role_id`
- `permission_key`
- `created_at`
- `deleted_at` nullable

Reglas:

- un rol tiene muchas permissions
- una permission se representa por una clave estable
- `permission_key` es parte del lenguaje de aplicación, no del dominio físico

## `permission_key`

Recomendación:

- usar claves string estables y legibles

Ejemplos:

- `staff.member.create`
- `staff.member.update`
- `staff.member.delete`
- `staff.member.list`
- `access.profile.create`
- `access.profile.update`
- `hotel.reservation.create`
- `hotel.reservation.list`
- `hotel.checkin.execute`
- `hotel.checkout.execute`
- `credential.issue`
- `credential.revoke`
- `audit.lock-record.list`

---

## Tenant capabilities

No las llamaría `rights`.

Las llamaría:

- `tenant_capabilities`

o si queréis algo más de producto:

- `tenant_features`

Mi recomendación:

- `tenant_capabilities`

porque expresa mejor que habilitan partes del sistema, no acciones de usuario.

## `tenant_capabilities`

Campos recomendados:

- `id`
- `tenant_id`
- `capability_key`
- `enabled_at`
- `disabled_at` nullable
- `settings` jsonb nullable
- `created_at`
- `updated_at`
- `deleted_at` nullable

Ejemplos de `capability_key`:

- `hotel_management`
- `staff_management`
- `office_management`
- `mobile_keys`
- `pin_codes`
- `mifare_cards`
- `lock_audit`

Reglas:

- el tenant puede activar una capacidad sin dar automáticamente permisos a ningún usuario
- un rol puede tener permisos relacionados con una capacidad que todavía no está activada
- para ejecutar una acción deben cumplirse ambas cosas:
  - capability activa en tenant
  - permission presente en el rol del usuario

---

## Guard chain recomendada

Para endpoints públicos de `extensions`, usaría este orden:

1. `AuthGuard`
2. `TenantSchemaGuard`
3. `TenantCapabilityGuard`
4. `RolePermissionGuard`
5. opcionalmente `ResourcePolicyGuard`

## Lectura

- `AuthGuard`
  - valida identidad

- `TenantSchemaGuard`
  - valida que la base del tenant está en versión compatible

- `TenantCapabilityGuard`
  - valida que el tenant puede usar esa extensión o capability

- `RolePermissionGuard`
  - valida que el usuario tiene el permiso de software requerido

- `ResourcePolicyGuard`
  - valida reglas más finas por recurso, si hacen falta

---

## Decorators recomendados

## Extension capability

Para controladores o grupos de endpoints:

- `@RequiresCapabilities('hotel_management')`

Ejemplo:

- todo `extensions/hotel-management` podría exigir `hotel_management`

## Software permissions

Para acciones concretas:

- `@RequiresPermissions('hotel.checkin.execute')`

Ejemplo:

- crear reserva
- hacer check-in
- listar aperturas
- editar member

---

## Cómo repartirlo por capa

## Core

El core no debería saber de guards HTTP.

Pero sí puede definir contratos o servicios como:

- `RolePermissionChecker`
- `TenantCapabilityChecker`

Si aportan valor fuera de HTTP.

## Extensions

Las `extensions` sí son el sitio correcto para:

- decorators
- guards
- mapeo entre endpoints y permissions/capabilities

Porque son la frontera pública.

---

## Recomendación sobre catálogo de permisos

Hay dos opciones válidas:

## Opción A - catálogo en código

Los permisos válidos se definen en código:

- enum
- constant map
- manifest por extension

Y `role_permissions.permission_key` guarda solo esas claves.

Ventajas:

- simple
- versionable con git
- fácil para guards

## Opción B - catálogo en base de datos

Tabla:

- `permissions_catalog`

con metadatos de cada permiso.

Ventajas:

- más administrable
- útil si queréis UI de administración más rica

Desventajas:

- más complejidad

## Mi recomendación

Para este proyecto:

- catálogo en código
- asignaciones en DB

Es decir:

- lista canónica de permisos en código
- `role_permissions` en DB

Eso os da escalabilidad sin sobrecomplicar.

---

## Recomendación sobre capacidades del tenant

Aquí sí veo útil la DB.

Porque:

- cambian por tenant
- pueden activarse/desactivarse comercialmente
- pueden llevar `settings`
- pueden reflejar licencias o configuración

Por tanto:

- capabilities en DB
- no hardcodeadas como simple enum cerrada, aunque sí con claves conocidas

---

## Qué haría con `extension_settings`

No la mantendría como tabla semántica principal.

La dividiría progresivamente en:

- `tenant_capabilities`
- `tenant_capability_settings` si hace falta granularidad extra

o en una versión simple:

- `tenant_capabilities` con `settings jsonb`

Eso os deja mejor preparados para:

- hotel
- staff
- office
- futuras verticales
- activación por licencia

---

## Ejemplo de uso

## Endpoint

`POST /extensions/hotel-management/check-in`

## Requisitos

- capability del tenant:
  - `hotel_management`
- permission del usuario:
  - `hotel.checkin.execute`

## Evaluación

1. el tenant tiene activa `hotel_management`
2. el usuario autenticado tiene `hotel.checkin.execute` en su rol
3. si ambos son true, se ejecuta el caso de uso

---

## Otro ejemplo

`GET /extensions/staff-management/members`

Requisitos:

- capability:
  - `staff_management`
- permission:
  - `staff.member.list`

---

## Recomendación final

La solución más limpia para este proyecto es:

- `Role` -> permisos del software
- `role_permissions` -> asignaciones por rol
- `tenant_capabilities` -> qué partes del producto tiene activas el tenant
- guards en `extensions` que exijan ambas cosas

Y evitar:

- booleans por permiso en `roles`
- usar `extension` como partición semántica del core
- mezclar capacidad comercial del tenant con autorización del usuario

