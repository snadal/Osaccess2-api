# OSAccess 2 - Access Schedules Model

## Objetivo

Definir como deben modelarse los horarios que limitan cuando una credencial
puede ejecutar aperturas reales.

En el codigo actual esto aparece como `Scheduler`, pero con la aclaracion de
negocio la semantica correcta es:

- `AccessSchedule`

## Que resuelve

Un `AccessSchedule` limita los dias y horas en los que una credencial puede
abrir con exito.

Aplica especialmente a:

- `MOBILE_KEY`
- `MIFARE_ON_CARD`

Y debe mantenerse lo bastante generico como para soportar otros tipos si un
proveedor los permite en el futuro.

## Que no es

No es:

- un cron interno
- un planificador de jobs
- un atributo administrativo del `User`

Es una politica temporal de uso del acceso fisico.

## Decision de modelo

No recomiendo colgarlo de `User`.

Motivo:

- un mismo usuario puede tener varios `Access`
- cada `Access` puede requerir restricciones horarias distintas
- si el horario vive en `User`, se fuerza un unico horario global por persona

La ubicacion correcta es:

- `AccessProfile`
- `Access`

## Regla canonica

- `AccessProfile.access_schedule_id` define el horario por defecto de la plantilla
- `Access.access_schedule_id` define el horario efectivo del acceso
- al crear un `Access` desde un `AccessProfile`, el horario puede copiarse como
  valor inicial del acceso
- el `Access` puede sobreescribir el horario de la plantilla

## Resolucion efectiva

El horario efectivo de una credencial se obtiene desde su `Access`.

Regla:

- si `Access.access_schedule_id` es `null`, el acceso no tiene restriccion
  horaria adicional
- si existe `access_schedule_id`, la credencial solo puede abrir dentro de sus
  ventanas permitidas y dentro de `valid_from` / `valid_to`

## Modelo relacional recomendado

## `access_schedules`

Plantilla reusable de ventanas horarias permitidas.

Campos principales:

- `id`
- `tenant_id`
- `name`
- `description`
- `time_zone` nullable
- `is_enabled`
- `row_version`
- `created_at`
- `updated_at`
- `deleted_at`

## `access_schedule_windows`

Ventanas permitidas de una plantilla.

Campos principales:

- `id`
- `access_schedule_id`
- `day_of_week`
- `start_local_time`
- `end_local_time`
- `created_at`
- `updated_at`
- `deleted_at`

## Reglas

- un `AccessSchedule` debe tener al menos una ventana activa para ser util
- las ventanas del mismo dia no deben solaparse
- `end_local_time` debe ser mayor que `start_local_time`
- una ventana que cruce medianoche debe expresarse como dos ventanas
- `time_zone` puede heredar de `tenants.time_zone` si es `null`

## Relacion con el dominio

- `AccessProfile` puede referenciar un `AccessSchedule`
- `Access` puede referenciar un `AccessSchedule`
- `AccessRevision` debe guardar `access_schedule_id` para auditoria funcional

## Relacion con credenciales y grants

El horario no necesita ser una entidad hija de `Credential` ni de
`CredentialGrant`.

La regla recomendada es:

- el horario nace en `Access`
- al emitir o actualizar una `Credential`, ese horario se materializa en el
  payload enviado al proveedor
- si cambia el horario efectivo de un `Access` activo, se deben generar tareas
  `UPDATE_GRANT` para los `CredentialGrant` vigentes de credenciales que
  soporten horarios

## Validaciones de negocio

- no permitir emitir una credencial con horario si el tipo no soporta horarios
- no permitir ventanas solapadas en el mismo `AccessSchedule`
- al deshabilitar o borrar un `AccessSchedule`, decidir explicitamente si:
  - se bloquea si esta en uso
  - o se reprovisionan todos los accesos dependientes

Mi recomendacion:

- bloquear borrado si esta en uso
- permitir actualizacion versionada
- reprovisionar grants activos cuando cambie el horario

## Extensiones

En `staff-management` tiene mucho sentido exponer CRUD de horarios porque el
caso mas natural es personal con acceso restringido por turno o franja.

En hotel no lo pondria como flujo principal de lanzamiento, salvo que luego
haya necesidad real.

## Naming recomendado

Canonico:

- entidad: `AccessSchedule`
- tabla: `access_schedules`
- recurso HTTP: `access-schedules`
- permission key: `staff.access-schedule.*`

Compatibilidad mental con el codigo actual:

- `Scheduler` actual -> `AccessSchedule` objetivo
