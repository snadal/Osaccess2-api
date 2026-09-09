# Feature 319 — Upkey user with active mobile keys

Lets the **Upkey** app load a user plus their **active `MOBILE_KEY` access-keys** so it can open locks.

Two callers, two routes:

| Caller      | Identity                                           | Route                                                     |
| ----------- | -------------------------------------------------- | --------------------------------------------------------- |
| Staff       | Authenticated staff user (JWT or user `x-api-key`) | `GET /v1/extensions/upkey/staff/users/me`                 |
| Hotel guest | Access-policy reservation **code**                 | `GET /v1/extensions/upkey/hotel/guest-reservations/:code` |

Same response shape. Different auth and lookup.

OSAdmin twin (tenant lookup is no longer `@Public()`; `OSADMIN_INTEGRATION_API_KEY`):  
`osadmin2-api/docs/features/FEATURE_319_UPKEY_USER_WITH_ACCESS.md`.

---

## Problem (short)

Upkey needs `{ user, keys }` to provision eKeys on the phone.

Staff already has an OS Access account (`hasUpkeyAccount` / login). Guests typically do not: they hold a reservation code (`AccessPolicy.code`). Mixing both in one path (`?userId=` vs `?code=`) would split auth on a single guard (JWT required vs not) and invite IDOR.

So: **two HTTP endpoints**, **two use cases**, **one assemble service**.

This is not a replacement for the public hotel reservation page (`GET /v1/extensions/hotel/guest-reservations/:code`), which returns occupancy / mobile-key _status_ without requiring the Upkey integration key.

---

## What the backend does

```
UpkeyGetStaffUserMeUseCase
UpkeyGetHotelGuestReservationUseCase
        └── AssembleUserActiveMobileKeysService
                └── ListAccessKeysUseCase  (type MOBILE_KEY, lockSlot included)
```

1. Resolve the **user**.
2. Collect **active `MOBILE_KEY` access-credentials** (staff: all STAFF policies owned by that user; guest: that reservation policy only).
3. List matching **access-keys**, keep those that are still active, drop invalidated.

Empty credentials → `{ user, keys: [] }` (no list call; never list all keys in the tenant).

---

## Auth

Both routes need `x-tenant-id` (tenant interceptor) and `x-upkey-api-key` (`UPKEY_INTEGRATION_API_KEY`). Root is exempt from the Upkey key only on `@UpkeyAuth()` (staff), not on guest.

### Staff — `@UpkeyAuth()`

| Header                                                    | Required          |
| --------------------------------------------------------- | ----------------- |
| `x-tenant-id`                                             | Yes               |
| `Authorization: Bearer` **or** `x-api-key` (user API key) | Yes               |
| `x-upkey-api-key`                                         | Yes (except root) |

The user is always **the token principal**. There is no `:id` in the URL.

The user must have `extension = STAFF` (`422` otherwise).

### Guest — `@UpkeyGuestAuth()`

| Header                 | Required                                     |
| ---------------------- | -------------------------------------------- |
| `x-tenant-id`          | Yes                                          |
| `x-upkey-api-key`      | Yes                                          |
| User JWT / `x-api-key` | **No** (`@Public()` + `UpkeyGuestAuthGuard`) |

Identity is `:code` (trimmed, uppercased). The policy must be `extension = HOTEL` and `isReserved = true`; otherwise `404 Reservation not found.` (same leak-safe wording as the public hotel reservation GET).

**Keep `x-upkey-api-key` on the Upkey backend**, not in the mobile binary. The reservation code is a short secret; combined with a leaked integration key it is enough to fetch `{ user, keys }`.

---

## Tenant resolution (`x-tenant-id`)

OS Access looks up the tenant in OSAdmin from `x-tenant-id`. Staff and guests both send this header; the **value** can be an OSAdmin **id** (digits) or a **subdomain**.

| `x-tenant-id`                      | Meaning                         | OSAdmin call                                               |
| ---------------------------------- | ------------------------------- | ---------------------------------------------------------- |
| Digits only (`1`, `001`, `10`)     | OSAdmin tenant **id** (decimal) | `GET /v1/extensions/osaccess/tenants/:id`                  |
| Anything else (`demo`, `retama13`) | **subdomain**                   | `GET /v1/extensions/osaccess/tenants/subdomain/:subdomain` |

`001` and `1` share the same DataSource pool (`id:1`). Subdomains must not be numeric-only (OSAdmin rejects them on database initialize / tenant update) so they cannot collide with an id.

Core OSAdmin `GET /v1/tenants/:id` and `GET /v1/tenants/subdomain/:subdomain` stay **JWT-only** (OSAdmin web). OS Access does **not** call those.

### OSAdmin integration key (same pattern as Upkey)

Service-to-service auth, parallel to `UPKEY_INTEGRATION_API_KEY` / `x-upkey-api-key`:

|                  | Upkey → OS Access                             | OS Access → OSAdmin                            |
| ---------------- | --------------------------------------------- | ---------------------------------------------- |
| Env (both sides) | `UPKEY_INTEGRATION_API_KEY`                   | `OSADMIN_INTEGRATION_API_KEY`                  |
| Header           | `x-upkey-api-key`                             | `x-osadmin-api-key`                            |
| Default (dev)    | `omnitec-osaccess2-upkey-integration-api-key` | `omnitec-osaccess-osadmin-integration-api-key` |

Set the **same** `OSADMIN_INTEGRATION_API_KEY` on **osaccess2-api** and **osadmin2-api**. Production must replace the default.

OSAdmin extension (`@OsaccessAuth()` = `@Public()` + `OsaccessApiKeyGuard`):

| Route                                                      | Auth                |
| ---------------------------------------------------------- | ------------------- |
| `GET /v1/extensions/osaccess/tenants/:id`                  | `x-osadmin-api-key` |
| `GET /v1/extensions/osaccess/tenants/subdomain/:subdomain` | `x-osadmin-api-key` |

These always return **sensitive fields** (database host/user/password) so OS Access can open the tenant DataSource. Missing/invalid key → `401`.

OS Access sends the header from `OSADMIN_INTEGRATION_API_KEY` (`osadminIntegrationRequestHeaders()`). Keep this key on the servers, not in mobile apps.

### Upkey guest token (Upkey only)

The string the guest holds is `{tenantRef}-{policyCode}`, e.g. `00A-XKV98C`.

| Piece        | Encoding                                                                                                | Example        |
| ------------ | ------------------------------------------------------------------------------------------------------- | -------------- |
| `tenantRef`  | OSAdmin tenant **id** in **base 36**, uppercase, padded to **3** chars. Max id = `36³ − 1` = **46655**. | `00A` → **10** |
| `policyCode` | Existing `AccessPolicy.code` (no `-`; generated reservation codes are 6 alphanumeric chars)             | `XKV98C`       |

**Upkey splits and decodes. OS Access does not parse this string.**

Guest = **one** call to OS Access:

1. Decode `00A` → `10` (`parseInt('00A', 36)`).
2. `GET /v1/extensions/upkey/hotel/guest-reservations/XKV98C` with `x-tenant-id: 10` (decimal int, not `00A`) and `x-upkey-api-key`.

Staff = **two** calls (login + `/me`). Staff may send subdomain (`demo`) or decimal id (`10`) in `x-tenant-id`; both work.

Do **not** put `00A` in `x-tenant-id`: that is not digits-only, so OS Access would treat it as a subdomain. `010` is also ambiguous (decimal 10 vs base-36 36) — another reason the header is always the decoded integer.

The hotel `MOBILE_KEY` email can wrap this token in a Universal Link (`https://api.osaccess.cloud/upkey/hotel/00A-XKV98C`). See [`FEATURE_360_UPKEY_HOTEL_GUEST_LINK.md`](FEATURE_360_UPKEY_HOTEL_GUEST_LINK.md).

---

## API reference

### Staff me

```http
GET /v1/extensions/upkey/staff/users/me
```

```json
{
  "data": {
    "user": {
      "id": 4,
      "extension": "STAFF",
      "name": "Ada Staff",
      "email": "ada@hotel.example"
    },
    "keys": [
      {
        "id": 20,
        "type": "MOBILE_KEY",
        "isActive": true,
        "isInvalidated": false,
        "lockSlotId": 15,
        "lockSlot": {
          "id": 15,
          "name": "Room 101",
          "lockId": 8,
          "lock": {
            "id": 8,
            "alias": "Room 101",
            "externalId": "8278629",
            "data": "<master-account Omnilock lockData>"
          }
        },
        "accessCredentialId": 9,
        "validFrom": "2026-08-25T12:00:00.000Z",
        "validTo": null,
        "value": "<authorized-user Omnilock lockData>",
        "externalId": "123456"
      }
    ]
  }
}
```

| Status | When                                                 |
| ------ | ---------------------------------------------------- |
| `401`  | Missing/invalid tenant, user token, or Upkey API key |
| `404`  | Authenticated user id not found                      |
| `422`  | User `extension` is not `STAFF`                      |

### Hotel guest reservation

```http
GET /v1/extensions/upkey/hotel/guest-reservations/:code
```

`:code` is the reservation policy code only (example: `AB3X9K`), not the composite guest token. Upkey sends the decoded tenant id in `x-tenant-id`. Same `{ data: { user, keys } }` envelope. `user` is the policy **owner**. `keys` are only that reservation’s mobile keys.

| Status | When                                                                                |
| ------ | ----------------------------------------------------------------------------------- |
| `400`  | Empty / whitespace-only code                                                        |
| `401`  | Missing tenant or invalid/missing `x-upkey-api-key`                                 |
| `404`  | Unknown code, or policy is not an active hotel reservation (`HOTEL` + `isReserved`) |

---

## Active mobile key

A key is returned when **all** of:

1. Credential `type = MOBILE_KEY` and `isActive !== false`
2. Key `type = MOBILE_KEY` and `isActive !== false` (`includeDeleted: false` on list)
3. `isInvalidated !== true`

Not filtered on `validFrom` / `validTo` (the app may download an eKey before the window). `AccessKey.raw` is not selected. Each key includes `lockSlot` (with `name`) and nested `lockSlot.lock` (`alias`, `externalId`, and `data`).

List page size is **500**.

---

## Omnilock lockData: master vs authorized user

Both fields are Omnilock **lockData** blobs. They are **not** interchangeable.

| Field                    | Path                        | Whose account                                                                    | Meaning                                                                                                                                                                                                                 |
| ------------------------ | --------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Master lockData          | `keys[].lockSlot.lock.data` | **Hotel/staff master** (tenant Omnilock owner that initialized the lock)         | Raw lockData from lock setup / `lock/initialize` (TTLock ScanModel). `Lock.data` is `select: false` on the entity; the assemble service adds it explicitly. Also `lock.alias` and `lock.externalId` (Omnilock lock id). |
| Authorized-user lockData | `keys[].value`              | **The user who owns the eKey** (staff member or hotel guest), not the lock owner | eKey lockData returned by Omnilock `key/send` (stored on `AccessKey.value` at mobile-key create). Used to operate the lock as that authorized user.                                                                     |

`lockSlot.name` is the infrastructure label (source of truth for alias push). `lock.alias` is the Omnilock alias copy.

---

## Data layer

| Piece                                                                   | Role                                                                  |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `staff/users/use-cases/upkey-get-staff-user-me/`                        | Staff `/me`                                                           |
| `hotel/guest-reservations/use-cases/upkey-get-hotel-guest-reservation/` | Guest by code                                                         |
| `shared/assemble-user-active-mobile-keys.service.ts`                    | Filter credentials, list keys, attach `lockSlot.lock` + master `data` |
| `shared/upkey-user-with-access.types.ts`                                | `{ user, keys }`                                                      |
| `GetUserUseCase`                                                        | Load user                                                             |
| `ListAccessPolicyUseCase`                                               | Staff: owner + `extension = STAFF` + credentials                      |
| `GetAccessPolicyUseCase`                                                | Guest: by `code` + credentials                                        |
| `assertHotelGuestReservationPolicy`                                     | Guest: hotel reserved policy                                          |

Module split under `src/modules/extensions/upkey/`:

```
upkey/
  shared/          UpkeySharedModule (assemble)
  staff/users/     UpkeyStaffUsersModule
  hotel/guest-reservations/
  omnilock/        existing proxies
```

Folders match the public paths (`/extensions/upkey/staff/...`, `/extensions/upkey/hotel/...`).

---

## Related hotel endpoint (not Upkey)

| Endpoint                                                  | Auth                | Payload                                                                                                       |
| --------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------------- |
| `GET /v1/extensions/hotel/guest-reservations/:code`       | `@Public()`         | Reservation + mobile-key _presence_ (spaces, counts)                                                          |
| `GET /v1/extensions/upkey/hotel/guest-reservations/:code` | `@UpkeyGuestAuth()` | Owner user + **access-key rows** (`value` = authorized-user lockData, `lockSlot.lock.data` = master lockData) |

Use the Upkey route only from the Upkey integration.

---

## Next

A third Upkey endpoint is planned; it is **not** in this document yet.
