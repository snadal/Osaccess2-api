# OSAccess 2 - State Machines

## Objetivo

Definir las máquinas de estado del nuevo núcleo para:

- `Access`
- `Credential`
- `CredentialGrant`
- `ProvisioningTask`

La idea es separar bien:

- ciclo de vida de negocio
- sincronización con infraestructura
- ejecución operacional

---

## Principios

1. No mezclar estado de negocio con estado técnico si son preocupaciones distintas.
2. No meter estados de UX de una extensión dentro del core.
3. Las extensiones pueden usar lenguaje como `Reservation`, `Check-in` o `Member`, pero el core debe mantenerse estable.
4. `Credential` resume el agregado.
5. `CredentialGrant` representa la sincronización real por `LockSlot`.
6. `ProvisioningTask` representa intentos operacionales concretos.

---

## `Access`

## Propósito

Representa una autorización física temporal.

## Estados recomendados

- `PLANNED`
- `ACTIVE`
- `EXPIRED`
- `INVALIDATED`

## Lectura semántica

- `PLANNED`
  - existe, pero todavía no es efectiva
  - cubre accesos futuros y casos de reserva

- `ACTIVE`
  - el acceso está autorizado y vigente

- `EXPIRED`
  - terminó por tiempo

- `INVALIDATED`
  - fue revocado manualmente o por regla de negocio

## Transiciones

```mermaid
stateDiagram-v2
  [*] --> PLANNED
  [*] --> ACTIVE
  PLANNED --> ACTIVE: valid_from reached / activate
  PLANNED --> INVALIDATED: invalidate
  PLANNED --> EXPIRED: valid_to passed
  ACTIVE --> INVALIDATED: invalidate
  ACTIVE --> EXPIRED: valid_to passed
  EXPIRED --> [*]
  INVALIDATED --> [*]
```

## Reglas

- Si `valid_from > now`, normalmente nace en `PLANNED`.
- Si `valid_from <= now < valid_to`, puede nacer en `ACTIVE`.
- `check-in` y `check-out` no deben ser estados del core.
- Hotel puede mapear:
  - `Reservation` -> `Access` en `PLANNED`
  - `Check-out` -> invalidación o cierre anticipado

## Nota de diseño

Si en el futuro necesitáis pausas temporales de acceso, añadiría `SUSPENDED`, pero no lo introduciría antes de tener un caso real.

---

## `Credential`

## Propósito

Representa la credencial emitida a un usuario para ejercer un `Access`.

## Estados recomendados

- `REQUESTED`
- `PROVISIONING`
- `ISSUED`
- `PARTIAL`
- `FAILED`
- `INVALIDATION_PENDING`
- `INVALIDATED`
- `EXPIRED`

## Lectura semántica

- `REQUESTED`
  - la credencial existe pero aún no se han materializado sus grants

- `PROVISIONING`
  - se están creando o actualizando grants

- `ISSUED`
  - todos los grants requeridos quedaron sincronizados correctamente

- `PARTIAL`
  - parte de los grants quedó operativa y parte falló

- `FAILED`
  - la emisión no consiguió dejar la credencial utilizable

- `INVALIDATION_PENDING`
  - se pidió revocación y aún quedan grants por retirar

- `INVALIDATED`
  - la credencial quedó revocada

- `EXPIRED`
  - terminó por tiempo

## Transiciones

```mermaid
stateDiagram-v2
  [*] --> REQUESTED
  REQUESTED --> PROVISIONING: issue
  PROVISIONING --> ISSUED: all grants synced
  PROVISIONING --> PARTIAL: some synced, some failed, no pending
  PROVISIONING --> FAILED: no usable grants, no pending
  FAILED --> PROVISIONING: retry
  PARTIAL --> PROVISIONING: retry missing grants
  REQUESTED --> INVALIDATION_PENDING: invalidate
  PROVISIONING --> INVALIDATION_PENDING: invalidate
  ISSUED --> INVALIDATION_PENDING: invalidate
  PARTIAL --> INVALIDATION_PENDING: invalidate
  FAILED --> INVALIDATION_PENDING: invalidate
  INVALIDATION_PENDING --> INVALIDATED: all revocations synced
  REQUESTED --> EXPIRED: valid_to passed
  PROVISIONING --> EXPIRED: valid_to passed
  ISSUED --> EXPIRED: valid_to passed
  PARTIAL --> EXPIRED: valid_to passed
  FAILED --> EXPIRED: valid_to passed
  EXPIRED --> [*]
  INVALIDATED --> [*]
```

## Reglas

- `Credential` no debe reflejar detalle lock-by-lock.
- Su estado debe calcularse a partir de sus `CredentialGrant`.
- Reintentos deben preferir volver a `PROVISIONING`.
- La reemisión idealmente crea una nueva `Credential`, no recicla la anterior, salvo necesidad operativa muy concreta.

## Regla agregada recomendada

- Todos los grants activos sincronizados -> `ISSUED`
- Mezcla de grants sincronizados y fallidos sin pendientes -> `PARTIAL`
- Todos los grants fallidos o imposibilidad total -> `FAILED`
- Revocación pedida y aún no completada -> `INVALIDATION_PENDING`
- Todos los grants revocados -> `INVALIDATED`

---

## `CredentialGrant`

## Propósito

Representa un grant técnico concreto sobre un único `LockSlot`.

## Recomendación importante

Aquí **no recomiendo una sola columna `status`**.

Recomiendo separar:

- `desired_state`
- `sync_status`
- `pending_operation`

Porque el grant tiene dos realidades:

1. lo que el dominio quiere
2. lo que realmente quedó aplicado en infraestructura

## Campos recomendados

- `desired_state`
  - `ACTIVE`
  - `INVALIDATED`

- `sync_status`
  - `PENDING`
  - `SYNCED`
  - `FAILED`

- `pending_operation` nullable
  - `ADD`
  - `UPDATE`
  - `DELETE`

- `row_version`
- `applied_version`

## Lectura semántica

- `desired_state`
  - cuál es el estado que debería tener el grant

- `sync_status`
  - si ese estado ya quedó reflejado en la infraestructura

- `pending_operation`
  - qué operación concreta falta por ejecutar

- `applied_version`
  - última versión del grant aplicada correctamente

## Flujo recomendado

### Crear grant

- `desired_state = ACTIVE`
- `sync_status = PENDING`
- `pending_operation = ADD`
- `row_version = 1`
- `applied_version = 0`

### Alta exitosa

- `desired_state = ACTIVE`
- `sync_status = SYNCED`
- `pending_operation = null`
- `applied_version = row_version`

### Modificar grant

- `desired_state = ACTIVE`
- `sync_status = PENDING`
- `pending_operation = UPDATE`
- `row_version = row_version + 1`

### Invalidar grant

- `desired_state = INVALIDATED`
- `sync_status = PENDING`
- `pending_operation = DELETE`
- `row_version = row_version + 1`

### Sincronización fallida

- `sync_status = FAILED`
- `pending_operation` se mantiene
- `applied_version` no cambia

## Vista de transición

```mermaid
stateDiagram-v2
  [*] --> "ACTIVE / PENDING / ADD"
  "ACTIVE / PENDING / ADD" --> "ACTIVE / SYNCED / none": add ok
  "ACTIVE / PENDING / ADD" --> "ACTIVE / FAILED / ADD": add fail
  "ACTIVE / FAILED / ADD" --> "ACTIVE / PENDING / ADD": retry
  "ACTIVE / SYNCED / none" --> "ACTIVE / PENDING / UPDATE": mutate
  "ACTIVE / PENDING / UPDATE" --> "ACTIVE / SYNCED / none": update ok
  "ACTIVE / PENDING / UPDATE" --> "ACTIVE / FAILED / UPDATE": update fail
  "ACTIVE / SYNCED / none" --> "INVALIDATED / PENDING / DELETE": invalidate
  "ACTIVE / FAILED / UPDATE" --> "INVALIDATED / PENDING / DELETE": invalidate
  "ACTIVE / FAILED / ADD" --> "INVALIDATED / PENDING / DELETE": invalidate
  "INVALIDATED / PENDING / DELETE" --> "INVALIDATED / SYNCED / none": delete ok
  "INVALIDATED / PENDING / DELETE" --> "INVALIDATED / FAILED / DELETE": delete fail
  "INVALIDATED / FAILED / DELETE" --> "INVALIDATED / PENDING / DELETE": retry
```

## Reglas

- `applied_version <= row_version`
- `sync_status = SYNCED` implica `pending_operation is null`
- `sync_status in (PENDING, FAILED)` implica `pending_operation is not null`
- un `CredentialGrant` no necesita `EXPIRED`; la expiración vive arriba en `Credential` y `Access`

---

## `ProvisioningTask`

## Propósito

Representa un intento operacional concreto de sincronizar un `CredentialGrant`.

## Estados recomendados

- `PENDING`
- `PROCESSING`
- `RETRY_WAITING`
- `COMPLETED`
- `FAILED`
- `CANCELLED`

## Lectura semántica

- `PENDING`
  - listo para ser consumido

- `PROCESSING`
  - un worker lo tiene tomado

- `RETRY_WAITING`
  - falló pero se volverá a intentar

- `COMPLETED`
  - terminó bien

- `FAILED`
  - terminó mal sin más reintentos

- `CANCELLED`
  - quedó obsoleto o fue anulado por otro cambio

## Transiciones

```mermaid
stateDiagram-v2
  [*] --> PENDING
  PENDING --> PROCESSING: lease by worker
  PROCESSING --> COMPLETED: success
  PROCESSING --> RETRY_WAITING: recoverable error
  PROCESSING --> FAILED: max attempts / unrecoverable error
  PENDING --> CANCELLED: superseded
  RETRY_WAITING --> PENDING: retry time reached
  RETRY_WAITING --> CANCELLED: superseded
  COMPLETED --> [*]
  FAILED --> [*]
  CANCELLED --> [*]
```

## Reglas

- `PROCESSING` debe tener lease:
  - `locked_by`
  - `leased_until`
- `RETRY_WAITING` debe tener `next_retry_at`
- si aparece una operación nueva que deja obsoleta a otra pendiente, la vieja debería cancelarse

## Regla operacional importante

No debería haber dos tasks activas compitiendo sobre el mismo grant y la misma intención.

Se puede proteger con:

- `idempotency_key`
- cancelación de tareas obsoletas
- un lock por grant en el worker

---

## Agregación recomendada

## `Access`

Estado propio, no agregado.

## `Credential`

Estado agregado desde sus grants.

## `CredentialGrant`

Estado híbrido:

- negocio objetivo en `desired_state`
- sincronización técnica en `sync_status`

## `ProvisioningTask`

Estado puramente operacional.

---

## Recomendación final

Mi propuesta para este proyecto es:

1. `Access` con máquina simple y estable.
2. `Credential` como agregado resumido.
3. `CredentialGrant` con doble dimensión:
   - deseado
   - sincronización
4. `ProvisioningTask` con lease y reintentos explícitos.

Es la combinación más sólida para soportar:

- hotel
- staff
- office
- múltiples proveedores
- reintentos
- concurrencia
- auditoría

