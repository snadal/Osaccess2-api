# OSAccess 2 - Estrategia de Migraciones Multi-Tenant

## Problema

El sistema conecta bases de datos de tenant bajo demanda.

Hoy eso se hace en runtime creando un `DataSource` por tenant y usando:

- `synchronize: true`

Esto puede funcionar en fases muy tempranas, pero no es una estrategia segura para lanzamiento.

## Por que `synchronize: true` es mala idea aqui

En un modelo de una base de datos por tenant:

- el cambio de esquema ocurre muchas veces, no una sola
- cada tenant puede quedar en una version distinta temporalmente
- los despliegues no son atomicos sobre toda la flota
- un cambio automatico de esquema al conectar puede romper una request real
- `synchronize` no da trazabilidad ni control fino sobre cambios destructivos

Por tanto:

- en desarrollo local puntual puede tolerarse
- en staging y produccion debe quedar desactivado

---

## Principio recomendado

Cada base de datos de tenant debe tener:

- su propia tabla de historial de migraciones
- su propio estado de version de esquema

Y el sistema central debe tener:

- una vision global del estado de migracion de todos los tenants

Esto implica dos niveles:

1. nivel local por tenant DB
2. nivel central de control de flota

---

## Nivel 1 - Estado dentro de cada tenant DB

Cada tenant DB debe mantener:

- la tabla `migrations` de TypeORM o equivalente

Eso ya resuelve:

- que migraciones se han ejecutado
- cuales faltan
- si una migracion concreta ya corrio en ese tenant

Regla:

- cada tenant DB es responsable de su propio historial de esquema

---

## Nivel 2 - Estado central de flota

Ademas del historial local, recomiendo mantener en la base de control u OSAdmin una tabla tipo:

- `tenant_schema_status`

Campos recomendados:

- `tenant_id`
- `target_app_version`
- `current_schema_version`
- `last_migration_started_at`
- `last_migration_finished_at`
- `last_migration_status`
  - `PENDING`
  - `RUNNING`
  - `FAILED`
  - `COMPLETED`
- `last_migration_error`
- `locked_by_instance`

Esto sirve para:

- ver que tenants van retrasados
- reintentar migraciones fallidas
- evitar lanzar dos migradores a la vez sobre el mismo tenant
- hacer despliegues progresivos

---

## Estrategia recomendada

No recomiendo ejecutar migraciones pesadas dentro de una request normal.

La estrategia correcta seria esta:

### 1. Alta de tenant nuevo

Cuando se crea un tenant:

- se crea su base de datos
- se ejecutan todas las migraciones base
- se marca como inicializado

Regla:

- un tenant nuevo no deberia aceptar trafico funcional hasta terminar su bootstrap

### 2. Deploy con cambios de esquema

Cuando se despliega una nueva version:

- se publica el codigo nuevo
- un proceso de migracion recorre los tenants y aplica migraciones pendientes
- la aplicacion solo atiende tenants compatibles con el esquema esperado

### 3. Tenant conectado bajo demanda

Cuando una request intenta abrir una DB tenant:

- se comprueba si el tenant esta en version compatible
- si lo esta, se reutiliza la conexion
- si no lo esta, se puede:
  - bloquear temporalmente con estado "tenant updating"
  - o disparar una migracion controlada si el flujo lo permite

Mi recomendacion:

- usar la conexion bajo demanda para verificar compatibilidad
- no para lanzar migraciones largas en medio de una request de negocio

---

## Patron operativo recomendado

## Opcion A - Migrador central por despliegue

Es la opcion que mas recomiendo.

Componentes:

- `TenantRegistryPort`
- `TenantMigrationRunner`
- `TenantSchemaStatusRepository`

Flujo:

1. obtener lista de tenants activos desde OSAdmin
2. abrir `DataSource` tenant por tenant
3. ejecutar migraciones pendientes
4. registrar resultado centralmente
5. cerrar o reciclar conexiones

Ventajas:

- controlado
- auditable
- no bloquea requests de usuario de forma impredecible

## Opcion B - Bootstrap on first access con guardas

Solo como red de seguridad o para tenants nuevos.

Flujo:

1. llega una request
2. se resuelve el tenant
3. se comprueba version de esquema
4. si faltan migraciones:
   - adquirir lock
   - ejecutar migraciones
   - actualizar estado
5. continuar

Riesgos:

- latencia alta en primera request
- riesgo de timeouts
- UX peor
- mas complejidad en errores

Conclusión:

- util como fallback
- no como estrategia principal

---

## Locking recomendado

Nunca debe poder correr mas de un migrador sobre el mismo tenant al mismo tiempo.

Opciones validas:

- lock central en `tenant_schema_status`
- `pg_advisory_lock` por tenant DB
- ambas

Mi recomendacion:

- lock central para coordinacion entre instancias
- `pg_advisory_lock` local durante `runMigrations()`

---

## Politica de compatibilidad entre app y esquema

La app no deberia asumir que todos los tenants estan migrados siempre.

Recomiendo definir:

- `minimum_supported_schema_version`
- `target_schema_version`

Comportamiento:

- si el tenant esta por debajo del minimo:
  - responder con error controlado tipo `TENANT_SCHEMA_OUTDATED`
- si esta entre minimo y target:
  - permitir compatibilidad si el release lo soporta
- si esta en target:
  - operar normal

Esto permite despliegues graduales.

---

## Integracion con TypeORM

La recomendacion seria:

- `synchronize: false`
- `migrationsRun: false`

Y ejecutar migraciones explicitamente con:

- `dataSource.runMigrations()`

pero solo desde un servicio/orquestador dedicado.

No desde los repositorios de negocio.

---

## Propuesta concreta para este proyecto

## 1. Sustituir el comportamiento actual

Hoy en `RepositoryService` se crea el `DataSource` tenant con:

- `synchronize: DB_SYNCRONIZE === 'true'`

Esto deberia pasar a:

- `synchronize: false`
- `migrationsRun: false`

## 2. Crear un servicio dedicado

Por ejemplo:

- `TenantDataSourceFactory`
- `TenantMigrationService`
- `TenantSchemaGuard`

Responsabilidades:

- crear conexiones tenant-aware
- comprobar version de esquema
- correr migraciones cuando proceda
- evitar concurrencia

## 3. Crear un caso de uso de bootstrap

Ejemplo:

- `initialize-tenant-schema`

Uso:

- alta de tenant nuevo
- reprovisionado controlado

## 4. Crear un runner de flota

Ejemplo:

- comando CLI
- worker interno
- job operativo

Uso:

- despues de un deploy
- por lotes
- con reintentos y reporting

## 5. Bloquear peticiones incompatibles

Si un tenant esta desactualizado:

- no dejar que falle mas adentro del core
- devolver error controlado
- o redirigir a estado de "tenant updating"

---

## Flujo recomendado final

### Tenant nuevo

1. crear DB tenant
2. ejecutar migraciones completas
3. seed inicial si aplica
4. marcar tenant como listo

### Tenant existente tras deploy

1. desplegar aplicacion
2. lanzar runner de migraciones por tenants
3. registrar estado central
4. permitir trafico solo a tenants compatibles

### Primera request de tenant no migrado

1. detectar incompatibilidad
2. si hay migracion en curso, devolver estado controlado
3. si no hay migracion en curso:
   - opcionalmente disparar migracion corta y bloqueada
   - o marcar pendiente y devolver estado controlado

---

## Recomendacion final

Para este proyecto yo haria esto:

1. desactivar `synchronize`
2. introducir migraciones TypeORM reales
3. ejecutar bootstrap completo en alta de tenant
4. ejecutar migraciones de tenants existentes con un runner central
5. dejar el acceso bajo demanda solo como verificacion y fallback, no como via principal de migracion

La idea clave es esta:

- **conexion on demand** si
- **migracion on demand dentro de requests de negocio**, solo como excepcion muy controlada

