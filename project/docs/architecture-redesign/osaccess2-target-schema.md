# OSAccess 2 - Propuesta de Esquema Objetivo

## Objetivo

Definir un esquema relacional objetivo alineado con el dominio acordado:

- `Role`
- `AccessProfile`
- `Access`
- `AccessScope`
- `AccessSchedule`
- `Credential`
- `CredentialGrant`
- `ProvisioningTask`
- `LockSlotRecord`

Documento complementario:

- `project/docs/architecture-redesign/osaccess2-target-ddl.postgres.sql`

Y mantener la jerarquia fisica:

- `Tenant`
- `Building`
- `Floor`
- `Space`
- `SubSpace`
- `LockSlot`
- `Lock`

---

## Principios del Esquema

1. El alcance autorizado vive en `AccessScope`.
2. La unidad fisica final de acceso real es `LockSlot`.
3. `CredentialGrant` siempre referencia un unico `LockSlot`.
4. Las `extensions` no tienen tablas propias.
5. `ProvisioningTask` modela el trabajo operacional por grant.
6. Se evita guardar el mismo alcance en cuatro many-to-many paralelos.
7. Separamos acceso al software (`Role`) de acceso fisico (`Access`).

---

## Convenciones

### PK

- `id` bigint o integer autoincremental

### Timestamps y soft delete

Tablas de estado actual:

- `created_at`
- `updated_at`
- `deleted_at` nullable

Regla:

- `deleted_at` reemplaza el uso general de `is_active`
- una fila con `deleted_at is null` se considera vigente
- una fila con `deleted_at` informado se considera soft-deleted

Regla adicional:

- almacenar timestamps en UTC
- usar `timestamptz` si la base lo soporta

Tablas append-only u operacionales:

- no usan `deleted_at` por defecto
- se conservan como historial o trazabilidad

Ejemplos:

- `access_revisions`
- `lock_slot_records`
- opcionalmente `provisioning_tasks`

### Versionado tecnico

En entidades sensibles se recomienda:

- `row_version integer not null default 1`

Regla:

- `row_version` es para optimistic locking
- no implica guardar multiples filas activas de la misma entidad
- la tabla principal mantiene solo la version actual de la entidad

### Historico funcional

Si mas adelante se necesita historico completo de cambios:

- no lo meteria como multiples registros en la tabla principal
- crearia tablas de revision separadas, por ejemplo:
  - `access_revisions`
  - `credential_revisions`

Regla:

- tabla principal = estado actual
- tabla de revisiones = historial inmutable

### Indices unicos recomendados

Cuando una unicidad solo deba aplicar a filas vigentes:

- usar indices unicos parciales con `deleted_at is null`

Ejemplos:

- `buildings(tenant_id, build_no)`
- `floors(building_id, floor_no)`
- `spaces(floor_id, code)`
- `roles(tenant_id, name)`
- `access_profiles(tenant_id, name)`

### Auditoria minima recomendada

En tablas gestionadas por usuarios del sistema, cuando aporte valor:

- `created_by_user_id` nullable
- `updated_by_user_id` nullable
- `deleted_by_user_id` nullable

### Naming

- tablas en `snake_case` plural
- foreign keys en `snake_case`

---

## Jerarquia Fisica

## `tenants`

Tabla raiz del tenant.

Campos principales:

- `id`
- `name`
- `subdomain`
- `time_zone`
- `preferred_language`
- `is_full_initialized`
- `osaccess_service_url`
- `osaccess_web_url`
- `omnilock_service_url`
- `use_local_log_service`
- `use_external_log_service`
- `external_log_service_url`
- `city`
- `address`
- `zip_code`
- `card_encoder_sectors`

Indices:

- `idx_tenants_subdomain`

Nota:

- aqui seguiria tambien la configuracion sensible que hoy existe, pero idealmente separada por seleccion de columnas o en tabla protegida si luego se quiere endurecer.

## `buildings`

- `id`
- `tenant_id`
- `name`
- `description`
- `build_no`

Relaciones:

- `tenant_id -> tenants.id`

Indices:

- `idx_buildings_tenant_id`
- `idx_buildings_tenant_id_build_no`

Regla:

- `build_no` debe ser unico por tenant entre filas no borradas

## `floors`

- `id`
- `building_id`
- `name`
- `description`
- `floor_no`

Relaciones:

- `building_id -> buildings.id`

Indices:

- `idx_floors_building_id`
- `idx_floors_building_id_floor_no`

Regla:

- `floor_no` debe ser unico por building entre filas no borradas

## `spaces`

- `id`
- `floor_id`
- `type`
  - `ROOM`
  - `COMMON_AREA`
  - `OFFICE`
  - se pueden ampliar en futuro
- `code`
- `description`
- `external_id`
- `is_favorite`
- `can_be_reserved`
- `is_private`

Relaciones:

- `floor_id -> floors.id`

Indices:

- `idx_spaces_floor_id`
- `idx_spaces_floor_id_code`

Reglas:

- `code` deberia ser unico dentro de `floor_id` entre filas no borradas, no global por tipo
- evitar unicidad global `type + code`, porque dos edificios pueden tener la misma habitacion 101

## `sub_spaces`

- `id`
- `space_id`
- `type`
  - `DEFAULT`
  - `COMPLEMENTARY`
- `name`
- `description`

Relaciones:

- `space_id -> spaces.id`

Indices:

- `idx_sub_spaces_space_id`

Reglas:

- un solo `DEFAULT` no borrado por `space`
- varios `COMPLEMENTARY` permitidos

## `lock_slots`

- `id`
- `sub_space_id`
- `name`
- `auto_lock_time`
- `has_sound`
- `has_clockwise_opening`
- `can_guest_skip_privacy_lock`
- `initialization_counter`

Relaciones:

- `sub_space_id -> sub_spaces.id`

Indices:

- `idx_lock_slots_sub_space_id`

Nota:

- `LockSlot` es la puerta/lugar fisico-logico estable

## `locks`

- `id`
- `lock_slot_id` nullable unique
- `has_success_initialization`
- `data`
- `external_id`
- `type`
- `name`
- `alias`
- `build_no`
- `floor_no`
- `mac_address`
- `feature_value`
- `special_value`
- `auto_lock_time`
- `firmware_revision`
- `has_clockwise_opening`
- `has_card_reader`
- `has_keyboard`
- `has_sound`
- `timezone_offset`

Relaciones:

- `lock_slot_id -> lock_slots.id`

Indices:

- `idx_locks_lock_slot_id`
- `idx_locks_external_id`
- `idx_locks_mac_address`

Regla:

- el `Lock` es reemplazable
- `LockSlot` permanece como ancla estable del dominio

---

## Software Access

## `roles`

- `id`
- `tenant_id`
- `name`
- `description`
- `is_system`

Relaciones:

- `tenant_id -> tenants.id`

Indices:

- `idx_roles_tenant_id`
- `idx_roles_tenant_id_name`

## `role_permissions`

Asignaciones de permisos de software a cada `Role`.

- `id`
- `tenant_id`
- `role_id`
- `permission_key`
- `created_at`
- `updated_at`
- `deleted_at` nullable

Relaciones:

- `tenant_id -> tenants.id`
- `role_id -> roles.id`

Indices:

- `idx_role_permissions_role_id`
- `idx_role_permissions_permission_key`

Reglas:

- no usar columnas booleanas por permiso en `roles`
- `permission_key` pertenece a un catalogo canónico definido en código
- unicidad recomendada por `role_id + permission_key` entre filas no borradas

## `users`

- `id`
- `tenant_id`
- `role_id` nullable
- `access_profile_id` nullable
- `kind`
  - `GUEST`
  - `STAFF`
  - `EMPLOYEE`
  - `SERVICE`
  - `RESIDENT`
  - se puede ampliar
- `name`
- `email`
- `phone_number`
- `password_hash`
- `api_key_hash`
- `api_key_last_generated_at` nullable
- `api_key_last_used_at` nullable
- `omnilock_username`
- `omnilock_password`
- `has_osaccess_account`
- `has_upkey_account`
- `has_rentandpass_account`
- `last_activity_at`
- `status` nullable
  - `ACTIVE`
  - `BLOCKED`
  - `INVITED`

Relaciones:

- `tenant_id -> tenants.id`
- `role_id -> roles.id`
- `access_profile_id -> access_profiles.id`

Indices:

- `idx_users_tenant_id`
- `idx_users_tenant_id_email`
- `idx_users_tenant_id_kind`

Reglas:

- `email` puede ser nullable
- si existe, su unicidad debe evaluarse como minimo dentro del tenant
- si quereis separar guest/staff por reglas de negocio, eso no debe ir como `extension`, sino como `kind`
- `api_key_hash` almacena solo el hash de la API key, nunca el valor plano
- una sola API key activa por usuario
- regenerar la API key invalida inmediatamente la anterior
- la API key autenticada se autoriza igual que una sesion de usuario:
  - `role_permissions`
  - `tenant_capabilities`
- no colgar `AccessSchedule` de `User`; un mismo usuario puede tener accesos con horarios distintos

---

## Access Domain

## `access_schedules`

Plantilla reusable de horarios que limitan cuando una credencial puede abrir.

- `id`
- `tenant_id`
- `name`
- `description`
- `time_zone` nullable
- `is_enabled`
- `row_version`

Relaciones:

- `tenant_id -> tenants.id`

Indices:

- `idx_access_schedules_tenant_id`
- `idx_access_schedules_tenant_id_name`

Reglas:

- no es un cron ni un planificador de jobs; es una politica temporal de acceso fisico
- si `time_zone` es `null`, puede heredar de `tenants.time_zone`
- actualizar un horario en uso debe disparar reprovision de credenciales activas compatibles
- su caso mas natural en v1 es `MOBILE_KEY` y `MIFARE_ON_CARD`

## `access_schedule_windows`

Ventanas permitidas de un `AccessSchedule`.

- `id`
- `access_schedule_id`
- `day_of_week`
- `start_local_time`
- `end_local_time`

Relaciones:

- `access_schedule_id -> access_schedules.id`

Indices:

- `idx_access_schedule_windows_schedule_id`

Reglas:

- `day_of_week` usa un catalogo estable:
  - `MONDAY`
  - `TUESDAY`
  - `WEDNESDAY`
  - `THURSDAY`
  - `FRIDAY`
  - `SATURDAY`
  - `SUNDAY`
- `end_local_time` debe ser mayor que `start_local_time`
- las ventanas del mismo dia no deben solaparse dentro del mismo `AccessSchedule`
- una ventana que cruce medianoche debe representarse como dos filas

## `access_profiles`

Plantilla reusable de acceso fisico.

- `id`
- `tenant_id`
- `access_schedule_id` nullable
- `name`
- `description`
- `default_valid_from` nullable
- `default_valid_to` nullable

Relaciones:

- `tenant_id -> tenants.id`
- `access_schedule_id -> access_schedules.id`

Indices:

- `idx_access_profiles_tenant_id`
- `idx_access_profiles_tenant_id_name`
- `idx_access_profiles_access_schedule_id`

Reglas:

- puede aportar el horario por defecto del acceso si se usa como plantilla

## `accesses`

Autorizacion fisica temporal para un usuario.

- `id`
- `tenant_id`
- `user_id`
- `access_profile_id` nullable
- `access_schedule_id` nullable
- `created_by_user_id` nullable
- `source_type`
  - `INDIVIDUAL`
  - `PROFILE_BASED`
- `status`
  - `PLANNED`
  - `ACTIVE`
  - `EXPIRED`
  - `INVALIDATED`
- `code` nullable
- `is_reserved`
- `valid_from`
- `valid_to`
- `confirmed_at` nullable
- `check_in_at` nullable
- `check_out_at` nullable
- `invalidate_conflicting_reservations`
- `row_version`

Relaciones:

- `tenant_id -> tenants.id`
- `user_id -> users.id`
- `access_profile_id -> access_profiles.id`
- `access_schedule_id -> access_schedules.id`
- `created_by_user_id -> users.id`

Indices:

- `idx_accesses_tenant_id`
- `idx_accesses_user_id`
- `idx_accesses_access_profile_id`
- `idx_accesses_access_schedule_id`
- `idx_accesses_status`
- `idx_accesses_valid_from_valid_to`
- `idx_accesses_is_reserved`

Reglas:

- `PROFILE_BASED` requiere `access_profile_id`
- `INDIVIDUAL` no debe requerir `access_profile_id`
- si `is_reserved = true`, suele aplicarse validacion de conflicto temporal
- `PLANNED` representa acceso futuro o aun no efectivo
- `check-in` y `check-out` no deben convertirse en estados del core; son flujos de extension
- `access_schedule_id` limita las aperturas reales dentro de `valid_from` y `valid_to`

## `access_revisions`

Historial inmutable de cambios de `Access`.

- `id`
- `tenant_id`
- `access_id`
- `revision_no`
- `change_type`
  - `CREATED`
  - `UPDATED`
  - `INVALIDATED`
  - `EXPIRED`
  - `DELETED`
- `row_version`
- `user_id`
- `access_profile_id` nullable
- `access_schedule_id` nullable
- `created_by_user_id` nullable
- `changed_by_user_id` nullable
- `source_type`
- `status`
- `code` nullable
- `is_reserved`
- `valid_from`
- `valid_to`
- `confirmed_at` nullable
- `check_in_at` nullable
- `check_out_at` nullable
- `invalidate_conflicting_reservations`
- `scope_snapshot` jsonb
- `reason` nullable
- `created_at`

Relaciones:

- `tenant_id -> tenants.id`
- `access_id -> accesses.id`
- `user_id -> users.id`
- `access_profile_id -> access_profiles.id`
- `access_schedule_id -> access_schedules.id`
- `changed_by_user_id -> users.id`

Reglas:

- es append-only
- una revision representa una fotografia del `Access` en un momento
- `revision_no` debe ser unico por `access_id`
- `row_version` del `access` actual y `revision_no` pueden alinearse 1:1
- debe incluir el horario efectivo del acceso en ese momento

## `access_scopes`

Targets autorizados de un `Access` o de un `AccessProfile`.

- `id`
- `tenant_id`
- `access_id` nullable
- `access_profile_id` nullable
- `scope_type`
  - `BUILDING`
  - `FLOOR`
  - `SPACE`
  - `SUB_SPACE`
  - `LOCK_SLOT`
- `target_id`

Relaciones:

- `tenant_id -> tenants.id`
- `access_id -> accesses.id`
- `access_profile_id -> access_profiles.id`

Indices:

- `idx_access_scopes_access_id`
- `idx_access_scopes_access_profile_id`
- `idx_access_scopes_scope_type_target_id`

Reglas:

- un registro pertenece o a `access_id` o a `access_profile_id`, nunca a ambos
- `target_id` referencia segun `scope_type`
- la integridad polimorfica se valida en aplicacion o con constraints/checks avanzados si la BD lo permite

Nota:

- esta tabla reemplaza las many-to-many paralelas de `buildings`, `floors`, `spaces`, `sub_spaces`

---

## Credential Domain

## `credentials`

Credencial emitida para un `Access`.

- `id`
- `tenant_id`
- `access_id`
- `created_by_user_id` nullable
- `type`
  - `MIFARE_ON_CARD`
  - `CARD_ON_LOCK`
  - `PIN`
  - `MOBILE_KEY`
- `status`
  - `REQUESTED`
  - `PROVISIONING`
  - `ISSUED`
  - `PARTIAL`
  - `FAILED`
  - `INVALIDATION_PENDING`
  - `INVALIDATED`
  - `EXPIRED`
- `valid_from`
- `valid_to`
- `invalidate_previous_credentials`
- `external_id` nullable
- `value` nullable
- `result_payload` nullable json
- `issued_at` nullable
- `failed_at` nullable
- `invalidated_at` nullable
- `failure_reason` nullable
- `row_version`

Relaciones:

- `tenant_id -> tenants.id`
- `access_id -> accesses.id`
- `created_by_user_id -> users.id`

Indices:

- `idx_credentials_access_id`
- `idx_credentials_type`
- `idx_credentials_status`
- `idx_credentials_valid_from_valid_to`

Reglas:

- una `Credential` no es el grant final
- una `Credential` puede generar muchos `CredentialGrant`
- el estado de `Credential` es agregado y debe resumir el estado de sus grants
- si el `Access` tiene horario, ese horario debe materializarse al emitir o actualizar la credencial cuando el tipo lo soporte

## `credential_grants`

Grant tecnico concreto por `LockSlot`.

- `id`
- `tenant_id`
- `credential_id`
- `source_access_scope_id` nullable
- `lock_slot_id`
- `type`
  - idealmente redundante con `credentials.type` solo si simplifica query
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
- `external_id` nullable
- `value` nullable
- `applied_version`
- `attempts`
- `error` nullable
- `provider_payload` nullable json
- `recorded_at` nullable
- `recording_time_ms` nullable
- `invalidated_at` nullable
- `invalidation_time_ms` nullable
- `invalidation_reason` nullable
- `row_version`

Relaciones:

- `tenant_id -> tenants.id`
- `credential_id -> credentials.id`
- `source_access_scope_id -> access_scopes.id`
- `lock_slot_id -> lock_slots.id`

Indices:

- `idx_credential_grants_credential_id`
- `idx_credential_grants_lock_slot_id`
- `idx_credential_grants_desired_state`
- `idx_credential_grants_sync_status`
- `idx_credential_grants_external_id`

Reglas:

- un `CredentialGrant` siempre apunta a un solo `LockSlot`
- una `Credential` puede tener N grants
- una sola escritura tecnica agrupada sigue expandiendose internamente a varios grants
- `source_access_scope_id` permite rastrear que scope origino cada grant
- `desired_state` expresa el estado objetivo del grant
- `sync_status` expresa si el estado objetivo ya fue sincronizado externamente
- `pending_operation` indica que accion falta ejecutar contra infraestructura
- `applied_version` guarda la ultima `row_version` aplicada con exito
- cambios en el horario efectivo del `Access` deben convertir grants sincronizados en grants pendientes de `UPDATE`

---

## Operational Domain

## `provisioning_tasks`

Trabajo operacional para provisionar o invalidar un grant.

- `id`
- `tenant_id`
- `credential_grant_id`
- `type`
  - `ADD_GRANT`
  - `UPDATE_GRANT`
  - `DELETE_GRANT`
  - `INVALIDATE_GRANT`
- `status`
  - `PENDING`
  - `PROCESSING`
  - `RETRY_WAITING`
  - `FAILED`
  - `COMPLETED`
  - `CANCELLED`
- `queue_name`
- `idempotency_key`
- `locked_by` nullable
- `leased_until` nullable
- `attempt`
- `max_attempts`
- `payload` json nullable
- `error` nullable
- `created_at`
- `started_at` nullable
- `finished_at` nullable
- `next_retry_at` nullable
- `row_version`

Relaciones:

- `tenant_id -> tenants.id`
- `credential_grant_id -> credential_grants.id`

Indices:

- `idx_provisioning_tasks_credential_grant_id`
- `idx_provisioning_tasks_status`
- `idx_provisioning_tasks_queue_name_status`
- `idx_provisioning_tasks_next_retry_at`

Reglas:

- los tasks se generan por grant, no por credencial completa
- varios tasks pueden existir para un mismo grant
- `idempotency_key` ayuda a evitar trabajos duplicados
- `PROCESSING` debe estar protegido por lease
- `RETRY_WAITING` debe tener `next_retry_at`

## `lock_slot_records`

Auditoria de eventos reales de cerraduras.

- `id`
- `tenant_id`
- `lock_slot_id` nullable
- `credential_id` nullable
- `credential_grant_id` nullable
- `user_id` nullable
- `external_id`
- `server_date`
- `lock_date`
- `lock_external_id`
- `record_type`
  - `OPEN`
  - `DENIED`
  - `PRIVACY_LOCK`
  - `LOW_BATTERY`
  - `LOCK_STATE`
  - etc
- `is_success`
- `credential_type` nullable
- `credential_value` nullable
- `username` nullable
- `raw` json

Relaciones:

- `tenant_id -> tenants.id`
- `lock_slot_id -> lock_slots.id`
- `credential_id -> credentials.id`
- `credential_grant_id -> credential_grants.id`
- `user_id -> users.id`

Indices:

- `idx_lock_slot_records_lock_slot_id`
- `idx_lock_slot_records_credential_id`
- `idx_lock_slot_records_credential_grant_id`
- `idx_lock_slot_records_user_id`
- `idx_lock_slot_records_lock_date`
- `idx_lock_slot_records_external_id`

Nota:

- si no siempre se puede resolver hasta grant concreto, `credential_grant_id` puede ser nullable

## `audit_events`

Auditoria administrativa y de seguridad.

- `id`
- `tenant_id` nullable
- `actor_user_id` nullable
- `actor_type`
  - `USER`
  - `API_KEY`
  - `SYSTEM`
- `action_key`
- `entity_type`
- `entity_id` nullable
- `ip_address` nullable
- `user_agent` nullable
- `metadata` jsonb
- `created_at`

Relaciones:

- `tenant_id -> tenants.id`
- `actor_user_id -> users.id`

Indices:

- `idx_audit_events_tenant_id`
- `idx_audit_events_actor_user_id`
- `idx_audit_events_action_key`
- `idx_audit_events_created_at`

Reglas:

- es append-only
- no usa soft delete
- debe registrar operaciones sensibles:
  - regeneracion de API key
  - asignacion de roles
  - cambio de permissions
  - activacion o desactivacion de capabilities
  - emision o revocacion de credenciales

---

## Supporting operational modules

## `card_readers`

Configuracion de grabadores o controladores de tarjetas RFID.

- `id`
- `tenant_id`
- `name`
- `host`
- `port`
- `protocol`
- `is_default`
- `connection_timeout_ms`
- `last_seen_at` nullable
- `settings` jsonb nullable
- `created_at`
- `updated_at`
- `deleted_at` nullable

Relaciones:

- `tenant_id -> tenants.id`

Indices:

- `idx_card_readers_tenant_id`
- `idx_card_readers_host_port`

Reglas:

- representa un endpoint tecnico que escucha API para controlar el grabador RFID
- no es una capability del tenant
- normalmente lo gestionara una extension administrativa o de facilities
- solo un `card_reader` por tenant puede marcarse como `is_default` entre filas no borradas

## `incident_reports`

Recomendacion de naming:

- evolucionar desde `incidence_reports` a `incident_reports`

Representa reportes de error del frontend o cliente, agregados para depuracion y soporte.

- `id`
- `tenant_id` nullable
- `user_id` nullable
- `source_app`
- `environment`
- `route` nullable
- `fingerprint`
- `title`
- `message`
- `severity`
- `occurrences`
- `first_seen_at`
- `last_seen_at`
- `last_payload` jsonb nullable
- `status`
  - `OPEN`
  - `ACKNOWLEDGED`
  - `RESOLVED`
- `created_at`
- `updated_at`

Relaciones:

- `tenant_id -> tenants.id`
- `user_id -> users.id`

Indices:

- `idx_incident_reports_tenant_id`
- `idx_incident_reports_fingerprint`
- `idx_incident_reports_status`
- `idx_incident_reports_last_seen_at`

Reglas:

- su funcion es observabilidad de errores funcionales vistos en frontend
- se agregan por `fingerprint` para depuracion en SAT o soporte
- no pertenecen al dominio principal de acceso fisico

## `http_logs`

Logs de observabilidad HTTP, tanto inbound como outbound.

- `id`
- `tenant_id` nullable
- `trace_id` nullable
- `direction`
  - `INBOUND`
  - `OUTBOUND`
- `method`
- `url`
- `status_code` nullable
- `duration_ms` nullable
- `request_headers` jsonb nullable
- `request_body` jsonb nullable
- `response_headers` jsonb nullable
- `response_body` jsonb nullable
- `error` nullable
- `created_at`

Relaciones:

- `tenant_id -> tenants.id`

Indices:

- `idx_http_logs_tenant_id`
- `idx_http_logs_trace_id`
- `idx_http_logs_status_code`
- `idx_http_logs_created_at`

Reglas:

- es append-only
- es puramente observabilidad
- no debe afectar al flujo funcional si falla su persistencia

## `email_templates`

Plantillas de email enviadas para pin codes, mobile keys, API keys y otros mensajes operativos.

- `id`
- `tenant_id`
- `template_key`
- `locale`
- `subject_template`
- `body_html_template` nullable
- `body_text_template` nullable
- `variables_schema` jsonb nullable
- `source`
  - `TENANT`
  - `DEFAULT`
  - `OSADMIN`
- `created_at`
- `updated_at`
- `deleted_at` nullable

Relaciones:

- `tenant_id -> tenants.id`

Indices:

- `idx_email_templates_tenant_id`
- `idx_email_templates_template_key`

Reglas:

- se usan para mensajes como pin codes, mobile keys o API keys
- pueden partir de templates por defecto traidos desde OSAdmin
- el tenant puede sobreescribirlos localmente
- recomendacion de unicidad por `tenant_id + template_key + locale` entre filas no borradas

---

## Configuracion y Capacidades

## `tenant_capabilities`

Capacidades activas del tenant.

- `id`
- `tenant_id`
- `capability_key`
- `enabled_at`
- `disabled_at` nullable
- `settings` jsonb nullable
- `created_at`
- `updated_at`
- `deleted_at` nullable

Relaciones:

- `tenant_id -> tenants.id`

Indices:

- `idx_tenant_capabilities_tenant_id`
- `idx_tenant_capabilities_capability_key`

Reglas:

- una capability activa habilita una parte del producto para el tenant
- no concede permisos a usuarios por si sola
- la autorización efectiva en `extensions` requiere:
  - capability activa del tenant
  - permission adecuada en el `Role` del usuario

## `extension_settings`

Con la aclaracion de negocio recibida, la lectura correcta es esta:

- la tabla actual `extension_settings` era donde vivian las capacidades del tenant

Por tanto, en la nueva factorizacion:

- `extension_settings` debe ser reemplazada principalmente por `tenant_capabilities`

Si ademas hubiera configuracion mas detallada por capability, se puede resolver de dos formas:

- `tenant_capabilities.settings jsonb`
- o una tabla futura `tenant_capability_settings`

Regla:

- `extension_settings` no debe sobrevivir como concepto semantico principal del core
- las capacidades del tenant viven en `tenant_capabilities`
- cualquier configuracion complementaria debe quedar separada de las entidades nucleares del dominio

---

## Relaciones Resumidas

```text
Tenant
  -> Building
    -> Floor
      -> Space
        -> SubSpace
          -> LockSlot
            -> Lock

Tenant
  -> Role
    -> RolePermission
  -> User
    -> AccessProfile (optional)
    -> Access
      -> AccessScope
      -> Credential
        -> CredentialGrant
          -> ProvisioningTask
          -> LockSlot
            -> LockSlotRecord
  -> TenantCapability
```

---

## Invariantes Importantes

1. `Role` y `Access` no se mezclan.
2. `AccessScope` es la unica representacion persistente del alcance autorizado.
3. `CredentialGrant` siempre es por `LockSlot`.
4. `ProvisioningTask` siempre cuelga de `CredentialGrant`.
5. `extensions` no crean tablas propias del dominio principal.
6. La expansion de `AccessScope` a `LockSlot` ocurre al emitir la credencial.
7. La validacion de acceso y la emision deben usar la misma resolucion de scopes.
8. `deleted_at` es el mecanismo estandar de soft delete.
9. `row_version` sirve para optimistic locking, no para historico funcional.
10. `access_revisions` conserva el historial inmutable de cambios de `Access`.
11. `source_access_scope_id` permite explicar como se materializo cada `CredentialGrant`.
12. `idempotency_key` reduce duplicados en `ProvisioningTask`.
13. `CredentialGrant` separa estado deseado (`desired_state`) de estado de sincronizacion (`sync_status`).
14. `ProvisioningTask` usa lease al pasar a `PROCESSING`.
15. la autorización HTTP se resuelve combinando `role_permissions` y `tenant_capabilities`.

---

## Recomendacion de Implementacion

### Fase 1

Crear primero estas tablas nuevas:

- `access_profiles`
- `accesses`
- `access_scopes`
- `credentials`
- `credential_grants`
- `provisioning_tasks`

### Fase 2

Mapear desde el modelo actual:

- `profiles -> access_profiles`
- `permissions -> accesses`
- relaciones many-to-many de alcance -> `access_scopes`
- `methods -> credentials`
- `keys -> credential_grants`
- `jobs -> provisioning_tasks`

### Fase 3

Refactorizar casos de uso para que operen solo sobre el nuevo modelo.
