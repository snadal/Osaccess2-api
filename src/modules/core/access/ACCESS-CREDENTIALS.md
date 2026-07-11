# Access credentials and keys

Reference for credential types, generation flows, and type-specific access-key handlers in OSAccess 2 API.

## Credential types (`ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM`)

| Type | Channel | Description |
| --- | --- | --- |
| `MOBILE_KEY` | Online (Omnilock) | Digital key sent by email (hotel) or registered for staff |
| `PIN_CODE_ONLINE` | Online (Omnilock) | Cloud PIN sent by email |
| `PIN_CODE_OFFLINE` | Offline (TT Lock) | PIN computed locally from `lock.data`; no Omnilock password API |
| `KEYCARD_OFFLINE` | Offline (CardOSAccess) | Encode access data onto a physical card (UPSM) |
| `KEYCARD_ONLINE` | Online (Omnilock) | Register card UID on the lock |

### Legacy renames (migrations)

| Legacy value | Current value | Migration |
| --- | --- | --- |
| `PIN_CODE` | `PIN_CODE_ONLINE` | `1779400000000-rename_pin_code_access_types` |
| `ACCESS_KEYCARD_DATA_ON_CARD` | `KEYCARD_OFFLINE` | same |
| `ACCESS_KEYCARD_DATA_ON_LOCK` | `KEYCARD_ONLINE` | same |
| `MOBILE_ACCESS_KEY` | `MOBILE_KEY` | `1779500000000-rename_mobile_access_key_type` |

`PIN_CODE_OFFLINE` is a **new** type with no legacy rows. Email template action `SEND_MOBILE_ACCESS_KEYS` was renamed to `SEND_MOBILE_KEYS` in migration 177950.

## Architecture

```text
AccessCredential (policy-level)
  └── AccessKey[] (one per lock slot)

create-access-credential.use-case.ts   → creates credential + dispatches key creation
create-access-key.use-case.ts          → routes by type to models/*
delete-access-key.use-case.ts          → routes invalidation by type to models/*
```

### Type-specific models (`access-keys/models/`)

| Folder | Create | Delete | External system |
| --- | --- | --- | --- |
| `mobile-key/` | ✓ | ✓ | Omnilock |
| `pin-code-online/` | ✓ | ✓ | Omnilock passwords |
| `pin-code-offline/` | ✓ | ✓ | Local only (TT Lock lib) |
| `keycard-online/` | ✓ | ✓ | Omnilock cards |
| `keycard-offline/` | ✓ | ✓ | CardOSAccess UPSM |

**Offline PIN delete** (`DeletePinCodeOfflineUseCase`) marks the local access key as invalidated; it does **not** call Omnilock.

**Offline PIN create** (`CreatePinCodeOfflineUseCase`) reads `lock.data`, uses `generateScienerTTLockOfflinePasscode`, and returns the PIN. `CreateAccessKeyUseCase` persists it on `AccessKey.value`.

### AccessKey fields per credential type

When `CreateAccessCredentialUseCase` runs, it creates **one `AccessKey` per lock slot** in the access policy scope. Each key inherits `type` from the credential and stores the usable payload in `value`:

| Credential type | `AccessKey.type` | `AccessKey.value` | `AccessKey.externalId` |
| --- | --- | --- | --- |
| `PIN_CODE_ONLINE` | same | PIN (generated 4-digit or DTO) | Omnilock `keyboardPwdId` |
| `PIN_CODE_OFFLINE` | same | TT Lock offline PIN | — |
| `KEYCARD_ONLINE` | same | Card UID (decimal string from reader) | Omnilock card id |
| `KEYCARD_OFFLINE` | same | UPSM JSON (shared across slots on one credential) | — |
| `MOBILE_KEY` | same | Omnilock `lockData` | Omnilock `keyId` |

Orchestrator: `create-access-key.use-case.ts` (switch by credential type → model use case → persist `value`).

**PIN offline multi-lock:** each lock slot gets its own TT Lock offline PIN in `AccessKey.value`. That is expected — the algorithm depends on each lock's `lock.data`.

### Online provisioning queues (`Tenant.useQueues`)

| `useQueues` | Behavior |
| --- | --- |
| `false` (default) | `MOBILE_KEY`, `PIN_CODE_ONLINE`, `KEYCARD_ONLINE` call Omnilock synchronously in the request. |
| `true` | Online provisioning is deferred: an `AccessProvisioningTask` is created (`queueName`: `online-access-key-provision`, `status`: `PENDING`) with the Omnilock payload. The access key is saved with `isRecorded=false` and **`value=null`** until the async callback succeeds. On failure the callback sets `error` and leaves `value` null. |

Offline types (`PIN_CODE_OFFLINE`, `KEYCARD_OFFLINE`) are never queued.

Configure via `PUT /tenant/:id` with `{ "useQueues": true | false }`.

**Target AWS flow (external to this API):**

```text
CreateAccessKeyUseCase (useQueues=true)
  → AccessProvisioningTask (PENDING, payload in DB)
  → [future] POST API Gateway ingest endpoint
  → SQS
  → Lambda (Omnilock provision)
  → callback webhook to OSAccess API (success → set value + isRecorded; failure → set error, value stays null)
```

The API does **not** run an in-process consumer. Monitoring of pending tasks: `GET /v1/extensions/monitoring/queues/access-keys`. The callback handler on the Lambda side is out of scope here.

## Generate endpoints (extensions)

### Staff — `POST /v1/extensions/staff/users/:id/generate-access-credentials`

DTO flags (at least one required):

| Flag | Type created |
| --- | --- |
| `createMobileKey` | `MOBILE_KEY` |
| `createPinCodeOnline` | `PIN_CODE_ONLINE` |
| `createPinCodeOffline` | `PIN_CODE_OFFLINE` |
| `createKeycardOffline` | `KEYCARD_OFFLINE` |
| `createKeycardOnline` | `KEYCARD_ONLINE` |

- `createPinCode` — **deprecated** alias for `createPinCodeOnline`.
- `keycardUid` — required when `createKeycardOnline=true` (decimal string from card reader).

Use case: `staff-generate-user-access-credentials.use-case.ts`.

On per-type failures, staff generate **continues** with remaining types (same as hotel). Returns mixed `accessCredentialResults`; throws only when **every** requested type fails.

### Hotel — `POST /v1/extensions/hotel/users/:hotelUserId/generate-access-credentials`

Same flags as staff. Failures on individual credential types are logged and skipped; the response includes mixed `accessCredentialResults`.

Use case: `hotel-generate-user-access-credentials.use-case.ts`.

### Hotel check-in — `POST /v1/extensions/hotel/check-in`

Accepts `accessCredentialTypes[]` with the five enum values above. Guest contact: email **or** phone when online types are selected.

Use case: `generate-hotel-check-in.use-case.ts`.

## HTTP routes (type-specific controllers)

Type-specific controllers under `access-keys/models/*` exist in code but are **not registered** in `AccessKeysModule` (`controllers: []`). Creation and deletion go through the orchestrators:

- `POST` / extension flows → `CreateAccessCredentialUseCase` → `CreateAccessKeyUseCase` → model use case
- `DELETE` access key → `DeleteAccessKeyUseCase` → model use case

When controllers are enabled, routes would follow:

| Route prefix | Types |
| --- | --- |
| `access-keys/mobile-key` | `MOBILE_KEY` |
| `access-keys/pin-code-online` | `PIN_CODE_ONLINE` |
| `access-keys/pin-code-offline` | `PIN_CODE_OFFLINE` |
| `access-keys/keycard-online` | `KEYCARD_ONLINE` |
| `access-keys/keycard-offline` | `KEYCARD_OFFLINE` |

## Email templates

Online types that send email use `SelectEmailTemplateAndSendUseCase`:

| Extension | Credential type | `action` | Email sent? |
| --- | --- | --- | --- |
| STAFF | `PIN_CODE_ONLINE` | `SEND_PIN_CODES` | Yes (DTO `email`, forwarded by staff generate) |
| STAFF | `MOBILE_KEY` | `SEND_MOBILE_KEYS` | Yes (DTO `email` or owner email) |
| HOTEL | `PIN_CODE_ONLINE` | `SEND_PIN_CODES` | Yes |
| HOTEL | `MOBILE_KEY` | `SEND_MOBILE_KEYS` | Yes |

Offline types (`PIN_CODE_OFFLINE`, `KEYCARD_OFFLINE`, `KEYCARD_ONLINE`) do not use these email actions.

## Web (osaccess2-web)

Shared UI module: `src/shared/presentation/access-credentials/`

| File | Role |
| --- | --- |
| `access-credential-generation-options.ts` | Five methods + `requiresContactInfo` / `requiresCardReader` |
| `access-credential-type-selector.tsx` | Reusable type picker (staff + hotel) |
| `access-credential-type-display.ts` | Labels, icons, colors for detail views |
| `normalize-keycard-uid.ts` | Hex UID → decimal string for `keycardUid` |
| `map-staff-generate-credentials-dto.ts` | Selected types → staff generate DTO flags |

Staff flow: `generate-access-credentials-form.tsx` + `use-staff-users-page.ts`.  
Hotel flow: `hotel-checkin-credentials-dialog.tsx` + `use-hotel-checkin-page.ts`.

i18n keys: `common.access-credentials.*`, `components.common.generateAccessCredentialsForm.*`.

## Tests

### API (Jest)

- `create-access-key.use-case.spec.ts` — routing for all five types
- `delete-access-key.use-case.spec.ts` — invalidation routing
- `staff-generate-user-access-credentials.use-case.spec.ts`
- `hotel-generate-user-access-credentials.use-case.spec.ts`
- `create-pin-code-offline.use-case.spec.ts` / `delete-pin-code-offline.use-case.spec.ts`
- `scienet-tt-lock-offline-passcode.lib.spec.ts`

### Web (Vitest)

- `tests/unit/shared/normalize-keycard-uid.test.ts`
- `tests/unit/shared/access-credential-generation-options.test.ts`
- `tests/unit/shared/access-credential-type-display.test.ts`
- `tests/unit/shared/map-staff-generate-credentials-dto.test.ts`
- `tests/unit/hotel/checkin-form.test.tsx`

### E2E (live)

- `test/staff-access-credentials.test.js`
- `test/hotel-access-credentials.test.js`
- `test/online-access-queues.test.js` — `tenant.useQueues`, pending keys, provisioning tasks

## Related documentation

- [`ARCHITECTURE.md`](../../../../ARCHITECTURE.md) — staff policies and credential generation (§12)
- [`GUEST-RESERVATIONS.md`](../../extensions/hotel/guest-reservations/GUEST-RESERVATIONS.md) — `MOBILE_KEY` for guest remote opening
- [`osaccess2-web/src/modules/staff/README.md`](../../../../../../osaccess2-web/src/modules/staff/README.md) — staff UI flow
- [`osaccess2-web/src/modules/hotel/README.md`](../../../../../../osaccess2-web/src/modules/hotel/README.md) — hotel check-in UI
