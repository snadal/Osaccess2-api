# Changelog

All notable changes to this project will be documented in this file.

This changelog follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- feature/906. **Edge, quien puede grabar el check-in:** `GET /v1/extensions/edge/encode-users`, solo `x-api-key`. Devuelve el hash bcrypt de quien tiene `hotel.checkin.create` o `*`. La reconciliación usa `operatorUserId` si ese usuario puede grabar.

## [1.5.19] 2026-11-24

### Fixed

- bugfix/894. **Locks — pull-status-from-omnilock 500:** quitado `@Inject(forwardRef(() => DeleteLockUseCase))` en `LockOmnilockPullStatusService`. El `forwardRef` innecesario rompía la DI del logger (`this.logger` undefined) al resolver credenciales Omnilock.

## [1.5.18] 2026-11-24

### Fixed

- feature/763. **Edge, clave única de reconciliación:** índice único de `access_policy.code` cuando empieza por `edge:`, con migración. Una inserción concurrente de la misma clave cuenta como ya aplicada. Un evento con habitación desconocida sigue respondiendo 422; el cliente osaccess-edge (CardOSAccess 3.0.135) parte el lote y sigue con el resto.

## [1.5.17] 2026-11-11

### Changed

- redmine/808. **Upkey — UID y contraseña de la cuenta maestra:** `GET /v1/extensions/upkey/omnilock/user/uid` y `GET /v1/extensions/upkey/omnilock/user/password` (`@UpkeyGuestAuth()`). Auth: `x-tenant-id` y `x-upkey-api-key`, sin JWT. El `uid` y el MD5 son los del master del tenant, iguales para cualquier llamada de esa instancia. Desaparece `GET /v1/extensions/upkey/users/me/password`. Decisiones: [`changes/REDMINE_808.md`](changes/REDMINE_808.md).

## [1.5.16] 2026-11-06

### Added

- redmine/808. **Upkey — UID de usuario Omnilock:** `GET /v1/extensions/upkey/omnilock/user/uid` (`@UpkeyAuth()`). Login del tenant y proxy a Omnilock `GET /api/user/uid`. La respuesta es `{ data: { uid } }`, con `uid` numérico. El controlador de integraciones no se registra. Decisiones: [`changes/REDMINE_808.md`](changes/REDMINE_808.md).
- redmine/808. **Upkey — contraseña MD5 del solicitante:** `GET /v1/extensions/upkey/users/me/password` (`@UpkeyAuth()`). Devuelve el MD5 hex de `user.omnilockPassword`. No hay ruta en integraciones y no sale el texto plano. Decisiones: [`changes/REDMINE_808.md`](changes/REDMINE_808.md).

## [1.5.15] 2026-10-09

### Added

- feature/649. **Edge offline-sync y offline-reconciliation:** `POST /v1/extensions/edge/offline-sync` y `POST /v1/extensions/edge/offline-reconciliation` (misma auth que incidence-reports). El sync no envía `startDate`. El PIN del cliente se acepta y no se guarda.
- feature/650. **startDate solo con el flag V2:** `useCardOSAccess3GenerateSectorDataV2`, apagado por defecto, con migración. En true, la grabación de hotel y el sync de Edge incluyen `startDate`. Hace falta el interruptor de osaccess2-web `feature/650`.

### Changed

- feature/648. **UID de 7 a 4 bytes:** el alta online, la búsqueda por UID y la auditoría IC usan la forma de 4 bytes (criterio AF170). `AccessKey.value` sigue siendo el UID completo. Un UID Classic de 4 bytes no cambia.
- feature/650. **Edge offline-sync:** no firma un espacio, planta o edificio inactivo.

## [1.5.14] 2026-09-16

### Fixed

- **Locks — boot crash:** `LocksReconcileOnListThrottleService` had an untyped constructor param that Nest tried to resolve as a dependency (`UnknownDependenciesException`) on startup. Marked `@Optional()` so the default TTL applies instead of failing DI resolution.

## [1.5.13] 2026-09-16

### Added

- feature/344. **Locks — reconcile with Omnilock:** `POST /v1/locks/reconcile-with-omnilock` (`dryRun` optional) soft-deletes and unlinks local locks whose `externalId` is missing from Omnilock `lock/list`. Docs: [`changes/FEATURE_344.md`](changes/FEATURE_344.md).
- feature/344. **Locks — pull-status missing lock:** Omnilock `lock/detail` “invalid/missing lock” → `DeleteLockUseCase` (single + bulk; bulk reports `removed`).
- feature/344. **Locks — create MAC cleanup:** `POST /v1/locks` soft-deletes other active locks with the same MAC before linking the new one.

### Changed

- feature/344. **TEMPORARY — `GET /v1/locks`:** always runs reconcile best-effort (5 min throttle per tenant) before listing. **Retire in code** per FEATURE doc § Retirada (no env flag).

## [1.5.12] 2026-09-16

### Added

- feature/upk2-316. **Upkey — guest link landing page:** `GET /upkey/hotel/:token` sirve una landing HTML (200 `text/html; charset=utf-8`) con botón "Abrir en Upkey" (custom scheme `upkey://app/{token}`, intento automático silencioso vía iframe + botón manual) y enlaces fijos a las tiendas de Upkey2 (App Store `upkey-2/id6572281374`, Google Play `details?id=com.omnitecsystems.upkey2`).

### Changed

- feature/upk2-316. **Upkey — hotel guest link fallback:** `GET /upkey/hotel/:token` deja de responder 302 y sirve siempre la landing; las URLs de tienda están fijas en código y ya no se leen de settings.
- feature/upk2-316. **Upkey — Android Digital Asset Links:** `GET /.well-known/assetlinks.json` agrega las huellas SHA-256 release local (`71:98:5A:E7:4F:F3:CA:B2:C2:37:56:45:9F:4E:D7:1B:E7:F9:4F:AF:9D:A3:19:A0:7A:9E:D7:10:11:8D:FC:BD`) y debug (`8C:BB:B2:01:7F:79:A2:43:A7:3E:53:7F:76:66:81:1F:F4:D1:BB:FE:75:4F:E7:36:68:4A:47:9A:9D:DB:22:11`) junto a la de producción (`C6:A8:3C:3D:6F:9E:A3:7A:07:83:43:6F:46:02:59:47:66:C5:C7:61:37:E3:73:53:AF:87:D3:55:C5:3D:70:D9`) para `com.omnitecsystems.upkey2`.

## [1.5.11] 2026-09-11

### Fixed

- fix. KEYCARD_OFFLINE CardUPSM: when `omnilockHotelData` is missing on the tenant, core/extension callers renew it from Omnilock via `EnsureTenantOmnilockHotelDataUseCase` before `GetCardOsAccessCardUpsmParamsUseCase` (hotel check-in prepare, access-credentials prepare, create credential, create keycard offline). Integrations layer stays isolated from core.

## [1.5.10] 2026-09-11

### Fixed

- fix. KEYCARD_OFFLINE create: merge duplicate `keycardUpsmValue` blocks from feature/338 merge; `precomputedUpsm` fast path and UPSM-before-persist flow now share a single code path (`keyResult` set on first save).

## [1.5.9] 2026-09-11

### Added

- feature/338. Hotel check-in fast KEYCARD_OFFLINE: `POST /v1/extensions/hotel/check-in/prepare` and `POST /v1/extensions/hotel/check-in/commit` when `hotelFastKeycardRecording` is enabled (stateless UPSM, persist after encode). `POST /v1/extensions/hotel/access-credentials/prepare` for existing reservations.
- feature/338. `confirmationTimeMs`: check-in and commit accept `acceptStartedAt`; each created credential stores the same `confirmationTimeMs`.

### Changed

- feature/338. Hotel check-in legacy path: when `hotelFastKeycardRecording` is off, `POST /check-in` remains unchanged (UID → persist → encode).

## [1.5.8] 08/09/2026

### Changed

- feature/366. **Edge incidence report email:** el cuerpo del mail separa el mensaje del usuario y el tail de `osaccess-edge.log` cuando Edge lo envía en el `message` (marcador `--- osaccess-edge.log (tail) ---`). Tope de tamaño en la sección de log del HTML.

## [1.5.7] 07/09/2026

### Added

- feature/366. **Edge incidence reports:** `POST /v1/extensions/edge/incidence-reports` (solo Edge). Auth: `x-api-key` (User.apiKey) o Bearer JWT + `x-tenant-id`. Persiste `incidence_report` y envía email SES a `EDGE_INCIDENCE_REPORT_EMAIL` (default `alexander.faci@omnitecsystems.com`). Si el mail falla, el create no falla.
- feature/366. **Edge API key:** `GET /v1/extensions/edge/api-key` (JWT + `x-tenant-id`). Devuelve `{ apiKey }` en el contrato que ya usa Edge; si el usuario no tiene clave, genera `osa_*` y la guarda en `User.apiKey`.

## [1.5.6] 03/09/2026

### Added

- feature/360. **Upkey — hotel guest link:** `GET /upkey/hotel/:token` público (`VERSION_NEUTRAL`, sin tenant header). Decodifica `tenantRef`, lee URLs de tienda en `settings` y hace 302 según User-Agent. Docs: [`changes/FEATURE_360.md`](changes/FEATURE_360.md).
- feature/360. **Tenant `osadminTenantId`:** columna `osadmin_tenant_id`. Se rellena al abrir el DataSource con OSAdmin `data.id` (sin tocar initialize/seed). El encoder del token de huésped usa solo esta columna.
- feature/360. **Hotel `MOBILE_KEY` email:** `upkeyUrl` (`{osaccessServiceUrl}/upkey/hotel/{token}`) y `webAppUrl` (`{osaccessWebUrl}/reservation/{token}`) en `HOTEL/SEND_MOBILE_KEYS`. STAFF no los recibe.

### Changed

- feature/360. **Upkey — Apple App Site Association:** `paths` de `/v1/upkey/*` a `/upkey/hotel/*`.

## [1.5.5] 28/08/2026

### Added

- feature/323. **Upkey — Android Digital Asset Links:** `GET /.well-known/assetlinks.json` público (`VERSION_NEUTRAL`, sin tenant ni auth) en `extensions/upkey/well-known`. Statement de App Links de `com.omnitecsystems.upkey2` como array JSON crudo, sin envelope `{ data, meta, traceId }`.
- feature/323. **Upkey — Apple App Site Association:** `GET /.well-known/apple-app-site-association` público (`VERSION_NEUTRAL`, sin tenant ni auth). Universal Links de `DG4T69Q983.com.omnitecsystems.upkey2` (`paths`: `/v1/upkey/*`) como JSON crudo.

### Fixed

- feature/319. **Upkey — `lockSlot.lock`:** `AssembleUserActiveMobileKeysService` resuelve el lock por `lockSlot.id` (join + `Lock.data`). `lockSlot.lockId` es `@RelationId` y no venía en el list diferido, así que `keys[].lockSlot.lock` salía vacío.

## [1.5.4] 17/08/2026

### Added

- feature/319. **OSAdmin integration key:** `OSADMIN_INTEGRATION_API_KEY` (mismo patrón que `UPKEY_INTEGRATION_API_KEY`). OS Access la envía en `x-osadmin-api-key` al resolver el tenant. Misma clave en osadmin2-api. Docs: [`changes/FEATURE_319.md`](changes/FEATURE_319.md).
- feature/319. **Tenant lookup — OSAdmin by id or subdomain:** digits-only (`1`, `001`, `10`) → `GET /v1/extensions/osaccess/tenants/:id`; anything else (`demo`, `retama13`) → subdomain. Pool cache key canonicalizes `001`/`1` to `id:1`. Upkey guest tokens encode the id as 3-char base 36 (`00A` = 10); Upkey must send the decoded decimal in `x-tenant-id` and the reservation code as `:code`.
- feature/319. **Upkey — user with access:** `GET /v1/extensions/upkey/staff/users/me` (`@UpkeyAuth()`, usuario autenticado) y `GET /v1/extensions/upkey/hotel/guest-reservations/:code` (`@UpkeyGuestAuth()`: `x-tenant-id` + `x-upkey-api-key`, sin JWT). Ambos devuelven `{ user, keys }` con mobile keys activas; `AssembleUserActiveMobileKeysService` en `upkey/shared`. Docs: [`changes/FEATURE_319.md`](changes/FEATURE_319.md).
- feature/319. **Upkey — `@UpkeyGuestAuth()`:** rutas de huésped sin JWT; `@Public()` + `UpkeyGuestAuthGuard` (`x-tenant-id` + `x-upkey-api-key`).
- feature/302. **Tenant `migratedAt`:** marca de origen en create/initialize/update. Fecha presente = instancia migrada desde OSA1 (sin admin ni seed de ejemplo); omitida/`null` = instancia nueva (admin + seed). Columna `migrated_at` + migración `Feature302TenantMigratedAt1779800000000`.
- feature/302. **Root initialize:** `RootInitializeTenantDto.migratedAt` opcional; si viene fecha, salta `LaunchTenantSeedUseCase`, persiste `migratedAt` y marca `isFullInitialized`. Admin name/email solo obligatorios si no hay migración.

## [1.5.3] 07/08/2026

### Added

- feature/318. **LockSlots — push name → Omnilock alias:** `POST /v1/lock-slots/push-name-to-omnilock` (bulk) y `POST /v1/lock-slots/:id/push-name-to-omnilock` (single). `PushLockSlotNameToOmnilockUseCase` compara `lockSlot.name` con Omnilock `lockAlias` (`lock/detail`); si difieren, `lock/rename` + actualiza `lock.alias`. Right: `facilities.devices.sync`. Docs: [`changes/FEATURE_318.md`](changes/FEATURE_318.md).
- feature/318. **LockSlots — push automático al renombrar:** `UpdateLockSlotUseCase` dispara el push cuando cambia `name` (best-effort; no revierte el update si falla Omnilock).
- feature/318. **Omnilock — `lock/rename` proxy:** `PUT /v1/integrations/omnilock/lock/rename` (`OmnilockRenameLockUseCase`).
- feature/318. **Push — skip accesos inválidos:** Omnilock `20001`/`20002`/`20003`/`20004`/`20009` (p. ej. `externalId` huérfano / otra cuenta) se cuentan como `skipped`, no `failed`.
- feature/318. **Create lock — `manualExternalId`:** sin push de alias (migración); el operador alinea nombres con el endpoint push cuando corresponda.
- feature/299. **Upkey — Omnilock client hotel info:** `GET /v1/extensions/upkey/omnilock/client/hotel-info` (`UpkeyGetOmnilockClientHotelInfoUseCase`) proxy a Omnilock `clients/hotelInfo` con credenciales del tenant. Auth `@UpkeyAuth()`.

### Changed

- feature/318. **Locks / gateways — rename status sync → pull:** endpoints y use cases de estado Omnilock renombrados a `pull-status-from-omnilock` (`PullLockStatusFromOmnilockUseCase`, `PullLocksStatusFromOmnilockUseCase`, `PullGatewayStatusFromOmnilockUseCase`, `PullGatewaysStatusFromOmnilockUseCase`; services `LockOmnilockPullStatusService` / `GatewayOmnilockPullStatusService`). Rutas: `POST /v1/locks/pull-status-from-omnilock`, `POST /v1/locks/:id/pull-status-from-omnilock`, `POST /v1/gateways/pull-status-from-omnilock`, `POST /v1/gateways/:id/pull-status-from-omnilock`. Inventario de gateways sigue en `POST /v1/gateways/pull-omnilock`. Clarifica inbound status vs `push-name-to-omnilock`.
- feature/318. **Auditoría — rename openings sync → pull:** `POST /v1/lock-slot-records/pull-from-omnilock` (`PullLockSlotRecordsFromOmnilockUseCase` / `PullLockSlotRecordsFromOmnilockDispatcher`); antes `sync-omnilock`. Misma semántica async 202 + `lock/history` en background.

## [1.5.2] 06/08/2026

### Added

- feature/294. `GET /health` incluye `version` (misma que `package.json`).

### Changed

- feature/294. `API_VERSION` se lee de `package.json` (única fuente: health, Swagger, bootstrap log, meta de respuestas, metrics). Ya no se usa `API_VERSION` del `.env`. Versión de release: `package.json` → `1.5.2`.
- feature/294. **Tenant seed vacío:** `LaunchTenantSeedUseCase` ya no crea infraestructura demo (building/floor/spaces/lock slots); hotel arranca vacío (Master Access sin scope + card reader ACR122).
- feature/294. **Email de credenciales off por defecto:** `StaffCreateUser` solo envía el email de bienvenida si `sendCredentialsEmail=true`; flujos de migración (`fromMigration` / `CreateMigrationAccessCredential`) no envían email.

## [1.5.0] 20/07/26

### Added

- feature/256. **Auditoría — sync aperturas Omnilock:** `POST /v1/lock-slot-records/sync-omnilock` (`SyncLockSlotRecordsOmnilockUseCase`) acepta la petición de inmediato (**202 Accepted**, `{ accepted, alreadyRunning }`) y descarga `lock/history` en background vía `SyncLockSlotRecordsOmnilockDispatcher` (**cola in-process**: `Set` + Promise en el mismo Node; no Redis/SQS/tabla/cron). Contexto de request sintético con tenant. Una job activa por tenant (por instancia). Right: `audit.openings.list`.
- feature/256. **Docs:** [`src/modules/core/audit/AUDIT.md`](src/modules/core/audit/AUDIT.md) — lock-slot-records, sync async, límites frente a `AccessProvisioningTask`; enlace desde [`CORE.md`](src/modules/core/CORE.md).
- feature/256. **Lock-slot-records — idempotencia:** `CreateLockSlotRecordUseCase` reutiliza el registro existente si ya hay `externalId` (`{lockId}:{lockDateMs}:{recordType}`); util compartido `buildLockSlotRecordExternalId`.
- feature/256. **Webhook Omnilock:** campo opcional `accessKeyboardPwd` en `OmnilockWebhookRecordDto` (fallback de pin junto a `keyboardPwd`).
- feature/256. **Lock slots — reconcile:** `ReconcileLockSlotLockRelationUseCase` desvincula `lockId` huérfano (cerradura ausente, soft-deleted o sin `externalId`) en list/get de lock-slots.
- feature/256. **Tests:** `sync-lock-slot-records-omnilock.use-case.spec.ts`, `sync-lock-slot-records-omnilock.controller.spec.ts`, `sync-lock-slot-records-omnilock.dispatcher.spec.ts`, `build-lock-slot-record-external-id.util.spec.ts`, `reconcile-lock-slot-lock-relation.use-case.spec.ts`.

- feature/151. **Omnilock lock history:** `GET /v1/integrations/omnilock/lock/history` (`OmnilockListLockHistoryUseCase`) proxy a `lock/history` con `ID` y paginación opcional `pageNo` / `pageSize`. Right: `debugTools.omnilock.list`.
- feature/151. **Upkey lock history:** `GET /v1/extensions/upkey/omnilock/locks/history` (`UpkeyListOmnilockLockHistoryUseCase`) — login Omnilock del tenant y delega; query `lockId`, opcional `pageNo` / `pageSize`. Auth `@UpkeyAuth()`.
- feature/151. **Omnilock lock synchronize:** `PUT /v1/integrations/omnilock/lock/synchronize` (`OmnilockSynchronizeLockUseCase`) proxy a `lock/synchronize` con `ID` y `records[]` (se serializan a JSON string en form-urlencoded). Right: `debugTools.omnilock.list`.
- feature/151. **Upkey lock synchronize:** `PUT /v1/extensions/upkey/omnilock/locks/synchronize` (`UpkeySynchronizeOmnilockLockUseCase`) — login Omnilock del tenant y delega; body `lockId` + `records[]`. Auth `@UpkeyAuth()`.
- feature/151. **Tests:** `omnilock-list-lock-history.use-case.spec.ts`, `omnilock-list-lock-history.controller.spec.ts`, `omnilock-synchronize-lock.use-case.spec.ts`, `omnilock-synchronize-lock.controller.spec.ts`.

### Fixed

- feature/256. **List lock-slot-records 500:** JOINs anidados + `fields` parciales rompían el SQL (`missing FROM-clause entry for table "lockslotrecord"`). Relaciones en diferido + hidratación nested de `lockSlot` tras el fetch; filtro `keyValue` corregido. Con `includeRelations`, se selecciona la fila completa (las FK `userId`/`lockSlotId` como `fields` rompían la carga diferida).
- feature/256. **Delete lock:** Omnilock `lock/delete` es best-effort; siempre desvincula el `lock_slot` (`lock_id = NULL`) y soft-delete local aunque falle Omnilock.
- feature/256. **Lock-slot-records — relations:** create/sync resuelve `user` por `omnilockUsername` en cualquier `recordType` (antes solo gateway 3/12/128); `APP_UNLOCK` (1/141) mapea a `MOBILE_KEY`; al reencontrar un `externalId` existente **backfill** de `lockSlot`/`key`/`user` si faltaban. `GetLock` normaliza `externalId` a string.
- feature/256. **Sync Omnilock — backfill en re-sync:** `processHistoryItem` siempre llama a `CreateLockSlotRecordUseCase` (métricas created/skipped vía pre-check); antes un skip temprano impedía el enrich. **Tests:** `recordsFailed` (item malformado / create error) y skip+create.
- feature/256. **List lock-slot-records — orden por defecto:** `lockDate DESC` (más reciente primero); `sort`/`order` del cliente se respetan. Enum `COMMON_PAGINATION_SORT_ENUM.LOCK_DATE`.

## [1.4.1] 20/07/26

### Added

- feature/153. **KEYCARD_OFFLINE CardOSAccess `blackList`:** las nuevas keycards offline embeben UIDs hex de tarjetas previas **grabadas** (`isRecorded`) para revocarlas en las mismas cerraduras. Cada UID usa el `validTo` de la estancia origen como `endDate` del `blackList` (UIDs duplicados → el `validTo` más reciente). Soporte en lib (`GenerateCardUpsmParamsInput.blackList`, `excludeBlackListUids`), `GET .../cardupsm-params?blackListUids=` + `excludeCardUid` opcional, y resolución automática vía `ResolveKeycardOfflineBlackListUidsService` (keys activas + invalidadas; alcance por spaces de credential o policy). **`KEYCARD_UID_BLACKLISTED` (422):** `extensions.code` + `extensions.blockedUntil`; `assertCardUidNotBlacklisted()` en el resolver.
- feature/153. **Utils:** `card-uid-to-hex.util.ts`, `resolve-access-scope-ids.util.ts`; entradas UPSM tipadas y `normalizeCardUidToHex` / `excludeUidsFromBlackList` en `generate-card-upsm-params.lib.ts`.
- feature/153. **Provision de access policy en staff:** `EnsureStaffUserAccessPolicyService` garantiza que cada usuario staff tenga una policy activa (crea **INDIVIDUAL** vacía si falta). Usado en create, update y generate credentials de staff.
- feature/153. **Límite de entradas CardUPSM:** máximo **40** filas combinadas de `upkeyList` + `blackList` por encode (`CARD_UPSM_MAX_UPKEY_LIST_AND_BLACKLIST_ENTRIES`); 422 anticipado en `get-cardupsm-params` con log de warning.
- feature/153. **Utils:** `card-uids-match.util.ts`, `active-keycard-credentials.util.ts`, `existing-keycard-credential-error.util.ts`, `access-credential-matches-card-uid.util.ts`.
- feature/153. **Docs:** [`src/lib/cardosaccess/README.md`](src/lib/cardosaccess/README.md) — UPSM `list` vs `blackList`, exclusión de la misma tarjeta al encode, ejemplo multi-reserva y limitaciones conocidas.
- feature/153. **Tests:** `generate-card-upsm-params.lib.spec.ts`, `resolve-keycard-offline-blacklist-uids.service.spec.ts`, `get-cardupsm-params.use-case.spec.ts`, `card-uid-to-hex.util.spec.ts`, `create-keycard-offline.use-case.spec.ts`, `create-access-credential.use-case.spec.ts`, `resolve-access-scope-ids.util.spec.ts`, `staff-update-user.use-case.spec.ts` (`EnsureStaffUserAccessPolicyService`).

- feature/154. **Tests:** `pin-online-offline-fallback.util.spec.ts`; `create-access-key.use-case.spec.ts` comprueba el tipo de key en fallback.

- feature/154. **`LookupAccessKeyByCardUidService`:** lookup compartido de UIDs físicos de keycard; resuelve keys `KEYCARD_ONLINE` y `KEYCARD_OFFLINE` con candidatos decimal, hex y byte-reversed (`card-uid-lookup-candidates.util.ts`).
- **Tests:** `card-uid-lookup-candidates.util.spec.ts`, `hotel-lookup-access-by-card-uid.use-case.spec.ts` (integración del lookup), `pick-latest-access-key-by-card-uid.util.spec.ts`.

### Fixed

- feature/153. **Staff generate credentials — resolución de access policy:** ignora policies embebidas inactivas o ausentes (p. ej. filas legacy admin/root), verifica la policy vía GET, lista por owner como fallback y crea una policy INDIVIDUAL o basada en perfil si no hay ninguna activa.
- feature/153. **Staff siempre tiene access policy:** create staff provisiona siempre una policy INDIVIDUAL vacía; update staff asegura policy activa al guardar; generate credentials sincroniza la infraestructura del perfil cuando la policy está vacía.
- feature/153. **Staff una sola keycard:** `CreateAccessCredentialUseCase` impone una sola KEYCARD_OFFLINE/ONLINE activa por policy — **422 `EXISTING_KEYCARD_CREDENTIAL`** salvo `invalidatePreviousAccessCredentials=true`. La re-emisión de la misma tarjeta evita el auto-bloqueo por blacklist.
- feature/153. **Resolver `blackList` KEYCARD_OFFLINE:** incluye keys **activas** grabadas con validez solapada (no solo invalidadas) y hace match de spaces en credential **o** access policy — corrige el check-in hotel donde el delete de la policy en conflicto no dejaba filas de access-key pero el UID físico seguía activo en otro sitio.
- feature/153. **Re-emisión misma tarjeta:** `excludeBlackListUids` / `excludeCardUid` al generar UPSM; el cliente web filtra `blackList` en el encode cuando conoce el UID del lector (ver `osaccess2-web`).

- feature/154. **Listado reservas hotel — contador `closedReservations`:** la query total usa `includeDeleted=true` para incluir estancias soft-deleted (canceladas) en el contador del toggle “Show all reservations”.
- feature/154. **GET detalle reserva hotel:** el controller `hotel-get-access-policy` tipaba la query como `Omit<Dto, 'id'>` y saltaba los transforms del DTO; `includeDeleted=true` se ignoraba y las estancias soft-deleted devolvían 404. Ahora usa `HotelGetAccessPolicyDto` (alineado con staff/core).
- feature/154. **GET detalle access-credential hotel:** mismo problema de `Omit<Dto, 'id'>` en el tipado de query; corregido a `HotelGetAccessCredentialDto` para que `includeDeleted` funcione con credentials hijas revocadas.

### Changed

- feature/154. **Tipado del fallback PIN online → offline:** el fallback exitoso por cerradura re-tipa `AccessKey` a `PIN_CODE_OFFLINE`; las credentials mixtas mantienen `PIN_CODE_ONLINE` a nivel credential; si todo es offline se promociona la credential a `PIN_CODE_OFFLINE`. Delete/cascade invalidation enruta por `AccessKey.type`. Helpers compartidos: `pin-online-offline-fallback.util.ts`, `ReconcilePinOnlineCredentialTypeService`.
- feature/154. **Docs:** `ACCESS-CREDENTIALS.md` — tipos de key PIN online/offline mixtos y enrutado del delete.

- feature/153. **Flujo create KEYCARD_OFFLINE:** la invalidación de tarjetas físicas previas ocurre en el **create de credential** (UPSM `blackList`), no en `DeleteKeycardOfflineUseCase`.
- feature/153. **Validación CardUPSM:** el tope solo por lock-slot se sustituye por el límite combinado `list` + `blackList` (ver Added).
- feature/153. **Docs:** `ACCESS-CREDENTIALS.md`, `HOTEL-CHECK-IN.md` — comportamiento de `blackList`, `KEYCARD_UID_BLACKLISTED`, orden de conflictos en hotel y validación temprana del UID.
- feature/153. **Docs:** [`src/lib/cardosaccess/README.md`](src/lib/cardosaccess/README.md) — límite de 40 entradas del encoder.

- feature/154. **Endpoints lookup por card UID:** hotel y staff `lookup-by-card-uid` usan `LookupAccessKeyByCardUidService` en lugar de match exacto por `value` (corrige tarjetas guardadas como hex o UIDs decimal offline).
- feature/154. **Lookup card UID — key más reciente:** si un UID físico se reutilizó, el lookup devuelve la access key grabada/actualizada más reciente (no la online activa más antigua).

## [1.4.0] 13/07/26

### Added

- feature/154. **`GET /v1/extensions/hotel/access-keys/lookup-by-card-uid`:** resolves hotel access by physical keycard UID (decimal string on KEYCARD_ONLINE access keys); returns access key, credential, reservation (policy + owner + spaces). Right: `hotel.reservations.list`.
- feature/154. **`GET /v1/extensions/staff/access-keys/lookup-by-card-uid`:** staff card UID lookup (mirror of hotel endpoint). Right: `staff.users.list`.
- feature/154. **Tests:** `staff-lookup-access-by-card-uid.use-case.spec.ts`.
- feature/154. **Util `tenant-timezone.util.ts`:** conversión UTC ↔ hora local del tenant (`tenant.timeZone`) en límites de integración (Omnilock, CardOSAccess UPSM) y formateo de fechas en emails (`reservationFrom` / `reservationTo`).
- feature/154. **Tests:** `tenant-timezone.util.spec.ts`.
- feature/154. **TT Lock offline:** golden tests con dos cerraduras verificadas en hardware (`2120375`, `4810229`); documentación en `src/lib/sciener/tt-lock/README.md`.

### Changed

- feature/154. **Modelos de access-key (online/offline):** `validFrom` / `validTo` se convierten a epoch local al llamar Omnilock o generar UPSM; TT Lock offline usa los instantes UTC de BD sin conversión. La BD y la API siguen en UTC.
- feature/154. **Colas online (`useQueues`):** el payload de `AccessProvisioningTask` persiste `startDate` / `endDate` en epoch UTC; el consumidor Lambda debe aplicar `tenant.timeZone` antes de Omnilock.
- feature/154. **Emails PIN / MOBILE_KEY:** `formatReservationDateForEmail()` muestra check-in/check-out en hora local del tenant e idioma de plantilla.
- feature/154. **Check-in hotel (web):** `buildCheckinValidityRange` sends UTC from tenant-local wall clock; see `osaccess2-web/src/shared/timezone/README.md`.
- feature/154. **Guest reservation `GET`:** response includes `timeZone` (IANA) alongside UTC `validFrom`/`validTo` for public UI formatting.
- feature/154. **Docs:** timezone sections in `ACCESS-CREDENTIALS.md`, `HOTEL-CHECK-IN.md`, `GUEST-RESERVATIONS.md`; TT Lock limitations and deployment conditions in `src/lib/sciener/tt-lock/README.md`; check-in flow in `hotel/README.md` (web).

- feature/154. **Migración `1779700000000-feature_154_settings_operational_defaults`:** backfill de dígitos de habitación y sectores de tarjeta; default de `hasStaffSchedulersExtension` en false.
- feature/154. **Util `settings-defaults.util.ts`:** única fuente de defaults operativos; aplicados al leer en `GetSettingsUseCase`.
- feature/154. **`list-spaces` floor/building context:** batch-loads floor and building for every listed space from `floorId` (independent of `includeRelations`).
- feature/154. **Tests:** `settings-defaults.util.spec.ts`, `list-spaces.use-case.spec.ts`.

### Changed

- feature/154. **`GetSettingsUseCase`:** aplica `applySettingsDefaults()` en lecturas (session, PUT, use cases internos).
- feature/154. **`launch-tenant-seed`:** usa `TENANT_SEED_SETTINGS_DEFAULTS`; habitación de ejemplo `Single bed`; lock slot `Entrance`.
- feature/154. **`list-floors` / `get-floor`:** `ensureDeferredRelationJoinColumns` when partial `fields` are requested with relations.

### Fixed

- feature/154. **Infrastructure rooms table:** building and floor columns populate in list and edit dialog (API always returns `floor.building`; web enriches as fallback).

## [1.3.5] 12/07/26

### Added

- feature/154. **Checkout hotel:** `POST /v1/extensions/hotel/access-policies/:id/checkout` — registra `checkOutAt`, revoca credenciales y conserva el historial de la estancia (sin `deletedAt`).
- feature/154. **Check-in con credenciales:** `POST /check-in` fija `checkInAt` al `validFrom` de la estancia cuando se crean credenciales.
- feature/154. **Conflictos de reserva:** `access-policy-reservation-conflict.util.ts`, código de error `CONFLICTING_RESERVATIONS`, flags de check-in `skipWarningForConflictingAccessPolicies` / `invalidateConflictingAccessPolicies`.
- feature/154. **Filtro reservas abiertas:** `ListAccessPolicyDto.openReservationsOnly` — estancias activas sin checkout y no vencidas respecto a `validTo`.
- feature/154. **Contador reservas cerradas:** `meta.counts.closedReservations` en el listado hotel cuando `openReservationsOnly=true`.
- feature/154. **Extensiones de credenciales de acceso:** cinco flags en settings alineados 1:1 con `MOBILE_KEY`, `PIN_CODE_ONLINE`, `PIN_CODE_OFFLINE`, `KEYCARD_OFFLINE` y `KEYCARD_ONLINE`; migración `1779500000000-feature_154_access_credential_extensions`.
- feature/154. **Migración tenant → settings:** `1779600000000-feature_154_move_tenant_fields_to_settings` — `preferredLanguage`, `infrastructureCodeDigitsForRoomSpaces` y `cardEncoderSectors` pasan de `tenant` a `settings`.
- feature/154. **Migración `1779700000000-feature_154_settings_operational_defaults`:** backfill de dígitos de habitación y sectores de tarjeta; default de `hasStaffSchedulersExtension` en false.
- feature/154. **Util `settings-defaults.util.ts`:** única fuente de defaults operativos; se aplican al leer en `GetSettingsUseCase` (session, use cases internos, PUT).
- feature/154. **Util `get-active-settings.util.ts`:** `getActiveSettings()` carga el singleton activo vía `GetSettingsUseCase` (lecturas internas; `ListSettingsUseCase` queda solo para HTTP list).
- feature/154. **Bloqueo por extensión:** `CreateAccessCredentialUseCase` rechaza tipos de credencial deshabilitados (422).
- feature/154. **Extensiones en Problem Details:** `HttpExceptionFilter` reenvía `extensions` en 422 (p. ej. `conflictingAccessPolicyIds`).
- feature/154. **Idioma de plantillas de email:** `resolveAccessCredentialEmailLanguage()`; `emailLanguage` opcional en DTOs de check-in hotel y create-access-credential; fallback a `settings.preferredLanguage`.
- feature/154. **Docs:** `HOTEL-CHECK-IN.md`, `HOTEL-RESERVATIONS.md`, `SETTINGS.md`; `ACCESS-CREDENTIALS.md` — flags de extensión, MIFARE Classic por defecto, parámetros de email PIN, `settings.preferredLanguage`.
- feature/154. **Tests:** `access-policy-reservation-conflict.util.spec.ts`; `openReservationsOnly` y búsqueda ampliada en `list-access-policy.use-case.spec.ts`; `hotel-list-access-policies.use-case.spec.ts`; `generate-hotel-check-in.use-case.spec.ts`; `access-credential-extension.util.spec.ts`; `marketplace-extension-flags.util.spec.ts`; `update-settings.use-case.spec.ts`; `launch-tenant-seed.use-case.spec.ts`; `settings-defaults.util.spec.ts`; specs de idioma de email y PIN.

### Changed

- feature/154. **Ocupación y conflictos tras checkout:** `findOverlappingReservedAccessPolicies` excluye políticas con `checkOutAt`; las habitaciones vuelven a estar disponibles en check-in después del checkout.
- feature/154. **Búsqueda de reservas:** el parámetro `search` del listado también filtra por email del huésped y código de habitación vinculada, además del código de reserva.
- feature/154. **Alcance de conflictos hotel:** ocupación e invalidación consultan solo estancias HOTEL (más filas legacy de propietario invitado); evita borrar políticas no relacionadas.
- feature/154. **Create access-policy:** persiste `isReserved` y `extension` desde el DTO.
- feature/154. **Migración unificada `1779400000000-feature_154_access_types_use_queues_singletons`:** squash 177940–177990 para despliegue desde `production` (177930).
- feature/154. **`Tenant` singleton:** `POST /v1/tenant` devuelve **409** si ya existe fila activa; índice único parcial `IDX_tenant_singleton_active`.
- feature/154. **Lecturas internas de settings:** use cases de credenciales, email, locks, card UPSM, check-in hotel y staff usan `GetSettingsUseCase` + `getActiveSettings` (no `ListSettingsUseCase`).
- feature/154. **`SelectEmailTemplateAndSendUseCase`:** búsqueda de plantilla por idioma con fallback a inglés.
- feature/154. **`SendAccessCredentialPinEmailUseCase`:** etiquetas de habitación + lock slot, `recipientName`, idioma desde settings.
- feature/154. **`get-lock-params` / `get-cardupsm-params`:** `cardEncoderSectors` desde settings.
- feature/154. **`generate-hotel-check-in`:** dígitos de código de habitación desde `settings.infrastructureCodeDigitsForRoomSpaces`.
- feature/154. **DTOs / entidades:** `preferredLanguage`, `infrastructureCodeDigitsForRoomSpaces` y `cardEncoderSectors` eliminados de tenant; añadidos a settings y DTOs create/update.
- feature/154. **`launch-tenant-seed` / root initialize:** seed de settings con idioma preferido y dígitos de infraestructura.
- feature/154. **`launch-tenant-seed`:** seed con dígitos de habitación (4), sectores de tarjeta y `hasStaffSchedulersExtension` false por defecto.
- feature/154. **`PUT /v1/settings`:** flags de marketplace (`has*Extension`) solo persisten si el usuario es Root; Admin y demás roles con `organization.tenant.update` solo actualizan configuración operativa.
- feature/154. **`package.json`:** `start:*` define `NODE_OPTIONS=--use-system-ca`.

### Fixed

- feature/154. **Tenant seed:** asignación del rol Root vía relación TypeORM (no `roleId` directo) y Master Access solo al admin (Root inmutable).
- feature/154. **Settings operativos NULL:** dígitos de habitación y sectores de tarjeta devuelven defaults en GET/list/session; seed persiste valores por defecto.
- feature/154. **Ocupación check-in tras checkout:** estancias con `checkOutAt` ya no bloquean habitaciones en `GET /check-in/occupancy` ni en conflictos de reserva.
- feature/154. **Módulo check-in hotel:** import de `RepositoryModule` (use-case de ocupación devolvía 500).
- feature/154. **Email PIN staff:** Handlebars `"recipientName" not defined`.
- feature/154. **Etiquetas de habitación en email PIN:** `passwordApp` incluye código + nombre de habitación.
- feature/154. **Check-in hotel:** email de huésped obligatorio para PIN / mobile key (teléfono solo no basta).
- feature/154. **Email PIN offline:** envía cuando todas las keys tienen `value`.
- feature/154. **Selección de plantilla de email:** idioma incorrecto cuando existían varias plantillas.

## [1.3.4] 11/07/26

### Added

- feature/154. **Métricas Prometheus:** `GET /metrics` (`VERSION_NEUTRAL`, convención Prometheus) con `prom-client` — contador/latencia HTTP (`osaccess2_http_requests_total`, `osaccess2_http_request_duration_seconds`) y métricas default de proceso/Node.js (`osaccess2_process_*`, `osaccess2_nodejs_*`).
- feature/154. **`HttpMetricsInterceptor`:** registro global de peticiones HTTP (excluye `/health` y `/metrics`).
- feature/154. **`MetricsAuthGuard`:** protección opcional con `METRICS_API_KEY` (`x-metrics-api-key` o `Authorization: Bearer`).
- feature/154. **Config:** `METRICS_ENABLED` (default `true`), `METRICS_API_KEY` opcional.
- feature/154. **Util compartida:** `timing-safe-equal.util.ts` (reutilizada por Upkey guard).
- feature/154. **Tests:** `metrics.service`, `metrics.controller`, `metrics-auth.guard` (con/sin clave).
- feature/154. **PIN email:** `SendAccessCredentialPinEmailUseCase` + `access-credential-pin-email.util.ts`; envío diferido para `PIN_CODE_ONLINE` (cola/sync) e inmediato para `PIN_CODE_OFFLINE`; el correo espera a que **todas** las cerraduras estén listas y envía **todos** los PIN (`passwordApp` + `passcodes[]`).
- feature/154. **PIN online → offline fallback:** por cerradura en `create-access-key` (sync) y `AccessKeyPinOnlinePostUpdateService` (callback de cola).
- feature/154. **`Settings` singleton:** migración `1779800000000` consolida filas duplicadas y añade índice único parcial; `POST /v1/settings` devuelve **409** si ya existe una fila activa.

- feature/154. **Health:** `GET /health` sin prefijo `/v1` (`VERSION_NEUTRAL`), alineado con probes estándar (K8s, ALB).
- feature/154. **`ObservabilityModule` (shared):** expone `MetricsController`, interceptor HTTP de métricas y timeout global (30 s).
- feature/154. **Bootstrap:** warn si `METRICS_ENABLED=true` y `METRICS_API_KEY` vacío (endpoint público); ya no aborta en producción.
- feature/154. **Swagger / CORS:** header `x-metrics-api-key` documentado.
- feature/154. **E2E / docs:** rutas de health actualizadas a `/health` (`run-all.js`, `health.test.js`, `test/README.md`, `ARCHITECTURE.md`).
- feature/154. **`ACCESS-CREDENTIALS.md`:** PIN online = misma contraseña en todas las cerraduras (Omnilock); PIN offline y fallback offline = PIN **distinto por cerradura**; reglas de email y UPSM keycard documentadas; `useQueues` en **Settings** (`PUT /settings/:id`).
- feature/154. **Check-in / generate:** `PIN_CODE_OFFLINE` requiere contacto (email/teléfono) en hotel check-in; staff/hotel generate reenvían `email` al crear PIN offline.
- feature/154. **`create-access-credential`:** email PIN desacoplado de MOBILE_KEY; no envía PIN online mientras la cola o Omnilock no hayan terminado.
- feature/154. **`useQueues` en Settings:** la opción de colas online pasa de `tenant` a `settings`; `CreateAccessKeyUseCase` / `CreateAccessCredentialUseCase` leen `settings.useQueues` vía `GetSettingsUseCase`; `settingsUseOnlineAccessQueues()` sustituye la lectura desde tenant.
- feature/154. **E2E:** `online-access-queues.test.js` usa `GET/PUT /v1/settings` en lugar de tenant para `useQueues`.

### Fixed

- feature/154. **`MetricsAuthGuard`:** con `METRICS_API_KEY` vacío, `/metrics` accesible sin autenticación.
- feature/154. **`CreateKeycardOfflineUseCase`:** ya no genera UPSM con una sola cerradura; alinea con `get-cardupsm-params` / `create-access-credential`.

## [1.3.3] 11/07/26

### Added

- feature/154. **Colas online (`tenant.useQueues`):** aprovisionamiento asíncrono de credenciales `PIN_CODE_ONLINE` / `KEYCARD_ONLINE` vía `AccessProvisioningTask` (`online-access-key-provision`).
- **Tenant API:** controladores `GetTenantController` y `UpdateTenantController` registrados en `TenantModule` (`GET/PUT /v1/tenant`).
- feature/154. **Protección IAM root/admin:** util `iam-root-protection.ts`; resolución de rol por `roleId` en delete/update user cuando la relación no viene cargada.
- feature/154. **Tests E2E:** `online-access-queues.test.js`; script `test/scripts/repair-root-user.js` para restaurar root parcial en dev.
- feature/154. **Helpers E2E:** `e2e-buildings.js` (`ensureActiveBuildingCapacity`, `resolveBuildingForTests`); preparación global de capacidad en `run-all.js`.

### Changed

- feature/154. **`StaffCreateUserUseCase`:** respeta contraseña explícita en el DTO (no genera aleatoria ni envía email); auto-genera solo si falta password.
- feature/154. **`UpdateAccessPolicyUseCase`:** valida `validFrom < validTo` al actualizar fechas.
- feature/154. **`StaffGetAccessCredentialUseCase`:** resuelve `extension` cuando la respuesta usa field selection (evita 422 falso).
- feature/154. **`CreateSpaceUseCase`:** crea SubSpace DEFAULT inline (sin DI circular); re-lanza `ConflictException` correctamente.
- feature/154. **Tests E2E:** `rbac-rights` (40 tests, logins RBAC, wildcard building); `roles` (`includeUsers=true`); `users` (auto-password); field/`includeRelations` en staff access-\*; `run-all` con `spawnSync` (Windows).

### Fixed

- feature/154. **Root user:** no se puede borrar/actualizar sin rol cargado; mensaje 403 correcto en RBAC E2E.
- feature/154. **Facilities cascade delete/create:** inyección directa del use case hijo en la cadena delete (building → floor → space → sub-space → lock-slot → lock); SubSpace DEFAULT inline en `CreateSpaceUseCase`; validación duplicate DEFAULT vía count en BD.
- feature/154. **`ListSpacesUseCase`:** carga batch de nested children (`subSpaces.lockSlots.keys`) sin joins ambiguos.
- feature/154. **`run-all.js`:** suites no marcadas OK con 0 tests y fallos reales; exit code Windows post-`process.exit`.
- feature/154. **E2E staff create user:** login de usuarios de prueba con password conocida (`hasOSAccessAccount` + password explícita).
- feature/154. **E2E spaces/subspaces:** códigos de habitación dentro de rango `integer`; duplicate DEFAULT alineado con auto-creación en POST `/spaces`.

## [1.3.2] 10/07/26

### Added

- feature/154. **Credenciales de acceso — convención ONLINE/OFFLINE:** cinco tipos (`MOBILE_KEY`, `PIN_CODE_ONLINE`, `PIN_CODE_OFFLINE`, `KEYCARD_OFFLINE`, `KEYCARD_ONLINE`); modelos por tipo bajo `access-keys/models/` (create + delete por tipo).
- feature/154. **`DeletePinCodeOfflineUseCase`:** invalidación local de keys PIN offline (sin llamada a Omnilock).
- feature/154. **Migración `1779500000000`:** `MOBILE_ACCESS_KEY` → `MOBILE_KEY`; `SEND_MOBILE_ACCESS_KEYS` → `SEND_MOBILE_KEYS` en `email_template`.
- feature/154. **Documentación:** [`src/modules/core/access/ACCESS-CREDENTIALS.md`](src/modules/core/access/ACCESS-CREDENTIALS.md).
- feature/154. **Tests:** specs para `create/delete-pin-code-offline`, `hotel-generate-user-access-credentials`, routing ampliado en `delete-access-key` y `staff-generate`.

### Changed

- feature/154. **Migración `1779400000000`:** `PIN_CODE` → `PIN_CODE_ONLINE`; tipos legacy de keycard → `KEYCARD_OFFLINE` / `KEYCARD_ONLINE`; `down()` revierte sin colapsar `PIN_CODE_OFFLINE`.
- feature/154. **DTOs generate (staff/hotel):** flags `createPinCodeOnline`, `createPinCodeOffline`, `createKeycardOnline`, `createKeycardOffline`, `createMobileKey`; alias deprecated `createPinCode`.
- feature/154. **Rutas HTTP:** `access-keys/mobile-key`, `access-keys/pin-code-online` (normalizadas).
- feature/154. **Lib TT Lock offline:** mensajes de error y JSDoc en inglés.

### Fixed

- feature/154. **`delete-access-key`:** cableado de `KEYCARD_OFFLINE` y `PIN_CODE_OFFLINE` en invalidación externa.
- feature/154. **Migración 177950:** registrada en `src/migrations/migrations.ts`.
- feature/154. **Staff generate:** reenvía `user.email` al crear `PIN_CODE_ONLINE` para envío de PIN por correo.
- feature/154. **create-access-credential:** email solo para `PIN_CODE_ONLINE` (no `PIN_CODE_OFFLINE` en check-in mixto).
- feature/154. **Staff generate:** continúa con tipos restantes ante fallo parcial; lanza error solo si fallan todos.

## [1.3.1] 07/07/26

### Added

- **Auth Upkey:** usuarios con rol **Root** pueden acceder a rutas `@UpkeyAuth()` sin `x-upkey-api-key` (acceso directo a Omnilock además del flujo de integración Upkey).

### Changed

- **Auth Upkey:** separación de headers — `x-api-key` reservado para API key de usuario (alternativa a JWT, validada contra `User.apiKey`); integración Upkey exige `x-upkey-api-key` (`UPKEY_INTEGRATION_API_KEY`). Rutas `@UpkeyAuth()` aceptan JWT o `x-api-key` de usuario más tenant; Swagger y CORS actualizados.

## [1.3.0] 06/07/26

### Added

- **Rate limiting:** módulo global `RateLimitModule` (`@nestjs/throttler`); throttling por usuario autenticado (`tenant:user:{id}`) o por IP (`tenant:ip:{ip}`); variables `RATE_LIMIT_ENABLED`, `RATE_LIMIT_TTL_MS` y `RATE_LIMIT_MAX_PER_USER` en config y `.env.example`.
- **Health:** `@SkipThrottle()` en `GET /health` para excluir el endpoint del límite de peticiones.
- **Producción:** `trust proxy` en Express para resolver la IP real detrás de proxy inverso.
- **RBAC — debug Omnilock:** permiso `debugTools.omnilock.list` (solo Root) en catálogo de derechos.
- **Omnilock — keys:** `GET /v1/integrations/omnilock/key/list` (proxy `key/list` con credenciales del tenant).
- **Omnilock — gateways:** `GET /v1/integrations/omnilock/gateway/listByLock` (gateways por lock con RSSI).
- **Tests:** `resolve-rate-limit-tracker.util.spec.ts`; ampliación de specs en `omnilock-get-lock-detail`.

### Changed

- **Integración Omnilock (debug):** endpoints de proxy (`cards`, `gateways`, `locks`, `keys`) protegidos con `@RequireRights('debugTools.omnilock.list')`.
- **Gateways module:** reorganización de imports y registro de servicios; utilidades `gateway-omnilock-*` migradas de `type` a `interface`.
- **Utilidades Omnilock/cobertura:** manejo consistente de propiedades opcionales en resolución de gateways, match y cobertura RSSI.
- **Migración `1779300000000-device_omnilock_raw_coverage`:** formato y legibilidad.
- **Varios use cases:** formato uniforme en access credentials, guest reservations, tenant seed, space groups, buildings y lock slots.

### Fixed

- **ESLint:** corrección de `eqeqeq` (comparaciones estrictas `===`/`!==`), orden de miembros en `launch-tenant-seed` y variable sin usar en `repository.util`.

## [1.2.0] 04/06/26

### Added

- **Hotel — guest reservations:** `GET /v1/extensions/hotel/guest-reservations/:code` devuelve espacios, subespacios con lock slots de la credencial móvil y metadatos de validez (`hasCredential`, `hasKeys`, `keysCount`).
- **`guest-reservation.shared`:** utilidades compartidas (`normalizeGuestReservationCode`, `findMobileAccessCredential`, `buildSubSpacesWithLockSlots`) para resolución de puertas por llaves y subespacios.
- **Tenant seed:** perfil de acceso **Master Access** (STAFF, alcance por edificio con todos los `buildingIds` del tenant) y asignación a usuarios root y admin.
- **Lock slots:** campo `isSecurityDevice` (entity, DTOs, migración `1779200000000-add_lock_slot_is_security_device`).
- **Gateways — Omnilock:** `GatewayOmnilockEnrichmentService`; `connectivity` enriquecido en list/get (`includeOmnilockConnectivity`); locks en rango del gateway vía Omnilock.
- **Staff users:** `password` opcional en `PUT .../extensions/staff/users/:id` (solo el propio usuario); envío de credenciales por plantilla `SEND_PROVISIONAL_LOGIN_CREDENTIALS` también en reset (fallback SES si no hay plantilla).
- **Space groups — áreas comunes por defecto:** `GET/PUT /v1/spaces/:id/default-common-areas` (habitación) y `GET/PUT /v1/spaces/:id/linked-rooms` (área común); grupo interno por habitación (`default-common-areas:room:{id}`) vía relación existente `spaceGroups`.
- **Locks — listado:** filtro `lockSlotIds` en `GET /v1/locks`.
- **Gateways — sync Omnilock:** `POST /v1/gateways/:id/sync-omnilock` y `POST /v1/gateways/sync-omnilock` (estado online + caché `rawLockCoverage`).
- **Dispositivos — caché Omnilock:** migración `1779300000000-device_omnilock_raw_coverage` (`raw_gateway_coverage`, `raw_lock_coverage`, `last_online_at`; elimina columnas `best_rssi*` en lock).

### Changed

- **`get-access-policy`:** `leftJoinAndSelect` para relaciones M2M y `accessCredentials` (espacios, subespacios, credenciales, owner, createdBy).
- **`create-access-policy`:** persistencia explícita de relaciones M2M; asignación de `validFrom` / `validTo`; validación de lock slot por `lockId` además de `lock`.
- **`list-lock-slots`:** resolución de `spaceIds` vía `ListSubSpacesUseCase` (incluye subespacios hijos).
- **`get-access-credential` / `get-lock-slot`:** carga eager de `accessPolicy`, `lock` y relaciones necesarias para creación de llaves.
- **`create-access-credential`:** listado de lock slots con relación `lock` al generar keys.
- **`repository.util`:** carga diferida de relaciones (`loadOne`/`loadMany`); `COUNT(DISTINCT)` con JOINs; filtros FK sin JOIN (`applyManyToOneIdFilter`). Listados migrados: floors, spaces, sub-spaces, lock-slots, access-keys, access-policies.
- **`repository.service`:** `relationLoadStrategy: 'query'`.
- **Staff create user:** contraseña OSAccess generada en servidor y enviada por correo (no expuesta en respuesta).
- **Locks / gateways — Omnilock sync:** persistencia de listas JSON de cobertura (`gateway/listByLock`, locks en rango); `connectivity` derivado en lectura; `LockOmnilockSyncService` y utilidades compartidas `omnilock-coverage.util`.
- **Locks — inicialización (`POST /v1/locks`):** registro con `data` (Omnilock `lock/initialize`) o `manualExternalId` (cerradura ya en Omnilock); enlace al slot tras `save`; `hasSuccessInitialization` vía `PUT /locks/:id/mark-initialization`.

### Fixed

- **Check-in hotel (422):** «There is no valid LockSlot» al resolver espacios con subespacios anidados.
- **Políticas de acceso:** espacios y fechas `validFrom`/`validTo` nulas tras create por campos DTO-only en `repository.create()`.
- **Credenciales / llaves:** fallos por `accessPolicy.isActive` undefined y `lockSlot.lock` no cargado en flujos de create key.
- **Guest reservation:** página huésped sin puertas pese a reserva válida — filtrado de lock slots por llaves de la credencial móvil y enriquecimiento de `spaceId` en subespacios.
- **Listados TypeORM:** referencias ambiguas (`column "X_id" is ambiguous`) y errores `missing FROM-clause` en queries con relaciones anidadas.
- **Check-in hotel — credencial tarjeta vacía:** `KEYCARD_OFFLINE` fallaba con «There are no LockSlots with locks» al exigir `lock.externalId` sin relación hidratada; filtro alineado con `create-access-policy` / `create-ic-card` (`lockId`).
- **Credenciales tarjeta (UPSM):** un único payload UPSM por credencial reutilizado en todas las keys (`create-access-credential`, `create-access-key`, `isCardUpsmPayloadJson`).
- **`get-cardupsm-params`:** resolución de lock slots vía `GetLockSlotUseCase` en lugar de listado masivo (evita ambigüedad SQL tras carga diferida de `lock`).
- **Locks — create:** PK duplicada y 500 al enlazar slot — no asignar `lockSlot` antes del `save`; limpieza de `lockId` obsoleto; conflicto solo con locks activos; reintentos tras fallo parcial podían dejar locks huérfanos en BD.
- **Locks — delete:** desvinculación del lock slot (`relation.lock.set(null)`) al soft-delete.
- **Lock slots — update:** enlace `lockId` vía API de relaciones TypeORM (`lockId` es `@RelationId`, no columna actualizable con `RepositoryUtils.update`).
- **Staff — generate credentials:** respuesta con credenciales completas (`keys`, `keyResult`) para el asistente de grabación en web.
- **Space groups — default common areas:** `setRoomDefaultCommonAreas` sincroniza relación M2M con `.add()` / `.remove()` (`.set()` no válido en `spaceGroups.spaces`); respuestas con `buildListResponse` (`meta.timestamp`).

## [1.1.0] 20/05/26

### Added

- **Locks — estado Omnilock en BD:** columnas `battery`, `battery_updated_at`, `best_rssi`, `best_rssi_updated_at`, `best_rssi_last_signal_at` (migración `1779100000000-add_lock_omnilock_status_columns`).
- **`LockOmnilockSyncService`:** sincroniza `lock/detail` y `gateway/listByLock`; persiste batería, mejor RSSI y marcas de tiempo.
- **Endpoints:** `POST /v1/locks/:id/sync-omnilock` (un lock) y `POST /v1/locks/sync-omnilock` (todos con `externalId`) incluyen metadatos, batería y caché de cobertura. Eliminado `POST /v1/locks/:id/sync`.
- **Extensión Upkey (Omnilock):** módulo `extensions/upkey` con proxies para cerraduras, contraseñas, gateways y tarjetas (`extensions/upkey/omnilock/...`); `GET extensions/upkey/locks/initialize-params`.
- **Auth Upkey:** `UpkeyAuthGuard` + `@UpkeyAuth()` en `src/shared/auth/` (JWT + `x-tenant-id` + `x-api-key`); `UPKEY_INTEGRATION_API_KEY` en config y `.env.example`.
- **Integración Omnilock:** listado de contraseñas de cerradura en submódulo `locks` (`omnilock-list-lock-passwords`).
- **Email templates:** permisos en catálogo RBAC; tests `email-templates-rights.spec.ts`; util de envío de credenciales OS Access en Staff.
- **E2E:** `test/upkey-auth.e2e-spec.ts` (`npm run test:e2e:upkey-auth`).

### Changed

- **List/get lock:** eliminado el enriquecimiento en tiempo real (`includeOmnilockStatus`); el listado lee columnas persistidas.
- **Sync Omnilock:** la batería y `battery_updated_at` solo se actualizan si el % cambia; `best_rssi_updated_at` se actualiza en cada sync con gateways; `best_rssi_last_signal_at` solo cuando hay señal; `best_rssi` se limpia si no hay RSSI.
- **Email templates (core):** eliminados create/update/delete/send locales; flujo reducido a list/get/pull/update y envío selectivo.
- **Staff users:** creación y envío de credenciales usan plantillas de email del tenant cuando aplica.

### Fixed

- **Migraciones:** registro unificado de columnas Omnilock en `src/migrations/migrations.ts` (una sola migración).
- **ESLint:** corrección de `eqeqeq`, imports duplicados, tipos de retorno y orden de miembros en clases.
- **Tests:** `delete-user.use-case.spec.ts` alineado con protección de borrado de usuario Admin.

### Removed

- Suite E2E legacy `test/email-templates.test.js` (cobertura sustituida por RBAC/unit tests).

## [1.0.0] 18/05/2026

### Added

- **RBAC con `role.rights` (JSONB):** catálogo cerrado en `src/modules/core/iam/rights/rights-catalog.ts`, validación `@IsValidRights`, interceptor `RightsEnforcementInterceptor` (post-carga de rol), presets Root/Admin/Operator/Guest.
- **Protección sistema:** roles Root/Admin y usuario Root inmutables; HTTP logs (`observability.httpLogs.*`) solo rol Root.
- **Tests:** `npm run test:rbac:unit`, `npm run test:rbac:e2e`; suites `staff-roles.test.js`, `rbac-rights.test.js` con cleanup vía `test/helpers/e2e-cleanup.js`.
- **Documentación:** `src/modules/core/iam/rights/README.md`, `test/RBAC-E2E.md`; guía E2E ampliada en `test/README.md`.

### Changed

- **Versión 1.0.0** y migración tenant única (`init_tenant_schema`) para despliegue en limpio.
- **Roles Staff:** `POST/PUT /v1/extensions/staff/roles` requieren `rights: string[]` en create; mutaciones protegidas con `@RequireRights('staff.roles.*')`.
- **E2E:** rutas legacy (`/v1/users`, `/v1/permissions`, …) sustituidas por extensiones Staff/Hotel donde aplica; `run-all.js` espera health y excluye suites sin HTTP activo; health tests usan `response.body`.
- **E2E (mayo 2026):** suite completa alineada — 28 archivos / 651 tests; documentación de hallazgos en `test/RBAC-E2E.md` y tabla ampliada en `test/README.md`.
- **Access credentials include:** enum/query `ACCESS_KEYS` alineado con relación TypeORM `keys` (no `accessKeys` en validación).
- **Space groups DTOs:** `id` opcional en body para `POST/DELETE .../space-groups/:id/spaces`.
- **List spaces:** join anidado `lockSlots.keys` corregido.
- **Users:** `ChangeUserPasswordController` reactivado (`PUT /v1/users/:id/password`).

### Fixed

- E2E: bodies Staff sin `extension`; settings con nombres `*AccessCredential*`; roles E2E sin asignar usuario Root; revertir floor/space antes de cleanup en cascada en tests facilities.

### Removed

- `RightsGuard` como provider activo (sustituido por interceptor).

## [0.39.0] 09/05/2026

### Added

- `DevicesModule` and `InfrastructureModule` as submodules under **facilities** (`core/facilities/devices`, `core/facilities/infrastructure`): equipment (gateways, locks, card readers) separated from building/space topology (buildings, floors, spaces, lock-slots, etc.). `FacilitiesModule` imports and re-exports both.
- Domain documentation: `src/modules/core/facilities/FACILITIES.md` (English glossary).

### Changed

- Organization **extension-settings** consolidated as **settings**: module path `core/organization/settings/`, Nest `SettingsModule`, TypeORM entity class `Settings` mapped to tenant table **`settings`** (migration `rename-extension-settings-to-settings` upgrades legacy **`extension_settings`**); tenant migrations wired explicitly via `src/migrations/tenant-migrations.ts` (globs omitted — unreliable under `nest`/`dist`). HTTP `/v1/settings`; session field `settings`. E2E `test/settings.test.js`.
- Absolute imports: `src/modules/core/facilities/devices/...` and `src/modules/core/facilities/infrastructure/...`. Relative imports in `access-profile.entity.ts` (`../../../facilities/infrastructure/...`).
- Gateway creation: `POST` / `CreateGatewayDto` requires only `macAddress`; `gatewaySlotId` removed.
- Gateway listing and lookup: dropped `includeRelations` tied to the former `gatewaySlot` resource.
- Core gateways: `PullGatewaysUseCase` + `POST /v1/gateways/pull-omnilock` (Omnilock pull; replaces prior extension route). Extension `extensions/facilities` submodules renamed to `DevicesModule` and `InfrastructureModule` (no `Facilities*` prefix on those Nest classes).
- **Staff extension** (formerly `staff-management`): Nest module folder `extensions/staff/`, aggregate module `StaffExtensionModule`, controllers under `extensions/staff/...`; DTO/controller/use-case class names use the `Staff*` prefix (`StaffUsersModule`, `StaffCreateUserUseCase`, etc.). Persisted tenant feature flag key **unchanged** (`hasStaffManagementExtension`). Entity `extension` discriminator values are **`STAFF`**, **`HOTEL`**, **`OFFICE`** (migration rewrites legacy `*_MANAGEMENT` rows).
- **Hotel extension** (formerly `hotel-management`): folder `extensions/hotel/`, `HotelExtensionModule`, routes `extensions/hotel/...` and `generate-hotel-check-in`; types `Hotel*`, `GenerateHotelCheckIn*`. Persisted flags/settings **unchanged** (`hasHotelManagementExtension`, `hotelManagementCheckIn*`, etc.). Entity `extension` value **`HOTEL`** (short form; migration updates legacy `HOTEL_MANAGEMENT`).

### Removed

- **gateway-slots** module (`GatewaySlot` entity, CRUD, controllers, module export). Removed `Gateway` ⇄ `GatewaySlot` relation (`gatewaySlot`, `gatewaySlotId`, related enum fields).
- HTTP test suite `test/gateway-slots.test.js` and references in `test/run-all.js` and `test/analyze.sh`.

## [0.38.0] 29/04/2026

### Added

- feature/144. Cambio a snake_case db naming strategy. /api/ removed.

## [0.37.0] 20/04/2026

### Added

- feature/143b. Gran refactor.
- feature/143b. `RequestContextService` (`Scope.REQUEST`) centraliza el acceso al contexto HTTP (`currentUser`, `tenant`, `tenantId`, `traceId`, `path`). Todos los use-cases de negocio usan `RequestContextService` en lugar de `@Inject(REQUEST)`.
- feature/143b. `@SkipTenantValidation()` decorator (`SetMetadata`) para marcar rutas que no requieren tenant. `TenantValidationInterceptor` lo consume con `Reflector.getAllAndOverride()`.
- feature/143b. Cache estático con TTL de 30 s en `UserValidationInterceptor`. Clave compuesta `tenantId:userId` para evitar fugas cross-tenant. Cache invalidado en `UnauthorizedException`.
- feature/143b. Suite de tests unitarios: 74 tests en 10 suites (buildings, session-management, validate-permission, delete-key, list-buildings).
- feature/143b. `relationId` añadido a todas las entidades.

### Changed

- feature/143b. `ApiKeyStrategy` reescrita: ya no usa un `Map` con claves en texto plano. Ahora consulta `User.apiKey` desde la base de datos del tenant usando `ContextIdFactory.getByRequest()` + `ModuleRef.resolve()` para resolver `RepositoryService` (request-scoped) desde el singleton de estrategia.
- feature/143b. API Key aceptada exclusivamente desde el header `x-api-key`. Eliminado soporte de `?apiKey=` en query string.
- feature/143b. `TenantValidationInterceptor`: errores de infraestructura retornan `ServiceUnavailableException` (503) en vez de `NotFoundException` (404). Elimina rutas hardcoded.
- feature/143b. `HttpResponseInterceptor`: añadido `Scope.REQUEST` y `ConsoleLoggerService`. Reemplaza `console.error` por logger estructurado.
- feature/143b. `process.env` centralizado: solo `src/config/index.ts` lee variables de entorno. El resto del código importa desde `src/config`.
- feature/143b. `main.ts` bootstrap: `JWT_SECRET` inseguro bloquea el arranque en producción (`process.exit(1)`); en desarrollo emite `logger.warn` pero permite continuar.
- feature/143b. Staff extension mejoras.
- feature/143b. Auth cookie.

## [0.36.0] 18/03/2025

### Added

- feature/138. Excluido Extension del Dto de Create y update de Hotel Managment y Staff Management. Añadidos tests. Se ha modificado Core create lock para que si se pasa manualExternalId no requiera data, lo obtiene de omnilock. Correcion de nombre Schedulers. Extension obligatorio en dto, mejora en conflict repository. Mas test.

## [0.35.0] 12/03/2025

### Added

- feature/135. Zones convertido a Building. Depuracion de extensions. Extension para Queues. Refactor de Data Store. Se expanden las extensiones para Hotel Management y Staff Management. Se crea Core/Jobs feature. Correciones en todas las pages de Hotel. Mejoras en session boostrap.
- feature/131. Middleware Email Templates.

## [0.34.0] 18/02/2025

### Added

- feature/129. Actualizar API Client de DOSAccessWeb para estar al dia con DOSAccessService V0.32.0+. Restructura de Hooks para centralizar los datos.
- feature/117. Marketplace con Datos reales. Solucionado en feature/129.
- feature/116. Actualizar Reservas del Hotel para utilizar datos reales. Solucionado en feature/129.

## [0.33.1] 11/02/2025

### Added

- feature/126. Swagger para Omnilock.

## [0.33.0] 11/02/2025

### Added

- feature/126. Agregar nuevos endpoints para inicializar Gateways de Omnilock en DOSAccessService. Añadido HttpLog a Omnilock Client y Omnilock Signin.

## [0.32.1] 10/02/2025

### Fix

- fix/. feature/125. Fix and logging for all access system.

## [0.32.0] 10/02/2025

### Added

- feature/125. Limpieza de creación de Method y Keys para diferentes metodos en DOSAccessService.
- feature/103. Refactorizar libreria de integración de Omnilock para manejar centralizadamente los errores y mas, en DOSAccessService.
- feature/109. Tarjetas por Gateway | Omnilock - Resuelta en feature/125.
- feature/115. Plantilla Email para Ekeys.

## [0.31.1] 23/01/2025

### Fix

- hotfix/. [0.31.0] 23/01/2025.

## [0.31.0] 23/01/2025

### Added

- feature/93. Flujo completo para crear - borrar Ekeys y Execute.

## [0.30.1] 23/01/2025

### Fix

- hotfix/. [0.30.0] 23/01/2025.

## [0.30.0] 23/01/2025

### Added

- feature/122. Flujo completo para crear Tarjetas IC Card con el sistema de modelos de methods y keys.
- feature/124. Transladar variables de reques de los controllers al use_cases en DOSAccessServices.

## [0.29.0] 10/12/2025

### Added

- feature/106. Crear pagina Roles en DOSAccessWeb usando CRUD de DOSAccessService.
- feature/53b. Diseñar e Implementar sistema de Roles de Usuario en DOSAccessService. DOCUMENTADO.

## [0.28.0] 9/12/2025

### Added

- feature/104. Mejora grafica y de accesibilidad para DOSAccessWeb + Flujo Staff grabacion de tarjetas + Hotel pages + mejoras en Openings.

## [0.27.0] 20/11/2025

### Added

- feature/94. Fix de versionado para habilitar los endpoints de Omnilock en DOSAccessService. + Mejora en POST /locks para almacenar datos de Lock Detail.

## [0.26.0] 20/11/2025

### Added

- feature/95. Implementar CRUD con UI de Staff Members + Audit Openings en DOSAccessWeb y DOSAccessService.

## [0.25.0] 17/11/2025

### Added

- feature/60. Refactor de DOSAccessService en conjunto con DOSAdminService + Actualizacion de Github Action yml para DOSAdminWeb y DOSAccessWeb.

## [0.24.0] 27/10/2025

### Added

- feature/90. Completar el flujo de creación de Clusters, Tenants e inicialización con Seed para todos + Indicaciones Javier + Refactor general de Admin Service.

- featrue/87. Implementar endpoints de Omnilock para Keys y otros en DOSAccessService.

## [0.23.0] 10/10/2025

### Added

- feature/89. Nuevas reglas ESLINT para todo.

## [0.22.0] 10/10/2025

### Added

- feature/88. Implementar OmnilockServiceURL en ves de ENV para DOSAccessService y setup en DOSAdminService.
- feature/85. Refactorizar metodos PUT y DELETE del Core de DOSAccessService.
- feature/78b. Desarrollar PUT de Tenant y CRUD de Encoder y Settings en DOSAccessService.
- feature/42. Envio de correo con plantilla al generar Passcodes en DOSAccessService.

## [0.21.0] 09/10/2025

### Added

- feature/84b. Implementar nuevas reglas de desarrollo, inicialización de tenant limpia en DOSAccessService, DOSAccessWeb, DOSAdminService y DOSAdminWeb. Parte 2.

## [0.20.0] 30/09/2025

### Added

- feature/84. Implementar nuevas reglas de desarrollo, inicialización de tenant limpia en DOSAccessService y DOSAdminService.

## [0.19.0] 23/09/2025

### Added

- feature/78. Desarrollar PUT de Tenant y CRUD de Encoder y Settings en DOSAccessService.

## [0.18.0] 22/09/2025

### Added

- feature/82. Desarrollo de prototipo de Extension Hotel Managmenet con Check-in en DOSAccessService.

## [0.17.0] 15/09/2025

### Added

- feature/79. Crear entidades Encoder y Settings en DOSAccessService.

## [0.16.0] 10/09/2025

### Added

- feature/41. Grabación de tarjetas por Mifare Classic Fisicas DOSAccessService.
- feature/76. Agregar errores personalizados para mejorar el JSON de respuesta de error de DOSAccessService.
- feature/77. Añadir requestId al Request y que en todos los console logs y en tabla http-log se vea para hacer seguimiento en DOSAdminService. || Borrar this.request.requestId de todo los modulos.

## [0.15.0] 08/09/2025

### Added

- feature/47. Agregar comando UPDATE a todas las entidades de DOSAccessService.
- feature/62. Añadir requestId al Request y que en todos los console logs y en tabla http-log se vea para hacer seguimiento en DOSAccessService y DOSAdminService.

## [0.14.0] 07/08/2025

### Added

- feature/55. Agregar versionado a todos los endpoints de DOSAccessService y DOSAdminService, ademas actualizar librerias API de DOSAccessWeb y DOSAdminService.

## [0.13.0] 31/07/2025

### Added

- feature/72. Agregar ELK a DOSAccessService. Agregado Checkin y Checkout a Permission.

## [0.12.0] 18/07/2025

### Added

- feature/67. Eliminar jsxBracketSameLine de .Prettier y hace Pruebas despues.
- feature/66. cardOsAccess: agregar campo de entrada booleana y salida como número (1 / 0) en el método GET GetCardOsAccessCardUpsmParamsUseCase
- feature/65. alloLockOut: agregar campo de entrada booleana y salida como número (1 o 0) en el método POST
- feature/64. Agregar validacion extra a las salidas de datos en todos list de todos los modulos en DOSAccessService.
- feature/63. Desarrollar flujo de generación de parametros y grabación de tarjetas RFID Mifare Classic completo en DOSAccessWeb.
- feature/61. Desarrollar flujo de generación de parametros de tarjetas RFID Mifare Classic completo en DOSAccessService.
- feature/45. Constructor de DataOnCard para CardOSAccess en DOSAccessService.
- extra/. Se añade la columna extension a User en DOSAccessService.
- extra/. Se agrega base de ELK en Log intereceptor y exception en DOSAccessService.

### Fixed

- bugfix/59. bugfix/46. Mejora de llamadas DELETE usando los UseCase por modulo en DOSAccessService.

## [0.11.0] 27/06/2025

### Added

- feature/46. Agregar comando DELETE a todas las entidades de DOSAccessService.

## [0.10.0] 27/06/2025

### Added

- feature/57. Mejora de crear Tenant en DOSAdminServices y lanzamiento de Seed con usuarios iniciales.
- feature/56. Mejora de crear Tenant en DOSAdminServices y lanzamiento de Seed con usuarios iniciales.
- feature/52. Refactorizar Block por Zone y Floor en DOSAccessService y DOSAccessWeb.

## [0.10.0] 27/06/2025

### Added

- feature/57. Mejora de crear Tenant en DOSAdminServices y lanzamiento de Seed con usuarios iniciales.
- feature/56. Mejora de crear Tenant en DOSAdminServices y lanzamiento de Seed con usuarios iniciales.
- feature/52. Refactorizar Block por Zone y Floor en DOSAccessService y DOSAccessWeb.

## [0.9.0] 25/06/2025

### Added

- feature/51. Autodectar si es Nube o Local basado en URL para DOSAccessWeb y DOSAdminWeb. Ademas en los backend por ENV en DOSAccessService y DOSAdminService.
- feature/39. Desarrollo del Seed para lanzar en la creacion del Tenant en POST /tenants + primeros usuarios admin para DOSAccessService.

### Fixed

- bugfix/49. Corregir bug de agregar el Tenant al Request cuando no existe Tenant da error en DOSAccessService.

## [0.8.0] 19/06/2025

### Added

- feature/48. Auditorias avanzadas en DOSAccessService.
- feature/44. Actualización general de código en DOSAdminService para igualar a DOSAccessService.
- feature/43. Limpieza de ENV y otras variables en DOSAccessService y DOSAdminService. + Puertos en todos.
- feature/25. Crear CRUD en modulo core/gateway y core/gateway-slot de DOSAccessService.

## [0.7.0] 12/06/2025

### Added

- feature/37. Conexion SSL en producción en DOSAccessService.

## [0.6.0] 11/06/2025

### Added

- feature/24. Crear CRUD en modulo core/email-template de DOSAccessService.

## [0.5.1] 10/06/2025

### Fixed

- bugfix/35. Bugfix de feature/31

## [0.5.0] 09/06/2025

### Added

- feature/31. Solucionar implementación de API KEY en DOSAccessService. Añadir Tenant al request.

## [0.4.0] 04/06/2025

### Added

- bugfix/30. Modificar ApiTags y UseGuards por SwaggerDecorator y Roles en DOSAccessService y DOSAccessWeb

## [0.3.0] 28/05/2025

### Added

- feature/29. Extender entidad y consultas a Method y Permission en DOSAccessService.

## [0.2.0] 28/05/2025

### Added

- feature/16. Agregar casos de uso de Omnilock a DOSAccessService.

## [0.1.0] 27/05/2025

### Added

- feature/18. Mejora del Swagger.
- feature/17. Desarrollar código de los modulos Permission, Method, Key.
- feature/21. Añadir constantes únicas de Omnilock a la entidad de Tenant en DOSAccessService.
- feature/23. Añadir a los DTO y UseCase la implementacion de isActive a todos los modulos que lo requieran en DOSAccessService.
- feature/22. Implementar modulo API de integración Auth en DOSAccessWeb.
