# OSAccess 2 - Architecture Redesign

Carpeta de trabajo del redisenio arquitectonico y de dominio de OSAccess 2.

## Objetivo

Concentrar en un unico sitio:

- decisiones de negocio y dominio
- arquitectura objetivo
- esquema relacional objetivo
- estrategia de migraciones multi-tenant
- seguridad
- testing
- resumen de continuidad para retomar el trabajo sin depender del chat

## Estado del paquete

Este paquete esta listo para pausar la conversacion y retomarla despues.

No implica que el runtime ya este migrado.

Si se retomara en otra sesion, el paquete ya contiene:

- lenguaje ubicuo
- modelo de dominio
- modelo relacional
- reglas de `AccessScope`
- maquinas de estado
- modelo de `AccessSchedule`
- autorizacion y capabilities
- catalogo inicial
- mapa de casos de uso
- seguridad
- testing
- estrategia de migraciones

## Documentos canonicos actuales

Estos son los documentos que reflejan la decision actual del diseno:

1. `handoff-summary.md`
2. `osaccess2-target-schema.md`
3. `osaccess2-access-scope-rules.md`
4. `osaccess2-state-machines.md`
5. `osaccess2-access-schedules-model.md`
6. `osaccess2-authorization-and-capabilities.md`
7. `osaccess2-permissions-and-capabilities-catalog.md`
8. `osaccess2-use-cases-map.md`
9. `osaccess2-security-model.md`
10. `osaccess2-testing-strategy.md`
11. `osaccess2-tenant-migrations-strategy.md`
12. `osaccess2-target-ddl.postgres.sql`

## Documento de contexto historico

- `osaccess2-hexagonal-folder-structure.md`

Nota:

- sigue siendo util para la vision general de arquitectura y estructura de carpetas
- pero contiene partes historicas de la evolucion de naming
- para naming y modelo final, prevalecen los documentos canonicos listados arriba

## Resumen de contenidos

- `osaccess2-hexagonal-folder-structure.md`
  - arquitectura objetivo
  - modular monolith + hexagonal
  - estructura de carpetas

- `osaccess2-target-schema.md`
  - esquema relacional objetivo
  - convenciones de datos

- `osaccess2-access-scope-rules.md`
  - invariantes y resolucion de `AccessScope`

- `osaccess2-state-machines.md`
  - ciclo de vida de `Access`, `Credential`, `CredentialGrant` y `ProvisioningTask`

- `osaccess2-access-schedules-model.md`
  - modelo canonico de horarios que limitan aperturas
  - tablas `access_schedules` y `access_schedule_windows`

- `osaccess2-authorization-and-capabilities.md`
  - separacion entre permisos del usuario y capacidades del tenant

- `osaccess2-permissions-and-capabilities-catalog.md`
  - catalogo inicial de `permission_keys` y `capability_keys`
  - roles base recomendados

- `osaccess2-use-cases-map.md`
  - mapa exacto de casos de uso de `core` y `extensions`

- `osaccess2-security-model.md`
  - passwords, API keys, secretos, webhooks y auditoria

- `osaccess2-testing-strategy.md`
  - unit, integration, e2e
  - estrategia con un solo tenant de test

- `osaccess2-tenant-migrations-strategy.md`
  - estrategia de migraciones tenant-aware

- `osaccess2-target-ddl.postgres.sql`
  - DDL PostgreSQL de referencia

- `handoff-summary.md`
  - resumen ejecutivo para retomar el trabajo

## Siguiente paso recomendado

El siguiente paso natural ya no es mas exploracion de dominio.

El siguiente paso correcto es:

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
