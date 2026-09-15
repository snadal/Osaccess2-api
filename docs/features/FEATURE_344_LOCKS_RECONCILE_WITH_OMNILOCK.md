# Feature 344 — Locks reconcile with Omnilock (zombie cleanup)

Keeps **OSA2 `Lock` rows** aligned with **Omnilock `lock/list`**.

When a physical lock is deleted or re-initialized only on Omnilock (or the same MAC is initialized on another slot), OSA2 can keep an active `Lock` with a dead `externalId` still linked from `lock_slot.lock_id`. The panel then shows “initialized” locks that no longer exist remotely.

---

## Problem

**Symptom:** `GET /v1/locks` / lock-slots with `lockId` show locks as initialized and linked, but Omnilock no longer has those `lockId`s.

**Root cause:** OSA2 ↔ Omnilock drift.

| Layer | State for a zombie |
| ----- | ------------------ |
| OSA2 `lock` | `isActive=true`, `externalId` set |
| OSA2 `lock_slot` | `lock_id` points at that lock |
| Omnilock | no row for that `externalId` |

Local reconcile (`ReconcileLockSlotLockRelationUseCase`) only clears FK when the lock is missing, soft-deleted, or has empty `externalId`. It does **not** treat “active + externalId absent from Omnilock” as stale.

**Evidence (`plazaaragon`, 2026-09-15):**

| OSA2 lock | externalId | lockSlotId | In Omnilock list |
| --------- | ---------- | ---------- | ---------------- |
| 13 | 8318744 | 3 | yes |
| 14 | 8318745 | 2 | yes |
| **4** | 8313819 | 4 | **no (zombie)** |
| **10** | 8315762 | 6 | **no (zombie)** |

Locks 4 and 10 shared MAC `81:A9:B0:89:D8:4B` (same hardware on two slots). UpKey `DELETE /v1/locks/11` and `/12` (2026-09-09) completed correctly including Omnilock; residual damage was older/other zombies.

**What already worked:** `DeleteLockUseCase` (unlink `lock_id` + soft-delete + Omnilock best-effort). Missing piece: detect zombies and call it.

---

## Solution (two layers)

1. **Cure — reconcile**
   - `POST /v1/locks/reconcile-with-omnilock` (+ `dryRun`)
   - Temporary auto-run from `GET /v1/locks` (always on in code until removed manually)
2. **Prevention**
   - Pull-status: Omnilock “lock missing” → `DeleteLockUseCase`
   - Create-lock: soft-delete other active locks with the same MAC before linking the new one

```
POST /v1/locks/reconcile-with-omnilock
GET  /v1/locks  (TEMPORARY — always on until code removal)
        │
        ▼
ReconcileLocksWithOmnilockUseCase
  ├── Omnilock credentials + fetchAllOmnilockLocks (paginated lock/list)
  ├── Diff local externalId vs Omnilock lockId
  └── DeleteLockUseCase for zombies

POST /v1/locks/:id/pull-status-from-omnilock
POST /v1/locks/pull-status-from-omnilock
        └── LockOmnilockPullStatusService → delete if detail = missing lock

POST /v1/locks (create)
        └── deleteActiveLocksWithSameMac(mac)
```

---

## API — `POST /v1/locks/reconcile-with-omnilock`

- **Auth / rights:** same as other sync endpoints (`facilities.devices.sync`)
- **Query:** `dryRun=true|false` (default false)
- **Behavior:** never fails the HTTP call solely because Omnilock is down — returns `skipped: true` + `reason`
- **Response `data`:**

| Field | Meaning |
| ----- | ------- |
| `dryRun` | Report-only when true |
| `skipped` | Credentials/list failed; no deletes |
| `reason` | Skip reason |
| `omnilockCount` | Distinct Omnilock lockIds |
| `localActiveCount` | Active local locks with `externalId` |
| `removed` | Zombies (deleted unless dryRun) |
| `kept` | Local locks still present in Omnilock |
| `omnilockOnly` | Omnilock locks with no local `externalId` match (informational) |

Example:

```http
POST /v1/locks/reconcile-with-omnilock?dryRun=true
x-tenant-id: plazaaragon
```

---

## Temporary hook — `GET /v1/locks`

**Always on** in code (no env flag). `ListLocksUseCase` runs reconcile (best-effort) before querying, throttled **per tenant every 5 minutes** (`LocksReconcileOnListThrottleService`).

Code markers:

```ts
// TEMPORARY — feature/344 reconcile-on-list (always on until removed in code)
// Remove after cleanup release: see docs/features/FEATURE_344_LOCKS_RECONCILE_WITH_OMNILOCK.md § Retirada
```

### Retirada (siguiente release / parque limpio)

**Criterio:** en tenants afectados, `POST /v1/locks/reconcile-with-omnilock?dryRun=true` → `removed: []` de forma estable.

**Pasos (solo código — no hay env que apagar):**

1. Confirm with dryRun that no zombies remain on affected tenants.
2. Remove from code:
   - reconcile call / `maybeReconcileWithOmnilock` in `ListLocksUseCase`
   - `LocksReconcileOnListThrottleService` (+ spec)
3. **Keep:**
   - `POST /v1/locks/reconcile-with-omnilock`
   - pull-status missing → delete
   - create-lock same-MAC cleanup
   - `fetchAllOmnilockLocks` + core tests
4. CHANGELOG: “remove temporary reconcile-on-list hook (feature/344)”.
5. Mark this section done with date.

No DB migration required. No environment variable.

---

## Prevention details

### Pull-status

`LockOmnilockPullStatusService.pullStatusDetailed`:

- If Omnilock `lock/detail` fails with a **missing lock** message (`Invalid lock id`, `invalid lockid`, “does not exist”, etc. via `isOmnilockLockMissingError`), call `DeleteLockUseCase`.
- Do **not** delete on auth/network/gateway-busy errors.
- Single pull may return `removedBecauseMissingInOmnilock: true` on the payload.
- Bulk pull counts `removed`.

### Create-lock (MAC)

After Omnilock detail sets `macAddress`, delete other **active** locks with the same MAC (case-insensitive) via `DeleteLockUseCase`, then save/link the new lock. Covers reinit of the same hardware onto another slot.

---

## Files

| Area | Path |
| ---- | ---- |
| Reconcile use case | `src/modules/core/facilities/devices/locks/use-cases/reconcile-locks-with-omnilock/` |
| List hook | `.../list-locks/list-locks.use-case.ts` |
| Throttle | `.../services/locks-reconcile-on-list-throttle.service.ts` |
| Pull-status | `.../services/lock-omnilock-pull-status.service.ts` |
| Missing util | `.../shared/omnilock-lock-missing.util.ts` |
| Create MAC cleanup | `.../create-lock/create-lock.use-case.ts` |
| Omnilock list util | `src/modules/integrations/omnilock/shared/omnilock-fetch-all-locks.util.ts` |
