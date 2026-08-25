# Feature 318 — LockSlot name → Omnilock lock alias push (backend)

Keeps **lock slot names**, **Omnilock `lockAlias`**, and **OS Access `lock.alias`** aligned.

When a lock slot is linked to a lock with an Omnilock `externalId`, the lock slot `name` is the source of truth. This document describes what **osaccess2-api** does: compare aliases, rename on Omnilock, and update local `lock.alias`.

Frontend entry points (Devices / Infrastructure toolbars): see the web twin doc  
`osaccess2-web/docs/features/FEATURE_318_LOCKSLOT_PUSH_NAME_TO_OMNILOCK_LOCK_ALIAS.md`.

---

## Problem (short)

| Layer                      | Field           |
| -------------------------- | --------------- |
| Lock slot (infrastructure) | `lockSlot.name` |
| Lock (device)              | `lock.alias`    |
| Omnilock                   | `lockAlias`     |

These can drift after Omnilock edits, migrations, or renames that were not propagated. The API reconciles from `lockSlot.name` on **automatic** name change and on **manual** single/bulk push.

---

## What the backend does

The API owns all Omnilock I/O. Credentials (`clientId`, `token`) come from the tenant via `OmnilockHttpClientUseCase`.

```
PushLockSlotNameToOmnilockUseCase          ← core push logic
├── UpdateLockSlotUseCase                  ← automatic push on name change
└── PushLockSlotsNameToOmnilockUseCase     ← manual bulk (calls single use case)
```

For each eligible lock slot:

1. Load the associated `Lock` → Omnilock ID from `lock.externalId`.
2. `GET lock/detail` → read `lockAlias`.
3. Compare with `lockSlot.name`.
4. If different → `PUT lock/rename` with `name = lockSlot.name`.
5. If local `lock.alias` differs → update it in DB.

```
lockSlot.name  ──►  Omnilock lockAlias  (via lock/rename)
                └──►  lock.alias         (local DB update)
```

### Permission

Public push endpoints require **`facilities.devices.sync`**.

---

## Triggers

### Automatic — lock slot update

`PUT /v1/lock-slots/:id` triggers push when:

- Body includes `name`, and
- New `name` differs from the current value, and
- Lock slot has a lock with a valid `externalId`.

If Omnilock push fails, the lock slot update **is not rolled back**. A warning is logged; the updated lock slot is still returned.

### Manual — single

`POST /v1/lock-slots/:id/push-name-to-omnilock`

Returns `400` if there is no associated lock or no valid `externalId`.

### Manual — bulk

`POST /v1/lock-slots/push-name-to-omnilock`

Iterates all **active** lock slots with lock + non-null `externalId`. Per-item failures are counted; the batch continues.

---

## API reference

### Bulk push

```http
POST /v1/lock-slots/push-name-to-omnilock
```

```json
{
  "data": {
    "total": 50,
    "synced": 12,
    "unchanged": 35,
    "skipped": 2,
    "failed": 1
  }
}
```

| Counter     | Meaning                                                                                                           |
| ----------- | ----------------------------------------------------------------------------------------------------------------- |
| `total`     | Lock slots processed (active, with lock + `externalId`)                                                           |
| `synced`    | Omnilock rename and/or local `lock.alias` update applied                                                          |
| `unchanged` | Omnilock alias and local `lock.alias` already matched `lockSlot.name`                                             |
| `skipped`   | No associated lock, invalid `externalId`, or Omnilock lock not accessible for this account (e.g. errcode `20003`) |
| `failed`    | Unexpected Omnilock or database error for that item                                                               |

### Single push

```http
POST /v1/lock-slots/:id/push-name-to-omnilock
```

```json
{
  "data": {
    "lockSlotId": 42,
    "result": "synced"
  }
}
```

`result`: `synced` | `unchanged` | `skipped`.

---

## Data layer (backend)

| Piece                                                                         | Role                                                          |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `push-lock-slot-name-to-omnilock/push-lock-slot-name-to-omnilock.use-case.ts` | Core push + single endpoint                                   |
| `push-lock-slots-name-to-omnilock/`                                           | Bulk endpoint (reuses single use case)                        |
| `update-lock-slot/update-lock-slot.use-case.ts`                               | Calls push when `name` changes                                |
| `omnilock-get-lock-detail/`                                                   | Omnilock `lock/detail` proxy                                  |
| `omnilock-rename-lock/`                                                       | Omnilock `lock/rename` proxy                                  |
| `create-lock/create-lock.use-case.ts`                                         | Initialize / `manualExternalId` — **no** alias push on create |

### Omnilock proxies (internal)

| Method | Endpoint                                | Omnilock API           |
| ------ | --------------------------------------- | ---------------------- |
| `GET`  | `/v1/integrations/omnilock/lock/detail` | `GET /api/lock/detail` |
| `PUT`  | `/v1/integrations/omnilock/lock/rename` | `PUT /api/lock/rename` |

Rename body: `{ "ID": 8278629, "name": "Entrance 1" }`. `clientId` / `token` optional (injected by HTTP client).

---

## Eligibility rules

A lock slot is eligible when:

1. `lockSlot.isActive` is `true` (bulk only; soft-deleted excluded).
2. `lockSlot.lock` is set.
3. `lock.externalId` is a valid numeric Omnilock lock ID.

Without lock or `externalId` → **skipped** (not failed).

If Omnilock returns lock-access errors (`20001`, `20002`, `20003`, `20004`, `20009`) — e.g. `externalId` from another account or a deleted lock — the item is also **skipped** (logged as warning), not counted as `failed`.

---

## Related Omnilock features

| Feature             | Direction                                                         | Endpoint                                      |
| ------------------- | ----------------------------------------------------------------- | --------------------------------------------- |
| **Alias push**      | OS Access `lockSlot.name` → Omnilock + `lock.alias`               | `POST /v1/lock-slots/push-name-to-omnilock`   |
| Lock status pull    | Omnilock → OS Access `Lock` (battery, metadata, gateway coverage) | `POST /v1/locks/pull-status-from-omnilock`    |
| Gateway status pull | Omnilock → OS Access `Gateway` (online + lock coverage)           | `POST /v1/gateways/pull-status-from-omnilock` |
| Gateway inventory   | Omnilock → OS Access (import/list gateways)                       | `POST /v1/gateways/pull-omnilock`             |

Alias push sends names **out**; status pull brings device state **in**. Naming: `push-…-to-omnilock` vs `pull-status-from-omnilock` (inventory gateways stays `pull-omnilock`).

---

## Notes for operators

- On normal lock create (`CreateLockUseCase` + `data`), Omnilock gets a **full hierarchical alias** at `lock/initialize`. Alias push later uses only `lockSlot.name`. Extending the push use case to rebuild the hierarchical format is optional if a deployment depends on it.
- Outbound Omnilock calls go through the standard HTTP log pipeline (`OmnilockHttpClientUseCase`).

### Manual lock initialization (`manualExternalId`)

Used when linking a lock that **already exists in Omnilock** (migrations, legacy imports). `POST /v1/locks` with `manualExternalId` instead of `data`.

| Step                       | Normal initialize (`data`)                   | Manual link (`manualExternalId`)                           |
| -------------------------- | -------------------------------------------- | ---------------------------------------------------------- |
| Omnilock `lock/initialize` | Called with hierarchical `alias`             | **Skipped**                                                |
| `lock.externalId`          | From initialize response                     | From `manualExternalId`                                    |
| `lock.alias`               | From Omnilock `lock/detail` after initialize | From Omnilock `lock/detail` (existing `lockAlias`)         |
| Lock slot link             | `lockId` + `initializationCounter` only      | Same — **`lockSlot.name` is not changed**                  |
| Alias push to Omnilock     | Not triggered on create (no name change)     | **Not triggered** — Omnilock `lockAlias` stays as migrated |

After a manual link, names may differ until an operator runs single or bulk push explicitly. That is intentional.
