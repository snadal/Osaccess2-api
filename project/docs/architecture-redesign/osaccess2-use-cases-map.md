# OSAccess 2 - Use Cases Map

## Objetivo

Definir los casos de uso exactos del:

- `core`
- `extensions`

Y aclarar cómo una extensión proyecta entidades del core con lenguaje de producto.

Ejemplo:

- `User` en core
- `StaffMember` o `Guest` en una extensión

---

## Principio rector

## Core

El core expone capacidades atómicas, reutilizables y estables del dominio.

El core no debe hablar en términos de:

- `check-in`
- `reservation`
- `member`
- `guest`

cuando esos términos son propios de un vertical o de UX.

## Extensions

Las `extensions`:

- renombran conceptos del core
- componen varios casos de uso del core
- añaden restricciones por vertical
- exponen endpoints HTTP públicos

---

## Regla de proyección de entidades

## `User` en core

`User` sigue siendo la entidad de identidad base.

## Proyección en extensión

Una extensión puede presentar un `User` como:

- `StaffMember`
- `Guest`
- `OfficePerson`

sin crear otra entidad de base de datos.

## Cómo distinguirlos

Mi propuesta actual es:

- usar `users.kind`

Ejemplos:

- `GUEST`
- `STAFF`
- `RESIDENT`
- `SERVICE`
- `EMPLOYEE`

## Regla práctica

- `staff-management/list-members`
  - lista `User` filtrados por `kind`
- `hotel-management/list-guests`
  - lista `User` filtrados por `kind = GUEST`

## Importante

No recomiendo volver a meter:

- `extension = STAFF_MANAGEMENT`

dentro de `users`

porque eso vuelve a contaminar el core con el canal o vertical.

## Nota

Si en el futuro realmente necesitáis que un mismo `User` pueda pertenecer a múltiples personae simultáneas con fuerza de modelo, se podría evolucionar a:

- `user_personas`

pero no lo introduciría ahora salvo necesidad real.

---

## Core use cases

## Tenant management

### `tenants`

- `get-tenant`
- `update-tenant`
- `initialize-tenant-schema`
- `get-tenant-capabilities`
- `enable-tenant-capability`
- `disable-tenant-capability`

### Responsabilidad

- estado general del tenant
- bootstrap
- capabilities activas
- compatibilidad de esquema

---

## Identity and access

## `roles`

- `create-role`
- `update-role`
- `get-role`
- `list-roles`
- `delete-role`
- `replace-role-permissions`
- `get-role-permissions`

### Responsabilidad

- crear y mantener roles de software
- asignar catálogo de permissions a cada rol

## `users`

- `create-user`
- `update-user`
- `get-user`
- `list-users`
- `delete-user`
- `assign-role-to-user`
- `assign-access-profile-to-user`

### Recomendación de filtros de `list-users`

- `kinds[]`
- `roleId`
- `accessProfileId`
- `search`
- `page`

Esto permite que las extensiones proyecten fácilmente:

- members
- guests
- people

## `access-profiles`

- `create-access-profile`
- `update-access-profile`
- `get-access-profile`
- `list-access-profiles`
- `delete-access-profile`
- `replace-access-profile-scopes`
- `resolve-access-profile-scopes`

## `access-schedules`

- `create-access-schedule`
- `update-access-schedule`
- `get-access-schedule`
- `list-access-schedules`
- `delete-access-schedule`
- `replace-access-schedule-windows`
- `validate-access-schedule`

## `accesses`

- `create-access`
- `update-access`
- `get-access`
- `list-accesses`
- `invalidate-access`
- `activate-access`
- `expire-access`
- `copy-access-profile-scopes-to-access`
- `copy-access-profile-schedule-to-access`

## `access-scopes`

- `replace-access-scopes`
- `normalize-access-scopes`
- `resolve-access-scopes-to-lock-slots`
- `validate-access-scopes`

## `credentials`

- `request-credential`
- `issue-credential`
- `get-credential`
- `list-credentials`
- `invalidate-credential`
- `reissue-credential`

## `credential-grants`

- `plan-credential-grants`
- `create-credential-grants-from-access`
- `get-credential-grant`
- `list-credential-grants`
- `mark-credential-grant-synced`
- `mark-credential-grant-failed`
- `request-credential-grant-invalidation`

## `provisioning-tasks`

- `schedule-provisioning-task`
- `lease-provisioning-task`
- `mark-provisioning-task-completed`
- `mark-provisioning-task-failed`
- `retry-provisioning-task`
- `cancel-provisioning-task`
- `list-provisioning-tasks`

## `lock-slot-records`

- `ingest-lock-slot-record`
- `get-lock-slot-record`
- `list-lock-slot-records`

---

## Physical infrastructure

## `buildings`

- `create-building`
- `update-building`
- `get-building`
- `list-buildings`
- `delete-building`

## `floors`

- `create-floor`
- `update-floor`
- `get-floor`
- `list-floors`
- `delete-floor`

## `spaces`

- `create-space`
- `update-space`
- `get-space`
- `list-spaces`
- `delete-space`

## `sub-spaces`

- `create-sub-space`
- `update-sub-space`
- `get-sub-space`
- `list-sub-spaces`
- `delete-sub-space`

## `lock-slots`

- `create-lock-slot`
- `update-lock-slot`
- `get-lock-slot`
- `list-lock-slots`
- `delete-lock-slot`

## `locks`

- `register-lock`
- `replace-lock`
- `update-lock`
- `get-lock`
- `list-locks`

## `card-readers`

- `create-card-reader`
- `update-card-reader`
- `get-card-reader`
- `list-card-readers`
- `delete-card-reader`
- `mark-default-card-reader`
- `test-card-reader-connection`

### Responsabilidad

- gestionar grabadores o controladores RFID
- almacenar `host` y `port` del API que los controla
- permitir que otros flujos de emision los usen como infraestructura

---

## Operations and support

## `incident-reports`

Recomendacion de naming:

- evolucionar desde `incidence-reports` a `incident-reports`

Use cases:

- `report-client-incident`
- `get-incident-report`
- `list-incident-reports`
- `acknowledge-incident-report`
- `resolve-incident-report`

### Responsabilidad

- recoger errores mostrados en frontend
- agregarlos para depuracion y SAT
- no pertenece al dominio principal de acceso fisico

## `http-logs`

Use cases:

- `create-http-log`
- `get-http-log`
- `list-http-logs`
- `get-http-log-daily-stats`

### Responsabilidad

- observabilidad HTTP inbound y outbound
- trazabilidad tecnica

## `email-templates`

Use cases:

- `create-email-template`
- `update-email-template`
- `get-email-template`
- `list-email-templates`
- `delete-email-template`
- `render-email-template`
- `sync-default-email-templates`

### Responsabilidad

- gestionar plantillas enviadas para pin codes, mobile keys, API keys y otros mensajes operativos
- permitir override tenant-local sobre templates por defecto

---

## Extension use cases

## `auth`

- `login`
- `get-session`

## Regla

- no requiere `RolePermissionGuard` para `login`
- `get-session` normalmente solo requiere autenticación

---

## `hotel-management`

Capability:

- `hotel_management`

## Proyección principal

- `Guest` = `User(kind = GUEST)`
- `Reservation` = vista/composición sobre `Access`

## Use cases exactos

### Guests

- `hotel-create-guest`
  - compone `create-user`
- `hotel-update-guest`
  - compone `update-user`
- `hotel-get-guest`
  - compone `get-user`
- `hotel-list-guests`
  - compone `list-users(kinds = [GUEST])`
- `hotel-delete-guest`
  - compone `delete-user`

### Reservations

- `hotel-create-reservation`
  - compone `create-access`
  - `kind = GUEST`
  - restringe scopes según política hotel
- `hotel-update-reservation`
  - compone `update-access`
- `hotel-get-reservation`
  - compone `get-access`
- `hotel-list-reservations`
  - compone `list-accesses`
- `hotel-delete-reservation`
  - compone `invalidate-access` o `delete` lógico según criterio

### Stay flow

- `hotel-check-in`
  - compone:
    - `create-user` o `get-user`
    - `create-access` o `activate-access`
    - `request-credential`
    - `issue-credential`
- `hotel-check-out`
  - compone:
    - `invalidate-credential`
    - `invalidate-access`

### Credentials

- `hotel-issue-guest-credential`
  - compone `request-credential` + `issue-credential`
- `hotel-reissue-guest-credential`
  - compone `reissue-credential`
- `hotel-revoke-guest-credential`
  - compone `invalidate-credential`
- `hotel-list-guest-credentials`
  - compone `list-credentials`

## Restricciones de extensión

- normalmente `Guest` usa scopes concretos o resolubles
- evitar `BUILDING` y `FLOOR` por defecto para huésped
- `check-in` es un flujo hotelero, no un caso del core

---

## `staff-management`

Capability:

- `staff_management`

## Proyección principal

- `StaffMember` = `User(kind in [STAFF, EMPLOYEE, SERVICE])`

## Use cases exactos

### Members

- `staff-create-member`
  - compone `create-user`
- `staff-update-member`
  - compone `update-user`
- `staff-get-member`
  - compone `get-user`
- `staff-list-members`
  - compone `list-users(kinds = [STAFF, EMPLOYEE, SERVICE])`
- `staff-delete-member`
  - compone `delete-user`

### Accesses

- `staff-create-member-access`
  - compone `create-access`
- `staff-update-member-access`
  - compone `update-access`
- `staff-get-member-access`
  - compone `get-access`
- `staff-list-member-accesses`
  - compone `list-accesses`
- `staff-revoke-member-access`
  - compone `invalidate-access`

### Access profiles

- `staff-create-access-profile`
  - compone `create-access-profile`
- `staff-update-access-profile`
  - compone `update-access-profile`
- `staff-get-access-profile`
  - compone `get-access-profile`
- `staff-list-access-profiles`
  - compone `list-access-profiles`
- `staff-delete-access-profile`
  - compone `delete-access-profile`

### Access schedules

- `staff-create-access-schedule`
  - compone `create-access-schedule`
- `staff-update-access-schedule`
  - compone `update-access-schedule`
- `staff-get-access-schedule`
  - compone `get-access-schedule`
- `staff-list-access-schedules`
  - compone `list-access-schedules`
- `staff-delete-access-schedule`
  - compone `delete-access-schedule`

### Roles

- `staff-create-role`
  - compone `create-role`
- `staff-update-role`
  - compone `update-role`
- `staff-get-role`
  - compone `get-role`
- `staff-list-roles`
  - compone `list-roles`
- `staff-delete-role`
  - compone `delete-role`
- `staff-replace-role-permissions`
  - compone `replace-role-permissions`

### Credentials

- `staff-issue-member-credential`
  - compone `request-credential` + `issue-credential`
- `staff-reissue-member-credential`
  - compone `reissue-credential`
- `staff-revoke-member-credential`
  - compone `invalidate-credential`
- `staff-list-member-credentials`
  - compone `list-credentials`

### Assignment flows

- `staff-assign-role-to-member`
  - compone `assign-role-to-user`
- `staff-assign-access-profile-to-member`
  - compone `assign-access-profile-to-user`
- `staff-assign-access-schedule-to-member-access`
  - compone `update-access`

## Restricciones de extensión

- puede usar scopes amplios:
  - `BUILDING`
  - `FLOOR`
  - `SPACE`
  - `LOCK_SLOT`
- no existe concepto de `check-in`
- puede asignar restricciones horarias de apertura mediante `AccessSchedule`

---

## `office-management`

Capability:

- `office_management`

## Proyección principal

- `OfficePerson` = `User(kind in [EMPLOYEE, SERVICE, RESIDENT])` según la política que decidáis

## Use cases exactos

- `office-register-person`
  - compone `create-user`
- `office-update-person`
  - compone `update-user`
- `office-get-person`
  - compone `get-user`
- `office-list-people`
  - compone `list-users`
- `office-delete-person`
  - compone `delete-user`
- `office-assign-person-access`
  - compone `create-access`
- `office-update-person-access`
  - compone `update-access`
- `office-revoke-person-access`
  - compone `invalidate-access`
- `office-issue-person-credential`
  - compone `request-credential` + `issue-credential`
- `office-revoke-person-credential`
  - compone `invalidate-credential`

---

## `facilities-management`

Capability:

- `facilities_management`

## Use cases exactos

- `facilities-list-infrastructure`
  - compone `list-buildings`, `list-floors`, `list-spaces`, `list-lock-slots` según necesidad
- `facilities-list-devices`
  - compone `list-locks`
- `facilities-list-card-readers`
  - compone `list-card-readers`
- `facilities-create-card-reader`
  - compone `create-card-reader`
- `facilities-update-card-reader`
  - compone `update-card-reader`
- `facilities-delete-card-reader`
  - compone `delete-card-reader`
- `facilities-test-card-reader`
  - compone `test-card-reader-connection`
- `facilities-pull-gateways`
  - compone integración externa + actualización del inventario

---

## `monitoring`

Capability:

- `queue_monitoring`

## Use cases exactos

- `monitoring-list-provisioning-tasks`
  - compone `list-provisioning-tasks`
- `monitoring-list-credential-grants`
  - compone `list-credential-grants`

---

## `debug-tools`

Capability:

- `debug_tools`

## Use cases exactos

- `debug-list-http-logs`
- `debug-get-http-log-daily-stats`
- `debug-list-incident-reports`
- `debug-get-incident-report`
- `debug-acknowledge-incident-report`
- `debug-resolve-incident-report`

---

## `communications-management`

Si decidis exponer gestion de plantillas en una extension propia o administrativa:

Use cases exactos:

- `communications-list-email-templates`
- `communications-get-email-template`
- `communications-update-email-template`
- `communications-render-email-template-preview`

Nota:

- si no quereis otra extension, estos casos pueden vivir temporalmente en una extension administrativa existente

---

## Regla sobre listados de extensión

Los listados de extensión no deben consultar tablas “propias” de esa extensión.

Deben construir una proyección sobre el core.

## Ejemplos

### `staff-list-members`

Implementación conceptual:

- `list-users`
- filtros:
  - `kinds = [STAFF, EMPLOYEE, SERVICE]`
- enriquecimiento opcional:
  - `role`
  - `accessProfile`
  - resumen de `Access`

### `hotel-list-guests`

Implementación conceptual:

- `list-users`
- filtros:
  - `kinds = [GUEST]`
- enriquecimiento opcional:
  - `Access` actual o próximo
  - `Credential` activa

### `hotel-list-reservations`

Implementación conceptual:

- `list-accesses`
- filtros:
  - `user.kind = GUEST`
  - `source_type = INDIVIDUAL`
- presenter de extensión:
  - lo devuelve como `Reservation`

---

## Recomendación final

La división correcta para este proyecto es:

- `core` crea, actualiza, invalida y resuelve entidades reales del dominio
- `extensions` presentan esas entidades con vocabulario de producto y componen flujos

Por tanto:

- sí, un `User` se crea en core
- pero en `staff-management` se presenta como `StaffMember`
- y al listar `StaffMember`, en realidad estás listando `User` filtrados y presentados según la política de esa extensión

Mi recomendación es hacer eso con:

- `users.kind`
- filtros de aplicación
- presenters específicos por extensión

y no con un campo `extension` en el core.
