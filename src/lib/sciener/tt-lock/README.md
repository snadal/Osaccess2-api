# TT Lock offline passcode (Sciener)

Local PIN generation for **PIN_CODE_OFFLINE** credentials. Ported from Sciener's reference implementation under `passcode-offline-raw/`.

## Public API

```typescript
import {
  generateScienerTTLockOfflinePasscode,
  ScienerTTLockOfflinePasscodeType,
} from 'src/lib/sciener/tt-lock/scienet-tt-lock-offline-passcode.lib';
```

| Parameter     | Description |
| ------------- | ----------- |
| `lockData`    | Base64-encoded lock payload from APIOnPremise (`lock.data` in DB) |
| `type`        | Passcode type — hotel stays use `PERIOD` (3) |
| `begin`       | Start epoch ms (`accessCredential.validFrom`) |
| `end`         | End epoch ms (`accessCredential.validTo`) |
| `isExclusive` | Exclusive variant (default `false`) |

Use case: `CreatePinCodeOfflineUseCase` → one **unique PIN per lock slot**.

---

## Operational conditions

All of the following must hold for a generated PIN to work on the physical lock:

| # | Condition | Where enforced |
| - | --------- | -------------- |
| 1 | **`lock.data` present** — non-empty Base64 Sciener payload for that lock | `CreatePinCodeOfflineUseCase` |
| 2 | **Lock slot initialized** — active slot with `lockId` and linked lock | `CreatePinCodeOfflineUseCase` |
| 3 | **`validFrom` / `validTo` set** on the access credential | `CreatePinCodeOfflineUseCase` |
| 4 | **`pwdInfo` entry for the begin year** inside decoded `lockData` | `LockManager.generatePassword` |
| 5 | **Valid PERIOD time window** — Sciener rules accept the begin/end pair | `PasswordManager.getPeriodTimeVal` |
| 6 | **Process timezone = tenant timezone** — see [Date / time contract](#date--time-contract) | deployment + Sciener `PasswordManager` |

OSAccess product rules (not Sciener library limits):

| Rule | Detail |
| ---- | ------ |
| Credential type | `PIN_CODE_OFFLINE` only |
| Passcode type | Always `PERIOD` (`ScienerTTLockOfflinePasscodeType.PERIOD`) |
| `isExclusive` | Always `false` in `CreatePinCodeOfflineUseCase` |
| One PIN per lock | Each `AccessKey` gets its own PIN (different `lock.data` → different digits) |
| No cloud push | PIN is computed locally; it is **not** sent to Omnilock or TT Lock cloud |
| Not queued | Offline credentials are never deferred via `AccessProvisioningTask` |

---

## Date / time contract

This is the most important deployment constraint.

1. **Database and REST** store `validFrom` / `validTo` as UTC instants (`timestamptz`).
2. **TT Lock offline** passes those epochs **unchanged** via `toTtLockOfflinePasscodeValidityEpochs()` — **no** `toExternalServiceValidityEpochs()`.
3. **PasswordManager** (Sciener original) decodes epochs with **process-local** `Date` methods (`getHours()`, `getMonth()`, `getDate()`, `getDay()`, `getMinutes()`), **not** `getUTC*()`.
4. **LockManager** selects the yearly encryption keys with `new Date(begin).getFullYear()` (also process-local).

Therefore:

- The Node.js process timezone **must match `tenant.timeZone`** (e.g. `TZ=Europe/Madrid`).
- Web check-in must store UTC instants that represent the tenant wall clock (e.g. 12:00 Madrid → `…T10:00:00.000Z` in summer).
- Running the API in `UTC` while the tenant is `Europe/Madrid` **will produce wrong PINs** unless the library is changed (do not change without re-verifying on hardware).

| Integration | Conversion at boundary |
| ----------- | ---------------------- |
| Omnilock (online PIN, mobile key, keycard) | `toExternalServiceValidityEpochs(..., tenant.timeZone)` |
| TT Lock offline | `toTtLockOfflinePasscodeValidityEpochs()` — raw UTC ms only |
| CardOSAccess UPSM | `toExternalServiceValidityEpochs(..., tenant.timeZone)` |

**Multi-tenant note:** a single API process serving tenants in different IANA timezones cannot generate correct offline PINs for all of them with the current Sciener port. Deploy with one timezone per instance, or accept that all tenants share the process TZ.

---

## Limitations

### Library (do not modify without hardware re-test)

- **`passcode-offline-raw/` is frozen** — port of Sciener App.js; changes require new golden tests **and** physical lock verification.
- **Local date interpretation** — cannot assume UTC-safe behaviour; converting `PasswordManager` to `getUTC*()` broke verified PINs in testing.
- **`numGenerated` is hardcoded to `1`** in `LockManager` — affects `ONCE` / `PERMANENT` variance; irrelevant for hotel `PERIOD`.
- **`DAILYREP` (type 6) is not implemented** — `getTimeVal` returns `-1` → `"Invalid time value."`.
- **PIN length varies by type** — typically 7–9 digits after encryption; not fixed width.
- **No invalidation API** — deleting an offline access key marks it invalidated in OSAccess only; the PIN may still work on the lock until it expires or is cleared on device.

### `lock.data`

- Must come from **APIOnPremise** (Sciener) and be stored on `lock.data`.
- Structure: Base64 → AES decrypt with MAC-derived key → JSON `{ pwdInfo, timestamp }` → AES decrypt `pwdInfo` with padded timestamp key → yearly `{ year, code, secretKey }` entries.
- Corrupt, truncated, or wrong-lock payload → `Failed to decode lock data` or `Failed to decode password information`.
- Missing year in `pwdInfo` for `begin` calendar year → `No password information found for the specified year.`

### PERIOD windows (`PasswordManager.getPeriodTimeVal`)

Hotel stays use type `PERIOD`. Sciener accepts only specific begin/end shapes. Invalid pairs return `-1` → `"Invalid time value."`

All comparisons use **process-local** `Date` parts (`getHours`, `getMinutes`, `getDate`, …).

#### Temporal limits (numeric)

| Granularity | Limit | Notes |
| ----------- | ----- | ----- |
| **Seconds** | Ignored | Not read in `PasswordManager` |
| **Minutes** | `:00` or `:30` only | Other values fail unless both ends are `:00` within 0–360 h |
| **Hours (simple)** | **0–360 h** | Both ends on `:00` → time value = hour difference (24 h stay → `24`) |
| **Hours (extended)** | **361–8784 h** | ~15 days to ~366 days; encoding `1240 + hours - 361` |
| **Days (same hour)** | **16–180 days** | Same local hour on begin/end; encoding `361 + days - 16` |
| **Months** | Same-hour + date rules | Month-span encoding `526 + months - 6` (Sciener month-end edge cases) |
| **Years (`pwdInfo`)** | One entry per calendar year in `lockData` | `LockManager` uses **`begin` local year** only; missing entry → error |

**8784 h** ≈ 366 days (max hour-based span). **360 h** = 15 days (max simple whole-hour span).

#### Supported PERIOD shapes (simplified)

| Case | Rule (local date parts) | Typical hotel use |
| ---- | ------------------------- | ----------------- |
| Whole hours, 0–360 h span | `begin` and `end` minutes = 0 → time value = hour difference | Check-in/out at `:00` (e.g. 12:00–12:00 next day = 24) |
| Same calendar day, partial hours | Start at `:00` or `:30` with end on same day | Short daytime slots |
| Same local hour, 16–180 days | Multi-day stays ending at the same clock time | Long stay |
| 361–8784 h | Extended hour count | Up to ~1 year |
| Anything else | — | **`Invalid time value`** |

**Practical hotel recommendation:** align check-in and check-out to **whole hours in tenant local time** (`:00` minutes). The web check-in UI already does this.

**Cross-year stays:** encryption keys come from `pwdInfo` for the **start year**; ensure `lock.data` includes that year after APIOnPremise sync. The end date may fall in the next year if `getPeriodTimeVal` accepts the window.

### Product / integration

| Limitation | Impact |
| ---------- | ------ |
| **Different PIN per lock** | Guest email may list multiple PINs with room/slot labels |
| **≠ online PIN** | `PIN_CODE_OFFLINE` digits differ from `PIN_CODE_ONLINE`; online→offline fallback generates a **new** offline PIN per failed slot |
| **≠ CardOSAccess** | UPSM uses different crypto and tenant-local epochs |
| **No sync with lock clock** | Assumes lock internal calendar matches the validity window encoded in the PIN |

---

## Passcode types (Sciener enum)

| Index | Name | OSAccess usage |
| ----- | ---- | -------------- |
| 1 | `ONCE` | Not used in credentials |
| 2 | `PERMANENT` | Not used in credentials |
| 3 | `PERIOD` | **Hotel / staff offline PIN** |
| 4 | `DELETE` | Not used in credentials |
| 5–14 | `*REP` | Recurring types; not used in credentials |
| 6 | `DAILYREP` | **Throws** — not implemented in `PasswordManager` |

---

## Error conditions

| Error message | Cause |
| ------------- | ----- |
| `Invalid passcode type: N` | Type index not in 1–14 |
| `Failed to decode lock data: …` | Invalid Base64, MAC, or AES payload |
| `Failed to decode password information: …` | Invalid `pwdInfo` or timestamp key |
| `No password information found for the specified year.` | No `pwdInfo` entry for `begin` year (local) |
| `Invalid time value.` | begin/end pair rejected by `getPeriodTimeVal` (includes `DAILYREP`) |
| `Lock data not valid…` | Empty `lock.data` in DB |
| `Failed to generate offline pin code…` | Wrapper from `CreatePinCodeOfflineUseCase` |

---

## Manual CLI

```bash
# Process TZ must match tenant (verified fixtures use Europe/Madrid)
set TZ=Europe/Madrid
npx ts-node -r tsconfig-paths/register src/lib/sciener/tt-lock/passcode-offline-raw/App.ts
```

Edit fixtures in `passcode-offline-raw/App.ts`.

---

## Hardware-verified fixtures

Golden tests in `scienet-tt-lock-offline-passcode.lib.spec.ts` pin `TZ=Europe/Madrid` in `beforeAll`:

| Lock fixture | begin / end (UTC) | PERIOD PIN |
| ------------ | ----------------- | ---------- |
| `HARDWARE_LOCK_DATA` | `1784023200000` → `1784109600000` | `2120375` |
| `HARDWARE_LOCK_DATA_2` | same | `4810229` |

Window: 14–15 Jul 2026, 12:00–12:00 Europe/Madrid (10:00–10:00 UTC in DB).

---

## Tests

```bash
npm test -- --testPathPattern=scienet-tt-lock-offline-passcode.lib.spec
npm test -- --testPathPattern=create-pin-code-offline.use-case.spec
```

---

## Related docs

- [`ACCESS-CREDENTIALS.md`](../../../modules/core/access/ACCESS-CREDENTIALS.md) — credential types, timezone boundaries, offline PIN semantics
- [`tenant-timezone.util.ts`](../../../shared/common/utils/tenant-timezone.util.ts) — outbound conversion helpers (TT Lock uses `toTtLockOfflinePasscodeValidityEpochs` only)
