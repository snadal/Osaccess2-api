# OSAccess 2 - Testing Strategy

## Objetivo

Definir una estrategia de testing realista para esta fase del proyecto.

Decision de contexto:

- para pruebas multi-tenant se trabajara con un solo tenant

Eso simplifica mucho la primera version del sistema de tests.

---

## Principio

No hace falta probar N tenants para validar el dominio.

Para esta fase, la estrategia correcta es:

- probar todo sobre un tenant de test canonico
- mantener las costuras tenant-aware en codigo
- cubrir la logica multi-tenant con algunas pruebas puntuales de infraestructura

---

## Niveles de test

## Unit

Prueban:

- entidades de dominio
- value objects
- servicios de dominio
- casos de uso con fakes

No usan:

- Nest app real
- DB real
- HTTP real

## Integration

Prueban:

- repositorios
- mappers
- adaptadores
- wiring de modulos
- tenant resolution minimo

Usan:

- una sola DB de test
- un solo tenant de prueba

## E2E

Prueban:

- `extensions`
- autenticacion
- guards
- flujos completos

Usan:

- un tenant de prueba
- headers `x-tenant-id` fijos o fixture equivalente

---

## Estrategia multi-tenant realista

## Lo que no haria ahora

- levantar dos o mas tenant DBs en todas las suites
- duplicar cada e2e para varios tenants
- meter complejidad excesiva en los fixtures

## Lo que si haria

- un tenant canonico para unit/integration/e2e
- unas pocas pruebas puntuales para:
  - `TenantDataSourceFactory`
  - `TenantSchemaGuard`
  - lectura de `x-tenant-id`

Eso os da confianza suficiente sin encarecer el sistema de tests.

---

## Fixtures base

## Tenant

Un tenant fijo de test, por ejemplo:

- `test-tenant`

Con:

- capabilities conocidas
- infraestructura minima
- usuarios base

## Infraestructura minima

- 1 building
- 2 floors
- varias spaces
- 1 room con `SubSpace` default
- 1 room con `SubSpace` default + complementario
- varios `LockSlot`

Esto ya permite probar:

- floor scopes
- room scopes
- subspace default/complementary
- emision de grants

## Usuarios base

- admin con permisos altos
- staff manager
- hotel manager
- guest
- api-key user

---

## Que probar en unit

## AccessScope

- normalizacion de scopes
- deteccion de redundancia
- arrastre del `SubSpace` default al usar complementario
- resolucion a `LockSlot`

## State machines

- `Access`
- `Credential`
- `CredentialGrant`
- `ProvisioningTask`

## Authorization

- evaluacion de `role_permissions`
- evaluacion de `tenant_capabilities`
- combinacion de ambas

## Security

- generacion de API key
- regeneracion invalida la anterior
- hash y validacion de API key

---

## Que probar en integration

## Persistence

- repositorios de:
  - `accesses`
  - `access_scopes`
  - `credentials`
  - `credential_grants`
  - `role_permissions`
  - `tenant_capabilities`

## Guards y auth minima

- autenticacion por JWT
- autenticacion por API key
- `TenantCapabilityGuard`
- `RolePermissionGuard`

## Infraestructura tenant-aware minima

- resolver tenant desde request
- abrir conexion correcta
- comprobar schema compatible

---

## Que probar en e2e

## Hotel

- crear guest
- crear reservation
- check-in
- emitir credencial
- bloquear acceso si falta capability
- bloquear acceso si falta permission

## Staff

- crear member
- asignar access
- asignar access profile
- emitir credencial
- listar members

## Security

- login
- acceso por API key
- regeneracion de API key
- API key anterior deja de funcionar

---

## Datos de prueba

## Regla

Cada suite debe crear su propio estado o partir de fixtures controlados.

No depender de:

- datos manuales preexistentes
- tenants ya sembrados externamente

## Recomendacion

- builders
- factories
- seed minimo reproducible

---

## Propuesta final

Para esta fase:

1. un solo tenant de test para casi todo
2. unit fuerte en dominio y reglas
3. integration para persistence y guards
4. e2e solo sobre `extensions`
5. unas pocas pruebas puntuales de infraestructura multi-tenant, no una duplicacion completa de suites

Es la estrategia con mejor coste/beneficio para llegar a lanzamiento sin sobrecargar el proyecto.

