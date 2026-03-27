# OSAccess 2 - Handoff Summary

## Contexto

- Rama de trabajo mencionada por el usuario: `143`
- Base funcional actual: proyecto NestJS multi-tenant con una base de datos por tenant
- Estado del producto: beta pre-lanzamiento, aun sin salida comercial
- Decision tomada: es buen momento para romper y redisenar correctamente

## Problemas detectados en el sistema actual

- naming de dominio confuso:
  - `Permission`
  - `Method`
  - `Key`
  - `Job`
  - `Scheduler`
- `extension` esta metido dentro de entidades del core y mezcla verticales de producto con dominio nuclear
- el alcance fisico esta representado de forma ambigua con relaciones paralelas a `building`, `floor`, `space` y `subSpace`
- la validacion del acceso y la emision de credenciales no siguen exactamente la misma resolucion de alcance
- no hay tests unitarios reales y los e2e actuales estan mal acotados
- se usa `synchronize: true` para esquemas tenant-aware, lo cual no es seguro para lanzamiento

## Negocio acordado

### Jerarquia fisica

```text
Tenant
  -> Building
    -> Floor
      -> Space
        -> SubSpace
          -> LockSlot
            -> Lock
```

### Significado de cada nivel

- `LockSlot` es la puerta o ubicacion fisica-logica estable
- `Lock` es el dispositivo fisico reemplazable
- `SubSpace` existe para camas en hostal y accesos parciales dentro de un `Space`
- `Space` puede ser habitacion, oficina, piscina, gym, area comun, etc.

### Tipos de usuarios / verticales

- un tenant puede ser hotel, hostal, hospital, unidad residencial, oficinas o futuros verticales
- `hotel-management`, `staff-management`, `office-management` y futuras variantes no son dominios distintos
- son variantes de casos de uso y de lenguaje de producto sobre el mismo core

## Lenguaje ubicuo acordado

Se decidio reemplazar conceptualmente el modelo viejo por este:

- `Role`
- `AccessProfile`
- `Access`
- `AccessScope`
- `AccessSchedule`
- `Credential`
- `CredentialGrant`
- `ProvisioningTask`
- `LockSlotRecord`

## Significado de las entidades

- `Role`
  - permisos del software

- `AccessProfile`
  - plantilla reusable de acceso fisico

- `Access`
  - autorizacion fisica temporal para un usuario

- `AccessScope`
  - alcance autorizado del acceso
  - puede apuntar a:
    - `BUILDING`
    - `FLOOR`
    - `SPACE`
    - `SUB_SPACE`
    - `LOCK_SLOT`

- `AccessSchedule`
  - politica reusable de dias y horas permitidos para aperturas
  - no cuelga de `User`; cuelga de `AccessProfile` y `Access`
  - impacta sobre todo a `MOBILE_KEY` y `MIFARE_ON_CARD`

- `Credential`
  - credencial emitida al usuario
  - tarjeta, pin o mobile key

- `CredentialGrant`
  - grant tecnico concreto de una credencial
  - siempre 1:1 con `LockSlot`

- `ProvisioningTask`
  - trabajo operacional que se encola para provisionar o invalidar un grant

- `LockSlotRecord`
  - auditoria real de eventos de cerradura

## Reglas canonicas importantes

- aunque ciertos metodos permitan grabaciones agregadas por edificio o piso, el dominio interno se normaliza a `CredentialGrant -> LockSlot`
- si una credencial cubre 10 puertas, se crean 10 grants
- la materializacion agregada es detalle de infraestructura, no del modelo de dominio
- `AccessScope` es la unica representacion persistente del alcance autorizado
- toda logica critica resuelve scopes a `LockSlot` efectivos
- un `SUB_SPACE` complementario arrastra siempre el `SUB_SPACE` por defecto de su `Space`
- los horarios de apertura se modelan con `AccessSchedule`, no con `User.scheduler_id`

## Arquitectura objetivo

Se acordo una arquitectura:

- modular monolith
- hexagonal
- separada por bounded contexts
- con `extensions` como unica API publica real
- con `integration-modules` como adaptadores externos
- con dominio desacoplado de TypeORM

### Reglas de frontera

- `core` contiene entidades y capacidades nucleares reutilizables
- `extensions` no tienen entidades propias de DB
- `extensions` componen y restringen casos de uso del core
- `integrations` implementan conectores tecnicos

## Estructura general objetivo

```text
src/
  contexts/
  extensions/
  integration-modules/
  shared/
```

Mas detalle en:

- `osaccess2-hexagonal-folder-structure.md`

## Esquema objetivo

Tablas fisicas:

- `tenants`
- `buildings`
- `floors`
- `spaces`
- `sub_spaces`
- `lock_slots`
- `locks`

Tablas de autorizacion y acceso:

- `roles`
- `role_permissions`
- `users`
- `tenant_capabilities`
- `access_profiles`
- `access_schedules`
- `access_schedule_windows`
- `accesses`
- `access_revisions`
- `access_scopes`
- `credentials`
- `credential_grants`

Tablas operativas y de auditoria:

- `provisioning_tasks`
- `lock_slot_records`
- `audit_events`
- `card_readers`
- `incident_reports`
- `http_logs`
- `email_templates`

Mas detalle en:

- `osaccess2-target-schema.md`
- `osaccess2-access-scope-rules.md`
- `osaccess2-state-machines.md`
- `osaccess2-access-schedules-model.md`
- `osaccess2-target-ddl.postgres.sql`

## Convenciones de datos acordadas

- `deleted_at` como mecanismo estandar de soft delete en tablas de estado actual
- `row_version` para optimistic locking en entidades sensibles
- `status` solo cuando representa un estado de negocio real
- tablas append-only para historico y auditoria:
  - `access_revisions`
  - `lock_slot_records`
  - `audit_events`
  - `provisioning_tasks` puede tratarse como historica/operativa

## Access revisions

Decision tomada:

- `accesses` guarda solo el estado actual
- `access_revisions` guarda el historico inmutable
- `row_version` no crea varias filas activas; solo controla concurrencia

## Access schedules

Decision tomada:

- el horario no vive en `User`
- el horario efectivo vive en `Access`
- `AccessProfile` puede aportar un horario por defecto
- cambios en horario de un acceso activo deben disparar reprovision de grants

## Maquinas de estado acordadas

- `Access`
  - `PLANNED`
  - `ACTIVE`
  - `EXPIRED`
  - `INVALIDATED`

- `Credential`
  - `REQUESTED`
  - `PROVISIONING`
  - `ISSUED`
  - `PARTIAL`
  - `FAILED`
  - `INVALIDATION_PENDING`
  - `INVALIDATED`
  - `EXPIRED`

- `CredentialGrant`
  - `desired_state`
  - `sync_status`
  - `pending_operation`

- `ProvisioningTask`
  - lease y reintentos explicitos

Mas detalle en:

- `osaccess2-state-machines.md`

## Migraciones multi-tenant

Decision tomada:

- abandonar `synchronize: true` para staging/produccion
- cada tenant DB debe tener su historial local de migraciones
- debe existir ademas un estado central de flota
- no se recomienda correr migraciones largas dentro de una request normal

Estrategia propuesta:

1. tenant nuevo:
   - crear DB
   - correr migraciones
   - seed inicial
   - marcar listo
2. tenants existentes:
   - runner central por despliegue
3. requests:
   - solo comprobar compatibilidad de esquema

Mas detalle en:

- `osaccess2-tenant-migrations-strategy.md`

## Autorizacion y capabilities

Decisiones propuestas:

- separar permisos del usuario de capabilities del tenant
- no usar columnas booleanas por permiso dentro de `Role`
- mover esas asignaciones a `role_permissions`
- modelar activacion del producto por tenant en `tenant_capabilities`
- aplicar guards en `extensions` en esta cadena:
  - `AuthGuard`
  - `TenantSchemaGuard`
  - `TenantCapabilityGuard`
  - `RolePermissionGuard`
- existe una propuesta de catalogo minimo de lanzamiento
- existe una propuesta de roles base:
  - hotel receptionist
  - hotel manager
  - staff supervisor
  - staff admin
  - facilities operator
  - audit viewer

Mas detalle en:

- `osaccess2-authorization-and-capabilities.md`
- `osaccess2-permissions-and-capabilities-catalog.md`

## Casos de uso

Decisiones propuestas:

- `core` expone capacidades atomicas
- `extensions` componen flujos y proyectan lenguaje de producto
- `User` sigue siendo entidad base del core
- `StaffMember`, `Guest` y equivalentes son proyecciones de extension
- la recomendacion actual es resolverlo con `users.kind` y filtros de aplicacion, no con `extension` en core

Mas detalle en:

- `osaccess2-use-cases-map.md`

## Seguridad

Decisiones propuestas:

- una sola API key activa por usuario
- la API key se envia por email y no se muestra en frontend
- al regenerar, la anterior se invalida de inmediato
- la autorizacion de API key reutiliza `role_permissions` y `tenant_capabilities`
- secretos reversibles de integracion cifrados
- `audit_events` append-only para eventos sensibles

Mas detalle en:

- `osaccess2-security-model.md`

## Modulos de soporte aclarados

Decisiones o aclaraciones integradas:

- `extension_settings` actual era la tabla donde vivian las capacidades del tenant
- en la nueva factorizacion debe ser reemplazada principalmente por `tenant_capabilities`
- `card_readers` representa grabadores/controladores RFID con `host` y `port` del API que los controla
- `incident_reports` representa errores del frontend agregados para depuracion y SAT
- `http_logs` es observabilidad HTTP inbound/outbound
- `email_templates` contiene las plantillas usadas para pin codes, mobile keys, API keys y mensajes similares

Mas detalle en:

- `osaccess2-target-schema.md`
- `osaccess2-use-cases-map.md`

## Testing

Decision propuesta:

- probar casi todo con un solo tenant de test
- no duplicar todas las suites para multiples tenants
- mantener solo unas pocas pruebas puntuales para la infraestructura tenant-aware

Mas detalle en:

- `osaccess2-testing-strategy.md`

## Decisiones ya cerradas

- mantener `LockSlot` separado de `Lock`
- usar `AccessScope` como unica representacion persistente del alcance autorizado
- `AccessScope` se persiste como conjunto minimo no redundante
- toda logica critica resuelve scopes a `LockSlot` efectivos
- `SUB_SPACE` solo se persiste si es resoluble fisicamente
- un `SUB_SPACE` complementario arrastra siempre el `SUB_SPACE` por defecto de su `Space`
- `CredentialGrant` siempre 1:1 con `LockSlot`
- `ProvisioningTask` reemplaza conceptualmente a `Job`
- separar autorizacion del usuario y capabilities activas del tenant
- usar catalogo canonico de `permission_keys` en codigo y asignaciones en `role_permissions`
- `User` del core se proyecta en `extensions` como `Guest`, `StaffMember`, etc. mediante filtros y presenters
- una sola API key activa por usuario y hash en DB
- testing principal con un solo tenant
- `extensions` no tendran tablas propias
- quitar `extension` como eje semantico del core
- usar `deleted_at` en lugar de `is_active` como convencion general
- mantener historico de `Access` en `access_revisions`

## Estado para pausar

El diseno ya esta suficientemente consolidado para pausar este chat.

No hace falta volver a reanalizar el dominio desde cero.

## Siguiente paso recomendado

El siguiente paso correcto ya es de ejecucion:

1. definir la primera ola real de implementacion
2. concretar el orden de migraciones del nuevo esquema
3. crear la base de `contexts`, `extensions` e `integration-modules`
4. empezar por el nucleo:
   - `roles`
   - `role_permissions`
   - `tenant_capabilities`
   - `users`
   - `access_schedules`
   - `access_schedule_windows`
   - `access_profiles`
   - `accesses`
   - `access_scopes`
   - `credentials`
   - `credential_grants`
   - `provisioning_tasks`

## Documentos a revisar primero en la proxima sesion

1. `README.md`
2. `handoff-summary.md`
3. `osaccess2-target-schema.md`
4. `osaccess2-access-scope-rules.md`
5. `osaccess2-state-machines.md`
6. `osaccess2-authorization-and-capabilities.md`
7. `osaccess2-permissions-and-capabilities-catalog.md`
8. `osaccess2-use-cases-map.md`
9. `osaccess2-security-model.md`
10. `osaccess2-testing-strategy.md`
11. `osaccess2-tenant-migrations-strategy.md`
12. `osaccess2-target-ddl.postgres.sql`
13. `osaccess2-hexagonal-folder-structure.md`
