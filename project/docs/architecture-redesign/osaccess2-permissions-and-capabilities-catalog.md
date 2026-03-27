# OSAccess 2 - Permissions and Capabilities Catalog

## Objetivo

Definir un catalogo inicial, escalable y operable de:

- `permission_keys`
- `capability_keys`

para las `extensions` del sistema.

Este catalogo sirve para:

- `RolePermissionGuard`
- `TenantCapabilityGuard`
- diseno de roles
- documentacion funcional
- mapeo entre endpoints actuales y lenguaje objetivo

---

## Principios

1. Las permissions expresan acciones de usuario dentro del software.
2. Las capabilities expresan partes del producto o capacidades tecnicas activas para un tenant.
3. Un endpoint de `extensions` puede requerir:
   - una capability
   - una permission
   - o ambas
4. El catalogo debe ser pequeno al principio y crecer por necesidad real.
5. No usar booleans por permission en `roles`.

---

## Convenciones

## `permission_key`

Formato recomendado:

- `area.resource.action`

Ejemplos:

- `staff.member.create`
- `hotel.checkin.execute`
- `facilities.gateway.pull`

Reglas:

- usar `dot notation`
- nombres en minusculas
- recursos en singular cuando representan una entidad
- usar acciones estables:
  - `create`
  - `read`
  - `list`
  - `update`
  - `delete`
  - `assign`
  - `issue`
  - `reissue`
  - `revoke`
  - `execute`
  - `pull`

## `capability_key`

Formato recomendado:

- `snake_case`

Ejemplos:

- `hotel_management`
- `staff_management`
- `mobile_keys`

Reglas:

- representa capacidad de producto o tecnica activa en un tenant
- no representa permiso de usuario

---

## Capability taxonomy propuesta

Propongo separar las capabilities en 3 grupos:

## 1. Verticales de producto

- `hotel_management`
- `staff_management`
- `office_management`
- `facilities_management`

## 2. Capacidades de acceso

- `mobile_keys`
- `pin_codes`
- `mifare_cards`
- `lock_audit`

## 3. Capacidades operativas

- `queue_monitoring`
- `debug_tools`
- `gateway_sync`
- `communications_management`

## Regla

Normalmente:

- una extension requiere una capability vertical
- algunas acciones ademas requieren una capability tecnica

Ejemplo:

- `hotel.checkin.execute`
  - requiere `hotel_management`
- `hotel.credential.issue`
  - requiere `hotel_management`
  - y ademas una capability tecnica compatible con el tipo emitido:
    - `mobile_keys`
    - `pin_codes`
    - `mifare_cards`

---

## Capability keys recomendadas para lanzamiento

## Minimo de producto

- `hotel_management`
- `staff_management`
- `facilities_management`

## Minimo tecnico

- `mobile_keys`
- `pin_codes`
- `mifare_cards`
- `lock_audit`

## Minimo operacional

- `queue_monitoring`

## Dejar fuera del primer corte si no es imprescindible

- `office_management`
- `debug_tools`
- `gateway_sync`

Estos pueden existir en el catalogo, pero no hace falta activarlos ni soportarlos plenamente en la primera ola si no son prioridad de lanzamiento.

---

## Permission keys propuestos

## Publicos o especiales

Estos endpoints no dependen de un rol normal de usuario:

- `auth.login`
- `health.read`
- `omnilock.webhook.receive`

## Nota

- `auth.login` normalmente no requiere `RolePermissionGuard`
- `health.read` no requiere `RolePermissionGuard`
- `omnilock.webhook.receive` debe protegerse por firma o secreto, no por rol

---

## Sesion

- `session.read`

## Nota

Si decidis que cualquier usuario autenticado puede ver su propia sesion, esta permission puede omitirse.

---

## Hotel management

Capability base requerida:

- `hotel_management`

### Guests

- `hotel.guest.create`
- `hotel.guest.read`
- `hotel.guest.list`
- `hotel.guest.update`
- `hotel.guest.delete`

### Reservations

- `hotel.reservation.create`
- `hotel.reservation.read`
- `hotel.reservation.list`
- `hotel.reservation.update`
- `hotel.reservation.delete`

### Stay flow

- `hotel.checkin.execute`
- `hotel.checkout.execute`

### Credentials

- `hotel.credential.issue`
- `hotel.credential.read`
- `hotel.credential.list`
- `hotel.credential.update`
- `hotel.credential.reissue`
- `hotel.credential.revoke`

---

## Staff management

Capability base requerida:

- `staff_management`

### Members

- `staff.member.create`
- `staff.member.read`
- `staff.member.list`
- `staff.member.update`
- `staff.member.delete`

### Accesses

- `staff.access.create`
- `staff.access.read`
- `staff.access.list`
- `staff.access.update`
- `staff.access.revoke`

### Access profiles

- `staff.access-profile.create`
- `staff.access-profile.read`
- `staff.access-profile.list`
- `staff.access-profile.update`
- `staff.access-profile.delete`

### Roles

- `staff.role.create`
- `staff.role.read`
- `staff.role.list`
- `staff.role.update`
- `staff.role.delete`
- `staff.role.permissions.replace`

### Access schedules

Horarios reutilizables que limitan los dias y horas en los que una credencial
puede abrir.

- `staff.access-schedule.create`
- `staff.access-schedule.read`
- `staff.access-schedule.list`
- `staff.access-schedule.update`
- `staff.access-schedule.delete`

### Credentials

- `staff.credential.issue`
- `staff.credential.read`
- `staff.credential.list`
- `staff.credential.update`
- `staff.credential.reissue`
- `staff.credential.revoke`

---

## Office management

Capability base requerida:

- `office_management`

### Persons

- `office.person.create`
- `office.person.read`
- `office.person.list`
- `office.person.update`
- `office.person.delete`

### Accesses

- `office.access.assign`
- `office.access.read`
- `office.access.list`
- `office.access.update`
- `office.access.revoke`

### Access profiles

- `office.access-profile.create`
- `office.access-profile.read`
- `office.access-profile.list`
- `office.access-profile.update`
- `office.access-profile.delete`

### Credentials

- `office.credential.issue`
- `office.credential.read`
- `office.credential.list`
- `office.credential.reissue`
- `office.credential.revoke`

---

## Facilities management

Capability base requerida:

- `facilities_management`

### Infrastructure

- `facilities.infrastructure.read`

### Devices

- `facilities.device.list`

### Card readers

- `facilities.card-reader.create`
- `facilities.card-reader.read`
- `facilities.card-reader.list`
- `facilities.card-reader.update`
- `facilities.card-reader.delete`
- `facilities.card-reader.test`

### Gateways

- `facilities.gateway.pull`

---

## Monitoring

Capability base requerida:

- `queue_monitoring`

### Queues

- `monitoring.queue.list`

### Provisioning

- `monitoring.provisioning-task.list`
- `monitoring.credential-grant.list`

---

## Debug tools

Capability base requerida:

- `debug_tools`

### HTTP logs

- `debug.http-log.list`
- `debug.http-log.daily-stats`

### Incident reports

- `debug.incident-report.list`
- `debug.incident-report.read`
- `debug.incident-report.acknowledge`
- `debug.incident-report.resolve`

---

## Communications management

Capability base requerida:

- `communications_management`

### Email templates

- `communications.email-template.read`
- `communications.email-template.list`
- `communications.email-template.update`
- `communications.email-template.preview`

---

## Audit

Capability base requerida:

- `lock_audit`

### Opening records

- `audit.opening.list`
- `audit.opening.read`

## Nota

Esto cubre el concepto que hoy parece representado por `openingList`.

---

## Platform / internal

Estas permissions no deberian darse a usuarios normales de tenant.

- `platform.tenant.initialize`
- `platform.monitoring.read`
- `platform.debug.read`

---

## Matriz capability -> permissions

## `hotel_management`

Habilita:

- `hotel.guest.*`
- `hotel.reservation.*`
- `hotel.checkin.execute`
- `hotel.checkout.execute`
- `hotel.credential.*`

## `staff_management`

Habilita:

- `staff.member.*`
- `staff.access.*`
- `staff.access-profile.*`
- `staff.role.*`
- `staff.access-schedule.*`
- `staff.credential.*`

## `facilities_management`

Habilita:

- `facilities.infrastructure.read`
- `facilities.device.list`
- `facilities.card-reader.*`
- `facilities.gateway.pull`

## `lock_audit`

Habilita:

- `audit.opening.*`

## `queue_monitoring`

Habilita:

- `monitoring.queue.*`
- `monitoring.provisioning-task.*`
- `monitoring.credential-grant.*`

## `debug_tools`

Habilita:

- `debug.http-log.*`
- `debug.incident-report.*`

## `communications_management`

Habilita:

- `communications.email-template.*`

## Capabilities tecnicas complementarias

No desbloquean endpoints enteros por si solas, pero si operaciones concretas:

- `mobile_keys`
- `pin_codes`
- `mifare_cards`

Ejemplo:

- `hotel.credential.issue`
  - requiere permission
  - requiere `hotel_management`
  - y requiere la capability tecnica correspondiente al tipo de credencial solicitado

---

## Catalogo minimo recomendado para lanzamiento

Si quereis salir sin sobredisenar, yo empezaria con este minimo:

## Capabilities

- `hotel_management`
- `staff_management`
- `facilities_management`
- `mobile_keys`
- `pin_codes`
- `mifare_cards`
- `lock_audit`

## Permissions hotel

- `hotel.guest.create`
- `hotel.guest.read`
- `hotel.guest.list`
- `hotel.guest.update`
- `hotel.reservation.create`
- `hotel.reservation.read`
- `hotel.reservation.list`
- `hotel.reservation.update`
- `hotel.checkin.execute`
- `hotel.checkout.execute`
- `hotel.credential.issue`
- `hotel.credential.list`
- `hotel.credential.revoke`

## Permissions staff

- `staff.member.create`
- `staff.member.read`
- `staff.member.list`
- `staff.member.update`
- `staff.member.delete`
- `staff.access.create`
- `staff.access.read`
- `staff.access.list`
- `staff.access.update`
- `staff.access.revoke`
- `staff.access-profile.create`
- `staff.access-profile.read`
- `staff.access-profile.list`
- `staff.access-profile.update`
- `staff.access-profile.delete`
- `staff.role.create`
- `staff.role.read`
- `staff.role.list`
- `staff.role.update`
- `staff.role.delete`
- `staff.role.permissions.replace`
- `staff.credential.issue`
- `staff.credential.list`
- `staff.credential.revoke`

## Permissions facilities / audit

- `facilities.infrastructure.read`
- `facilities.device.list`
- `facilities.card-reader.create`
- `facilities.card-reader.read`
- `facilities.card-reader.list`
- `facilities.card-reader.update`
- `facilities.card-reader.delete`
- `facilities.card-reader.test`
- `facilities.gateway.pull`
- `audit.opening.list`
- `audit.opening.read`

---

## Roles base propuestos

## Hotel receptionist

Capabilities esperadas del tenant:

- `hotel_management`
- una o mas de:
  - `mobile_keys`
  - `pin_codes`
  - `mifare_cards`

Permissions:

- `hotel.guest.create`
- `hotel.guest.read`
- `hotel.guest.list`
- `hotel.guest.update`
- `hotel.reservation.create`
- `hotel.reservation.read`
- `hotel.reservation.list`
- `hotel.reservation.update`
- `hotel.checkin.execute`
- `hotel.checkout.execute`
- `hotel.credential.issue`
- `hotel.credential.list`
- `hotel.credential.revoke`

## Hotel manager

Permissions:

- todas las de `Hotel receptionist`
- `hotel.guest.delete`
- `hotel.reservation.delete`

## Staff supervisor

Capabilities esperadas del tenant:

- `staff_management`

Permissions:

- `staff.member.*`
- `staff.access.*`
- `staff.access-profile.*`
- `staff.credential.issue`
- `staff.credential.list`
- `staff.credential.revoke`

## Staff admin

Permissions:

- todas las de `Staff supervisor`
- `staff.role.*`
- `staff.role.permissions.replace`
- `staff.access-schedule.*`

## Facilities operator

Capabilities esperadas del tenant:

- `facilities_management`

Permissions:

- `facilities.infrastructure.read`
- `facilities.device.list`
- `facilities.card-reader.create`
- `facilities.card-reader.read`
- `facilities.card-reader.list`
- `facilities.card-reader.update`
- `facilities.card-reader.delete`
- `facilities.card-reader.test`
- `facilities.gateway.pull`

## Audit viewer

Capabilities esperadas del tenant:

- `lock_audit`

Permissions:

- `audit.opening.list`
- `audit.opening.read`

## Support operator

Capabilities esperadas del tenant:

- `debug_tools`

Permissions:

- `debug.http-log.list`
- `debug.http-log.daily-stats`
- `debug.incident-report.list`
- `debug.incident-report.read`
- `debug.incident-report.acknowledge`
- `debug.incident-report.resolve`

---

## Mapeo desde endpoints actuales

Este bloque ayuda a migrar desde los endpoints actuales al lenguaje objetivo.

## Hotel

### `users`

- `POST /extensions/hotel-management/users`
  - `hotel.guest.create`
- `GET /extensions/hotel-management/users/:id`
  - `hotel.guest.read`
- `GET /extensions/hotel-management/users`
  - `hotel.guest.list`
- `PATCH /extensions/hotel-management/users/:id`
  - `hotel.guest.update`
- `DELETE /extensions/hotel-management/users/:id`
  - `hotel.guest.delete`

### `permissions`

- `POST /extensions/hotel-management/permissions`
  - `hotel.reservation.create`
- `GET /extensions/hotel-management/permissions/:id`
  - `hotel.reservation.read`
- `GET /extensions/hotel-management/permissions`
  - `hotel.reservation.list`
- `PATCH /extensions/hotel-management/permissions/:id`
  - `hotel.reservation.update`
- `DELETE /extensions/hotel-management/permissions/:id`
  - `hotel.reservation.delete`

### `methods`, `keys`, `generate-credentials`, `check-in`

- `POST /extensions/hotel-management/check-in`
  - `hotel.checkin.execute`
- `POST /extensions/hotel-management/users/:id/generate-credentials`
  - `hotel.credential.issue`
- endpoints legacy de `methods` y `keys`
  - mapear progresivamente a `hotel.credential.*`

## Staff

### `users`

- `POST /extensions/staff-management/users`
  - `staff.member.create`
- `GET /extensions/staff-management/users/:id`
  - `staff.member.read`
- `GET /extensions/staff-management/users`
  - `staff.member.list`
- `PATCH /extensions/staff-management/users/:id`
  - `staff.member.update`
- `DELETE /extensions/staff-management/users/:id`
  - `staff.member.delete`

### `permissions`

- `POST /extensions/staff-management/permissions`
  - `staff.access.create`
- `GET /extensions/staff-management/permissions/:id`
  - `staff.access.read`
- `GET /extensions/staff-management/permissions`
  - `staff.access.list`
- `PATCH /extensions/staff-management/permissions/:id`
  - `staff.access.update`
- `DELETE /extensions/staff-management/permissions/:id`
  - `staff.access.revoke`

### `profiles`

- `POST /extensions/staff-management/profiles`
  - `staff.access-profile.create`
- `GET /extensions/staff-management/profiles/:id`
  - `staff.access-profile.read`
- `GET /extensions/staff-management/profiles`
  - `staff.access-profile.list`
- `PATCH /extensions/staff-management/profiles/:id`
  - `staff.access-profile.update`
- `DELETE /extensions/staff-management/profiles/:id`
  - `staff.access-profile.delete`

### `roles`

- `POST /extensions/staff-management/roles`
  - `staff.role.create`
- `GET /extensions/staff-management/roles/:id`
  - `staff.role.read`
- `GET /extensions/staff-management/roles`
  - `staff.role.list`
- `PATCH /extensions/staff-management/roles/:id`
  - `staff.role.update`
- `DELETE /extensions/staff-management/roles/:id`
  - `staff.role.delete`

### `access-schedules`

- `POST /extensions/staff-management/access-schedules`
  - `staff.access-schedule.create`
- `GET /extensions/staff-management/access-schedules/:id`
  - `staff.access-schedule.read`
- `GET /extensions/staff-management/access-schedules`
  - `staff.access-schedule.list`
- `PATCH /extensions/staff-management/access-schedules/:id`
  - `staff.access-schedule.update`
- `DELETE /extensions/staff-management/access-schedules/:id`
  - `staff.access-schedule.delete`

### `methods`, `keys`, `generate-credentials`

- `POST /extensions/staff-management/users/:id/generate-credentials`
  - `staff.credential.issue`
- endpoints legacy de `methods` y `keys`
  - mapear progresivamente a `staff.credential.*`

## Facilities

- `GET /extensions/facilities-management/infrastructure`
  - `facilities.infrastructure.read`
- `GET /extensions/facilities-management/devices`
  - `facilities.device.list`
- `POST /extensions/facilities-management/devices/pull-gateways`
  - `facilities.gateway.pull`

## Monitoring

- `GET /extensions/monitoring/queues/keys`
  - `monitoring.queue.list`

## Debug

- `GET /extensions/debug-tools/http-logs`
  - `debug.http-log.list`
- `GET /extensions/debug-tools/http-logs/daily-stats`
  - `debug.http-log.daily-stats`

---

## Decorators recomendados

## Requerir capability

```ts
@RequiresCapabilities('hotel_management')
```

## Requerir permission

```ts
@RequiresPermissions('hotel.checkin.execute')
```

## Varias permissions

Si un endpoint necesita varias:

```ts
@RequiresPermissionsAll(
  'staff.member.update',
  'staff.access.update',
)
```

O si basta con una de varias:

```ts
@RequiresPermissionsAny(
  'hotel.credential.issue',
  'hotel.checkin.execute',
)
```

---

## Recomendacion final

Mi propuesta final para este proyecto es:

- capabilities en DB
- catalogo de permissions en codigo
- asignaciones en `role_permissions`
- set minimo de lanzamiento pequeno pero util
- roles base predefinidos para hotel, staff, facilities y auditoria
- guards unicamente en `extensions`

Y mantendria este catalogo como fuente canonica inicial para la migracion de roles actuales.
