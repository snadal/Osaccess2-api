# Access credentials and keys

Reference for credential types, generation flows, and type-specific access-key handlers in OSAccess 2 API.

## Credential types (`ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM`)

| Type               | Channel                | Description                                                                              |
| ------------------ | ---------------------- | ---------------------------------------------------------------------------------------- |
| `MOBILE_KEY`       | Online (Omnilock)      | Digital key sent by email (hotel) or registered for staff                                |
| `PIN_CODE_ONLINE`  | Online (Omnilock)      | Same guest PIN provisioned to every lock in scope via Omnilock; sent by email when ready |
| `PIN_CODE_OFFLINE` | Offline (TT Lock)      | PIN computed locally per lock from `lock.data`; values differ per lock slot              |
| `KEYCARD_OFFLINE`  | Offline (CardOSAccess) | Encode access data onto a physical card (UPSM)                                           |
| `KEYCARD_ONLINE`   | Online (Omnilock)      | Register card UID on the lock                                                            |

### Legacy renames (migration `1779400000000-feature_154_access_types_use_queues_singletons`)

| Legacy value                  | Current value      | Notes                                |
| ----------------------------- | ------------------ | ------------------------------------ |
| `PIN_CODE`                    | `PIN_CODE_ONLINE`  | `access_credential` and `access_key` |
| `ACCESS_KEYCARD_DATA_ON_CARD` | `KEYCARD_OFFLINE`  | same tables                          |
| `ACCESS_KEYCARD_DATA_ON_LOCK` | `KEYCARD_ONLINE`   | same tables                          |
| `MOBILE_ACCESS_KEY`           | `MOBILE_KEY`       | same tables                          |
| `SEND_MOBILE_ACCESS_KEYS`     | `SEND_MOBILE_KEYS` | `email_template.action`              |

`PIN_CODE_OFFLINE` is a **new** type with no legacy rows.

## Tenant extension flags (settings)

Each supported credential **method** has a boolean flag on the singleton `settings` row. The web marketplace and credential dialogs only show methods whose flag is `true`. `CreateAccessCredentialUseCase` returns **422** when the type is disabled.

| Credential type    | Settings flag                                   | Marketplace id                      |
| ------------------ | ----------------------------------------------- | ----------------------------------- |
| `MOBILE_KEY`       | `hasMobileKeyAccessCredentialExtension`         | `MOBILE_KEY_ACCESS_CREDENTIAL`      |
| `PIN_CODE_ONLINE`  | `hasPinCodeOnlineAccessCredentialExtension`     | `PIN_CODE_ONLINE_ACCESS_CREDENTIAL` |
| `PIN_CODE_OFFLINE` | `hasPinCodeOfflineAccessCredentialExtension`    | `PIN_CODE_OFFLINE_ACCESS_CREDENTIAL`|
| `KEYCARD_OFFLINE`  | `hasKeycardOfflineAccessCredentialExtension`    | `KEYCARD_OFFLINE_ACCESS_CREDENTIAL` |
| `KEYCARD_ONLINE`   | `hasKeycardOnlineAccessCredentialExtension`     | `KEYCARD_ONLINE_ACCESS_CREDENTIAL`  |

Migration `1779500000000-feature_154_access_credential_extensions` maps legacy flags:

| Legacy flag                                         | New flag(s)                                                                 |
| --------------------------------------------------- | --------------------------------------------------------------------------- |
| `hasEkeyAccessCredentialExtension`                  | `hasMobileKeyAccessCredentialExtension`                                     |
| `hasPasscodeAccessCredentialExtension`              | `hasPinCodeOnlineAccessCredentialExtension` + `hasPinCodeOffline…`          |
| `hasMifareClassicCard…` or `hasMifareDesfireCard…` | `hasKeycardOffline…` + `hasKeycardOnline…` (OR of both legacy card flags) |

Shared util: `access-credentials/shared/access-credential-extension.util.ts`.

### Card chip technology (MIFARE Classic vs DESFire)

**Credential method** (online/offline keycard) and **card chip technology** are separate concerns:

- **Method flags** — whether `KEYCARD_OFFLINE` / `KEYCARD_ONLINE` appear and can be created.
- **Chip technology** — which physical card family is encoded (MIFARE Classic, DESFire, etc.).

**Current product scope:** deployments use **MIFARE Classic only**. Keycard flows assume Classic via CardOSAccess (offline) and Omnilock UID registration (online). No separate DESFire extension or UI selector is implemented yet.

Remaining Classic-specific settings (not marketplace extensions):

| Setting                                           | Purpose                          |
| ------------------------------------------------- | -------------------------------- |
| `mifareClassicCardAccessCredentialShowFullCardUid`| Show full UID in UI when reading |
| `mifareDesfireCardAccessCredentialShowFullCardUid`| Reserved for future DESFire UI   |

**Deferred:** DESFire / DESFire Light as a second technology layer (`hasMifareDesfireCardTechnology`, optional `cardTechnology` on keycard DTOs, sub-selector in credential dialogs). Revisit when hardware and licensing require it.

## Architecture

```text
AccessCredential (policy-level)
  └── AccessKey[] (one per lock slot)

create-access-credential.use-case.ts   → creates credential + dispatches key creation
create-access-key.use-case.ts          → routes by type to models/*
delete-access-key.use-case.ts          → routes invalidation by type to models/*
```

### Type-specific models (`access-keys/models/`)

| Folder              | Create | Delete | External system          |
| ------------------- | ------ | ------ | ------------------------ |
| `mobile-key/`       | ✓      | ✓      | Omnilock                 |
| `pin-code-online/`  | ✓      | ✓      | Omnilock passwords       |
| `pin-code-offline/` | ✓      | ✓      | Local only (TT Lock lib) |
| `keycard-online/`   | ✓      | ✓      | Omnilock cards           |
| `keycard-offline/`  | ✓      | ✓      | CardOSAccess UPSM        |

**Offline PIN delete** (`DeletePinCodeOfflineUseCase`) marks the local access key as invalidated; it does **not** call Omnilock.

**Offline PIN create** (`CreatePinCodeOfflineUseCase`) reads `lock.data`, uses `generateScienerTTLockOfflinePasscode`, and returns the PIN. `CreateAccessKeyUseCase` persists it on `AccessKey.value`.

#### TT Lock offline — conditions and limitations

Full reference: [`src/lib/sciener/tt-lock/README.md`](../../../lib/sciener/tt-lock/README.md).

**Must have:**

- Non-empty `lock.data` (Sciener Base64 from APIOnPremise) on the linked lock
- Active lock slot with `lockId`
- `validFrom` / `validTo` on the credential
- `pwdInfo` year entry matching the stay start year (inside `lockData`)
- API process timezone matching `tenant.timeZone` (Sciener `PasswordManager` uses local `Date` parts, not UTC)
- PERIOD window accepted by Sciener (hotel: whole-hour check-in/out in tenant local time)

**Product limits:**

- Always type `PERIOD`, `isExclusive=false` — one **different** PIN per lock slot; not the same as online PIN
- Computed locally — not pushed to Omnilock; not queued
- Fallback from failed online provisioning generates a **new** offline PIN for that slot only

**Do not** pass `validFrom`/`validTo` through `toExternalServiceValidityEpochs` for TT Lock — use `toTtLockOfflinePasscodeValidityEpochs` (raw UTC ms from DB).

### PIN codes — same password online, different offline

Hotel and staff flows can create **either** `PIN_CODE_ONLINE` **or** `PIN_CODE_OFFLINE` (or both as separate credentials). The PIN semantics differ:

| Aspect                         | `PIN_CODE_ONLINE`                                                                                        | `PIN_CODE_OFFLINE`                                                        |
| ------------------------------ | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Goal                           | One **guest-facing PIN** (same digits) usable on every lock in the policy scope                          | One **lock-specific PIN** per slot                                        |
| Provisioning                   | Omnilock keyboard password API (sync or queue)                                                           | Local TT Lock algorithm from each lock's `lock.data`                      |
| `AccessKey.value` across slots | **Same** PIN string on every key when online succeeds (DTO `value` or one generated PIN reused per slot) | **Different** PIN per key — expected; offline math depends on `lock.data` |
| Email                          | After all keys are ready (see below)                                                                     | Immediately once keys are calculated                                      |

**Online → offline fallback (per lock):** when `PIN_CODE_ONLINE` provisioning fails for a slot (Omnilock error or failed queue callback), the API generates an **offline PIN only for that lock** via `CreatePinCodeOfflineUseCase`. Those fallback values are **not** the same as the attempted online PIN and **differ from each other** across locks, for the same reason as a native `PIN_CODE_OFFLINE` credential.

On successful fallback the affected `AccessKey` is **re-typed** to `PIN_CODE_OFFLINE` (the credential may stay `PIN_CODE_ONLINE` when keys are mixed). `AccessKey.error` keeps a trace: `Online PIN failed; offline fallback used: …`. External invalidation on delete, checkout, and policy cascade uses **`AccessKey.type`**, not the parent credential type.

| Outcome | `AccessCredential.type` | `AccessKey.type` per slot |
| ------- | ----------------------- | ------------------------- |
| All slots online | `PIN_CODE_ONLINE` | `PIN_CODE_ONLINE` (same PIN value) |
| All slots fell back offline | promoted to `PIN_CODE_OFFLINE` | `PIN_CODE_OFFLINE` (unique PIN per slot) |
| Mixed (some online, some offline) | stays `PIN_CODE_ONLINE` | online slots → `PIN_CODE_ONLINE`; fallback slots → `PIN_CODE_OFFLINE` |

Orchestration:

- Sync path: `create-access-key.use-case.ts` → Omnilock; on failure → offline fallback on that key.
- Queue path: Lambda callback `PUT /access-keys/:id` → `AccessKeyPinOnlinePostUpdateService` → offline fallback on failure → email when every key on the credential is resolved.

**Do not assume** one offline PIN works on multiple locks. The email waits until **every** access key on the credential is ready, then sends:

- `passwordApp`: human-readable string for the default `<<passwordApp>>` placeholder in tenant templates. When codes differ per lock, each entry is labeled with **room** and **lock slot** (e.g. `Room 001 Suite · Lock slot Main door: 0548848 | Room 002 Suite · Lock slot Bathroom: 3041703`). Labels use the **email template language** (`EN`, `ES`, `IT`, `FR`, `DE`). If every lock shares the same PIN and labels cannot be resolved, a single PIN is shown.
- `passcodes`: array `{ pin, lockSlotId, roomLabel?, lockSlotName? }` per lock — for Handlebars loops (`<<#passcodes>>…<</passcodes>>`) in custom templates.
- `passcodesHtml`: same entries joined with `<br/>` — use `<<&passcodesHtml>>` in templates that need one PIN per HTML line (unescaped).

Room/slot resolution: `SendAccessCredentialPinEmailUseCase` loads lock slots (with `subSpace`), sub-spaces, and **spaces** (`ListSpacesUseCase` by `spaceId`), then maps each `lockSlotId` → sub-space → space (`formatRoomLabelForEmail`). `accessPolicy.spaces` from check-in / credential scope is merged as a fallback.

### AccessKey fields per credential type

When `CreateAccessCredentialUseCase` runs, it creates **one `AccessKey` per lock slot** in the access policy scope. Each key inherits `type` from the credential and stores the usable payload in `value`:

| Credential type    | `AccessKey.type` | `AccessKey.value`                                                                         | `AccessKey.externalId`   |
| ------------------ | ---------------- | ----------------------------------------------------------------------------------------- | ------------------------ |
| `PIN_CODE_ONLINE`  | same (or `PIN_CODE_OFFLINE` after per-lock fallback) | Same PIN on every **online** key; unique PIN per **offline-fallback** key | Omnilock `keyboardPwdId` on online keys only |
| `PIN_CODE_OFFLINE` | same             | TT Lock offline PIN (**unique per lock slot**)                                            | —                        |
| `KEYCARD_ONLINE`   | same             | Card UID (decimal string from reader)                                                     | Omnilock card id         |
| `KEYCARD_OFFLINE`  | same             | UPSM JSON (shared across slots on one credential)                                         | —                        |
| `MOBILE_KEY`       | same             | Omnilock `lockData`                                                                       | Omnilock `keyId`         |

Orchestrator: `create-access-key.use-case.ts` (switch by credential type → model use case → persist `value`).

**KEYCARD_OFFLINE multi-lock:** one UPSM JSON payload (all locks) is stored on every `AccessKey.value` for the same credential.

#### KEYCARD_OFFLINE — prior card invalidation (`blackList`)

When a new offline keycard is issued, CardOSAccess can embed a **`blackList`** of hex UIDs so previously encoded cards for the same spaces stop working on the locks written in this pass.

| UPSM field | Role |
| ---------- | ---- |
| `list` | Lock access for the **new** stay (MAC, floor, building, `endDate`) |
| `blackList` | Hex UIDs of **prior recorded** cards to revoke on those locks |

**Automatic resolution:** `ResolveKeycardOfflineBlackListUidsService` runs in `CreateKeycardOfflineUseCase` and `CreateAccessCredentialUseCase` (KEYCARD_OFFLINE). It selects recorded `KEYCARD_OFFLINE` keys (invalidated **or still active**) with the same space scope and overlapping validity with the new credential. Each UID carries its source stay `validTo` as `blackList` `endDate`; duplicate UIDs keep the latest `validTo`.

**Hotel check-in:** overlapping stays cancelled via `invalidateConflictingAccessPolicies` run **before** credential creation. The resolver also matches **still-active** recorded keys (not only soft-deleted rows) and scopes spaces via credential **or** access policy.

**Same physical card at encode:** the API generates `blackList` at check-in without knowing the card UID. The web `CardRecordingAssistant` strips the matching UID from the cached UPSM payload synchronously before calling CardOSAccess — re-encoding the same card must not blacklist itself. Integrators may pass `excludeCardUid` on `GET .../cardupsm-params` when regenerating UPSM with a known UID.

**Blocked card rejection (`KEYCARD_UID_BLACKLISTED`):** HTTP **422** with `extensions.code = KEYCARD_UID_BLACKLISTED` and `extensions.blockedUntil` (source stay `validTo`, ISO). Thrown by `assertCardUidNotBlacklisted()` when the submitted `keycardUid` matches a resolved blackList entry. Hotel check-in validates **before** policy creation and conflict invalidation; reservations and staff validate in `CreateAccessCredentialUseCase` **before** persisting the credential row (no orphan credentials on rejection).

Full payload spec, worked multi-reservation example, and **known limitations**: [`src/lib/cardosaccess/README.md`](../../../lib/cardosaccess/README.md).

### Card UID lookup (read card)

Physical keycard lookup resolves an NFC UID to the linked access key, credential, and policy (hotel reservation or staff user).

| Endpoint | Extension | Permission |
| -------- | --------- | ---------- |
| `GET /v1/extensions/hotel/access-keys/lookup-by-card-uid?value=` | HOTEL | `hotel.reservations.list` |
| `GET /v1/extensions/staff/access-keys/lookup-by-card-uid?value=` | STAFF | `staff.users.list` |

**Matching:** `LookupAccessKeyByCardUidService` queries `KEYCARD_ONLINE` and `KEYCARD_OFFLINE` keys for the extension (including inactive / reissued cards). The `value` query param is normalized into multiple candidate strings (`buildCardUidLookupCandidates`): raw input, decimal ↔ hex, and byte-reversed 4-byte UIDs (MIFARE). When several keys share the same UID, the service returns the **most recently used** row (`recordedAt`, then `updatedAt`, then `createdAt`).

**Web:** `ReadCardButton` polls CardOsaccess, converts hex UID to decimal (`normalize-keycard-uid.ts`), then calls the scoped lookup API. The dialog shows a validity badge (valid / expired / cancelled / pending / revoked). See `osaccess2-web/src/shared/presentation/access-credentials/read-card/README.md`.

### Online provisioning queues (`Settings.useQueues`)

| `useQueues`       | Behavior                                                                                                                                                                                                                                                                                                                                                                                              |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `false` (default) | `MOBILE_KEY`, `PIN_CODE_ONLINE`, `KEYCARD_ONLINE` call Omnilock synchronously in the request.                                                                                                                                                                                                                                                                                                         |
| `true`            | Online provisioning is deferred: an `AccessProvisioningTask` is created (`queueName`: `online-access-key-provision`, `status`: `PENDING`) with the Omnilock payload. The access key is saved with `isRecorded=false` and **`value=null`** until the async callback succeeds. On failure the callback may trigger **offline PIN fallback for that lock only** (`AccessKeyPinOnlinePostUpdateService`). |

Offline types (`PIN_CODE_OFFLINE`, `KEYCARD_OFFLINE`) are never queued.

Configure via `PUT /settings/:id` with `{ "useQueues": true | false }`. Field lives on the singleton **Settings** row (not Tenant).

### Timezone (`tenant.timeZone`)

Dates are **always stored and exposed via REST in UTC** (`timestamptz` columns, ISO 8601 with `Z`, queue payload epoch UTC). Conversion to the tenant IANA timezone happens only at outbound boundaries:

| Layer | UTC | Tenant local |
| ----- | --- | ------------ |
| PostgreSQL `validFrom` / `validTo` | ✓ stored as-is | — |
| REST API request/response | ✓ | — |
| `AccessProvisioningTask.payload` (`startDate` / `endDate`) | ✓ persisted | Lambda converts before Omnilock |
| Omnilock (mobile key, PIN online, keycard online) | read from DB | ✓ at live API call (`toExternalServiceValidityEpochs`) |
| TT Lock offline PIN generation | ✓ raw UTC instants (`toTtLockOfflinePasscodeValidityEpochs`) | process TZ must match tenant (PasswordManager local Date parts) |
| CardOSAccess UPSM `endDate` | read from DB | ✓ in device payload |
| Email `reservationFrom` / `reservationTo` | read from DB | ✓ display string only |

Shared util: `shared/common/utils/tenant-timezone.util.ts`

- `toUtcEpochMs` / `toUtcValidityEpochStrings` — DB and queue payloads
- `toExternalServiceValidityEpochs` — Omnilock, CardOSAccess UPSM (tenant wall-clock as UTC epoch components)
- `toTtLockOfflinePasscodeValidityEpochs` — TT Lock offline PIN (raw UTC instants; no tenant conversion)
- `formatReservationDateForEmail` — email templates (datetime in template language)

Configure via `tenant.timeZone` (IANA, e.g. `Europe/Madrid`). When unset or `UTC`, Omnilock/CardOSAccess local conversion is a no-op. **TT Lock offline additionally requires the API process timezone to match the tenant** — see [`src/lib/sciener/tt-lock/README.md`](../../../lib/sciener/tt-lock/README.md).

**End-to-end check-in example** (tenant `Europe/Madrid`, check-in 10 Jul 2026 15:30 local):

1. Web: `buildCheckinValidityRange` → `2026-07-10T13:30:00.000Z`
2. API / DB: same UTC instant on `accessPolicy.validFrom`
3. Omnilock PIN: `toExternalServiceValidityEpochs` → local epoch for 15:30 Madrid
4. TT Lock offline PIN: `toTtLockOfflinePasscodeValidityEpochs` → raw UTC instants; PasswordManager reads process-local Date parts (runtime TZ = `Europe/Madrid`)
5. Email: `formatReservationDateForEmail` → `"10 de julio de 2026, 15:30"` (display only)

**Web UI:** authenticated pages use `useTenantDateTime()` (`osaccess2-web/src/shared/timezone/README.md`); public guest reservation (`/reservation/:code`) uses `timeZone` from the guest-reservations API response.

**Target AWS flow (external to this API):**

```text
CreateAccessKeyUseCase (useQueues=true)
  → AccessProvisioningTask (PENDING, payload in DB)
  → [future] POST API Gateway ingest endpoint
  → SQS
  → Lambda (Omnilock provision)
  → callback PUT /access-keys/:id (success → value + isRecorded; failure → offline PIN for that slot → email when all slots ready)
```

The API does **not** run an in-process consumer. Monitoring of pending tasks: `GET /v1/extensions/monitoring/queues/access-keys`. The callback handler on the Lambda side is out of scope here.

## Generate endpoints (extensions)

### Staff — `POST /v1/extensions/staff/users/:id/generate-access-credentials`

DTO flags (at least one required):

| Flag                   | Type created       |
| ---------------------- | ------------------ |
| `createMobileKey`      | `MOBILE_KEY`       |
| `createPinCodeOnline`  | `PIN_CODE_ONLINE`  |
| `createPinCodeOffline` | `PIN_CODE_OFFLINE` |
| `createKeycardOffline` | `KEYCARD_OFFLINE`  |
| `createKeycardOnline`  | `KEYCARD_ONLINE`   |

- `createPinCode` — **deprecated** alias for `createPinCodeOnline`.
- `keycardUid` — required when `createKeycardOnline=true` (decimal string from card reader).

Use case: `staff-generate-user-access-credentials.use-case.ts`.

On per-type failures, staff generate **continues** with remaining types (same as hotel). Returns mixed `accessCredentialResults`; throws only when **every** requested type fails.

### Hotel — `POST /v1/extensions/hotel/users/:hotelUserId/generate-access-credentials`

Same flags as staff. Failures on individual credential types are logged and skipped; the response includes mixed `accessCredentialResults`.

Use case: `hotel-generate-user-access-credentials.use-case.ts`.

### Hotel check-in — `POST /v1/extensions/hotel/check-in`

Accepts `accessCredentialTypes[]` with the five enum values above. Guest **email is required** when `PIN_CODE_ONLINE`, `PIN_CODE_OFFLINE`, or `MOBILE_KEY` is selected. `phoneNumber` is optional and does not replace email (SMS is not implemented).

Use case: `generate-hotel-check-in.use-case.ts`.

## HTTP routes (type-specific controllers)

Type-specific controllers under `access-keys/models/*` exist in code but are **not registered** in `AccessKeysModule` (`controllers: []`). Creation and deletion go through the orchestrators:

- `POST` / extension flows → `CreateAccessCredentialUseCase` → `CreateAccessKeyUseCase` → model use case
- `DELETE` access key → `DeleteAccessKeyUseCase` → model use case

When controllers are enabled, routes would follow:

| Route prefix                   | Types              |
| ------------------------------ | ------------------ |
| `access-keys/mobile-key`       | `MOBILE_KEY`       |
| `access-keys/pin-code-online`  | `PIN_CODE_ONLINE`  |
| `access-keys/pin-code-offline` | `PIN_CODE_OFFLINE` |
| `access-keys/keycard-online`   | `KEYCARD_ONLINE`   |
| `access-keys/keycard-offline`  | `KEYCARD_OFFLINE`  |

## Email templates

PIN emails use `SendAccessCredentialPinEmailUseCase` (`SEND_PIN_CODES` template). MOBILE_KEY keeps the existing inline flow in `CreateAccessCredentialUseCase`.

| Extension | Credential type    | `action`           | When email is sent                                                                                                    |
| --------- | ------------------ | ------------------ | --------------------------------------------------------------------------------------------------------------------- |
| STAFF     | `PIN_CODE_ONLINE`  | `SEND_PIN_CODES`   | After Omnilock succeeds (sync), or when queue callback completes for all keys; offline fallback on failed slots first |
| STAFF     | `PIN_CODE_OFFLINE` | `SEND_PIN_CODES`   | **Immediately** after keys are calculated (`user.email` forwarded by staff generate)                                  |
| STAFF     | `MOBILE_KEY`       | `SEND_MOBILE_KEYS` | On credential creation (DTO `email` or owner email)                                                                   |
| HOTEL     | `PIN_CODE_ONLINE`  | `SEND_PIN_CODES`   | Same rules as staff (guest `email` from check-in / generate DTO)                                                      |
| HOTEL     | `PIN_CODE_OFFLINE` | `SEND_PIN_CODES`   | **Immediately** after keys are calculated                                                                             |
| HOTEL     | `MOBILE_KEY`       | `SEND_MOBILE_KEYS` | On credential creation when DTO `email` is provided                                                                   |

`KEYCARD_OFFLINE`, `KEYCARD_ONLINE` do not use these email actions.

**Email content:** sent only when **all** keys have `value` + `isRecorded=true` for online paths (offline PIN sends when every key has `value`). `passwordApp` includes room and lock-slot labels when multiple distinct PINs exist. `passcodes` lists each `{ pin, lockSlotId, roomLabel?, lockSlotName? }` for Handlebars loops. `passcodesHtml` is available for unescaped multi-line HTML (`<<&passcodesHtml>>`). STAFF templates also require `recipientName` (resolved from `accessPolicy.owner.name`, email local-part, or `"User"`). HOTEL `SEND_MOBILE_KEYS` may include `upkeyUrl` (`{osaccessServiceUrl}/upkey/hotel/{tenantRef}-{policyCode}`) and `webAppUrl` (`{osaccessWebUrl}/reservation/{tenantRef}-{policyCode}`) when tenant fields are set; STAFF never gets either. See [`FEATURE_360_UPKEY_HOTEL_GUEST_LINK.md`](../../../../docs/features/FEATURE_360_UPKEY_HOTEL_GUEST_LINK.md).

### Email template language

Credential notification emails (`SEND_PIN_CODES`, `SEND_MOBILE_KEYS`, staff login credentials) resolve language via `resolveAccessCredentialEmailLanguage()`:

| Source                             | When                                                                            |
| ---------------------------------- | ------------------------------------------------------------------------------- |
| `emailLanguage` on the request DTO | Hotel check-in — guest selects language in the UI (defaults to settings language) |
| `settings.preferredLanguage`         | Staff generate and any flow without an explicit `emailLanguage`                 |
| `EN`                               | Last resort when neither is set                                                 |

`SelectEmailTemplateAndSendUseCase` filters active templates by `extension` + `action` + language. If no template exists for the resolved language, it **falls back to English** (latest version).

`emailLanguage` is **not stored** on `AccessCredential`. It is resolved at send time from the request DTO (same HTTP request) or from `settings.preferredLanguage`. Deferred PIN emails (online queues) use the settings language when the queue callback runs — there is no per-credential language snapshot.

**Hotel check-in DTO:** optional `emailLanguage` (`LANG_ENUM`: `EN`, `ES`, `IT`, `FR`, `DE`).

**Staff generate:** no UI language picker — always uses `settings.preferredLanguage` when creating credentials.

## Web (osaccess2-web)

Shared UI module: `src/shared/presentation/access-credentials/`

| File                                      | Role                                                                |
| ----------------------------------------- | ------------------------------------------------------------------- |
| `access-credential-generation-options.ts` | Five methods + `requiresContactInfo` / `requiresCardReader`         |
| `access-credential-type-selector.tsx`     | Reusable type picker (staff + hotel)                                |
| `access-credential-type-display.ts`       | Labels, icons, colors for detail views                              |
| `normalize-keycard-uid.ts`                | Hex UID → decimal string for `keycardUid`                           |
| `read-card/` (web)                        | NFC lookup UI — see `osaccess2-web/.../read-card/README.md`       |
| `map-staff-generate-credentials-dto.ts`   | Selected types → staff generate DTO flags                           |
| `email-language-options.ts`               | Check-in email language dropdown options (aligned with `LANG_ENUM`) |

Staff flow: `generate-access-credentials-form.tsx` + `use-staff-users-page.ts` (email language = settings config, no picker).  
Hotel flow: `hotel-checkin-credentials-dialog.tsx` + `use-hotel-checkin-page.ts` (email + language dropdown; default = settings `preferredLanguage`).

i18n keys: `common.access-credentials.*`, `components.common.generateAccessCredentialsForm.*`, `checkinPage.form.guestEmailLanguage`.

## Tests

### API (Jest)

- `tenant-timezone.util.spec.ts`
- `create-access-credential.use-case.spec.ts` — PIN email timing, KEYCARD_OFFLINE UPSM + blackList
- `create-keycard-offline.use-case.spec.ts` — scope locks + blackList forwarding
- `generate-card-upsm-params.lib.spec.ts` — `blackList` / per-UID endDate / merge by latest validTo
- `card-uid-to-hex.util.spec.ts` — decimal UID → hex for blackList
- `resolve-keycard-offline-blacklist-uids.service.spec.ts` — prior recorded UID query (active + invalidated; see `src/lib/cardosaccess/README.md`)
- `create-access-key.use-case.spec.ts` — routing for all five types; online PIN → offline fallback (`AccessKey.type` → `PIN_CODE_OFFLINE`)
- `pin-online-offline-fallback.util.spec.ts` — mixed vs full-offline credential type resolution
- `access-credential-pin-email.util.spec.ts` — PIN email readiness rules; enriched `passwordApp` with room / lock-slot labels
- `resolve-access-credential-email-language.util.spec.ts` — language resolution priority
- `access-key-pin-online-post-update.service.ts` — queue callback fallback + deferred email + `ReconcilePinOnlineCredentialTypeService`
- `delete-access-key.use-case.spec.ts` — invalidation routing
- `staff-generate-user-access-credentials.use-case.spec.ts`
- `hotel-generate-user-access-credentials.use-case.spec.ts`
- `create-pin-code-offline.use-case.spec.ts` / `delete-pin-code-offline.use-case.spec.ts`
- `scienet-tt-lock-offline-passcode.lib.spec.ts` — golden values + two hardware-verified locks (`TZ=Europe/Madrid`)
- `src/lib/sciener/tt-lock/README.md` — offline PIN date contract and CLI usage

### Web (Vitest)

- `tests/unit/shared/normalize-keycard-uid.test.ts`
- `tests/unit/shared/access-credential-generation-options.test.ts`
- `tests/unit/shared/access-credential-type-display.test.ts`
- `tests/unit/shared/map-staff-generate-credentials-dto.test.ts`
- `tests/unit/hotel/checkin-form.test.tsx`

### E2E (live)

- `test/staff-access-credentials.test.js`
- `test/hotel-access-credentials.test.js`
- `test/online-access-queues.test.js` — `settings.useQueues`, pending keys, provisioning tasks

## Related documentation

- [`ARCHITECTURE.md`](../../../../ARCHITECTURE.md) — staff policies and credential generation (§12)
- [`GUEST-RESERVATIONS.md`](../../extensions/hotel/guest-reservations/GUEST-RESERVATIONS.md) — `MOBILE_KEY` for guest remote opening
- [`ACCESS-CREDENTIAL-CONFIRMATION-TIME.md`](./ACCESS-CREDENTIAL-CONFIRMATION-TIME.md) — `confirmationTimeMs` (Accept → persist)
- [`osaccess2-web/src/modules/staff/README.md`](../../../../../../osaccess2-web/src/modules/staff/README.md) — staff UI flow
- [`osaccess2-web/src/modules/hotel/README.md`](../../../../../../osaccess2-web/src/modules/hotel/README.md) — hotel check-in UI
