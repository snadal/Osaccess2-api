# Audit domain (Core)

Purpose and boundaries of the **`audit`** aggregate inside `CoreModule`. Complements [`CORE.md`](../CORE.md).

---

## What this domain owns

**Audit** stores **traceability of physical lock openings** as `LockSlotRecord` rows (Omnilock history / webhook events linked to lock slots, keys, and users when resolvable).

It does **not** own device inventory (that is **facilities**) or access provisioning queues (that is **access** / `AccessProvisioningTask`).

---

## Directory layout

```
src/modules/core/audit/
├── AUDIT.md                    # This document
├── audit.module.ts
└── lock-slot-records/
    ├── entities/
    ├── utils/
    └── use-cases/
        ├── create-lock-slot-record/
        ├── get-lock-slot-record/
        ├── list-lock-slot-records/
        └── pull-lock-slot-records-from-omnilock/
```

---

## Lock-slot-records (openings)

| Concern         | Detail                                                                                            |
| --------------- | ------------------------------------------------------------------------------------------------- |
| Entity          | `LockSlotRecord`                                                                                  |
| Idempotency key | `externalId` = `{omnilockLockId}:{lockDateMs}:{recordType}` via `buildLockSlotRecordExternalId`   |
| Ingest paths    | Omnilock webhook → `CreateLockSlotRecordUseCase`; manual/backfill pull → `POST .../pull-from-omnilock` |
| List/get        | `GET /v1/lock-slot-records`, `GET /v1/lock-slot-records/:id`                                      |
| List sort       | Default `lockDate DESC` (newest first); client may override `sort` / `order`                      |

`CreateLockSlotRecordUseCase` returns the existing row when `externalId` already exists (safe for webhook retries and pull races). If the existing row is missing `lockSlot` / `key` / `user`, it **backfills** those relations when they can be resolved now (e.g. lock was linked after the first ingest).

### Relation resolution (why list can show `lockSlot: null` / `user: null`)

| Field      | How it is set at create / backfill                                                                                                                                                                         |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lockSlot` | Local `Lock` by Omnilock `externalId` → `lock.lockSlot`. Null if the lock is missing or not linked to a slot.                                                                                              |
| `user`     | `omnilockUsername` (segment after `_`) via `GetUserUseCase`, for **any** record type when username is present. Also best-effort from access-key → credential owner when the key is loaded with that graph. |
| `key`      | Match `keyboardPwd` / `accessKeyboardPwd` to an `AccessKey` by type (PIN / keycard / mobile).                                                                                                              |

The openings UI reads nested `lockSlot` / `user` from the list API — if the FK columns are null, the front correctly shows `-`.

---

## Pull openings from Omnilock (async, in-process)

### Endpoint

```http
POST /v1/lock-slot-records/pull-from-omnilock
```

|             |                                                         |
| ----------- | ------------------------------------------------------- |
| Right       | `audit.openings.list`                                   |
| HTTP status | **202 Accepted**                                        |
| Body        | empty                                                   |
| Response    | `{ data: { accepted: true, alreadyRunning: boolean } }` |

### Flow

```text
HTTP POST (tenant + auth)
  → PullLockSlotRecordsFromOmnilockUseCase.execute()
      → capture tenantId + tenant (+ optional traceId)
      → PullLockSlotRecordsFromOmnilockDispatcher.enqueue(...)
      → return 202 { accepted, alreadyRunning }   ← response ends here

Dispatcher (singleton, same Node process)
  → if tenant already in runningTenantIds Set → alreadyRunning=true (no second job)
  → else schedule void run():
       ModuleRef + synthetic request (x-tenant-id + request.tenant)
       → resolve REQUEST-scoped PullLockSlotRecordsFromOmnilockUseCase
       → process():
            list active locks with externalId
            for each lock: paginate Omnilock GET lock/history
            for each history item: CreateLockSlotRecordUseCase
              (idempotent + relation backfill; metrics: created vs skipped)
```

### What this “queue” is (and is not)

|                                          |                                                                                                                                              |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Is**                                   | In-memory job on the API process: `Set` of running tenant ids + fire-and-forget `Promise`                                                    |
| **Is not**                               | Redis, Bull, SQS, DB table, or cron                                                                                                          |
| **Compared to** `AccessProvisioningTask` | Online key provision persists `PENDING` rows for an **external** worker. Openings pull has **no** persisted job and **no** external consumer |

### Implications / limits

- Process restart mid-pull → job is lost (no retry from disk).
- Multiple API replicas → each has its own `Set` (two pulls for the same tenant can overlap across instances).
- No `GET /job/:id` or progress polling; watch Nest **DEBUG** logs (`PullLockSlotRecordsFromOmnilockUseCase` / `PullLockSlotRecordsFromOmnilockDispatcher`) for ACK, per-lock progress, history pages, and final INFO summary.
- Second POST while the same tenant is pulling returns `alreadyRunning: true` (still 202).

### Why a synthetic request?

Most Omnilock / repository services are `Scope.REQUEST` and read `RequestContextService` (`tenant`, `x-tenant-id`). After the HTTP response, that request is gone, so the dispatcher registers a **fake request** with the captured tenant so `process()` can still call Omnilock and the tenant DB.

### Related files

| Path                                                   | Role                                                  |
| ------------------------------------------------------ | ----------------------------------------------------- |
| `.../pull-lock-slot-records-from-omnilock.controller.ts`    | `POST`, 202, rights                                   |
| `.../pull-lock-slot-records-from-omnilock.use-case.ts`      | `execute()` ACK · `process()` work                    |
| `.../pull-lock-slot-records-from-omnilock.dispatcher.ts`    | In-process queue                                      |
| `.../utils/build-lock-slot-record-external-id.util.ts` | Shared `externalId`                                   |
| Omnilock history                                       | `OmnilockListLockHistoryUseCase` → `GET lock/history` |

### Tests

- `pull-lock-slot-records-from-omnilock.use-case.spec.ts`
- `pull-lock-slot-records-from-omnilock.dispatcher.spec.ts`
- `pull-lock-slot-records-from-omnilock.controller.spec.ts`
- `build-lock-slot-record-external-id.util.spec.ts`

---

## Web UI

See `osaccess2-web` → [`src/modules/audit/README.md`](../../../../../osaccess2-web/src/modules/audit/README.md) (openings page action + toasts).
