# `confirmationTimeMs` — Accept → persist

Operator wait from **Accept** until that issuance is persisted on `access_credential`. The web UI confirms immediately after (success toast / encoded-card dialog).

Column: `access_credential.confirmation_time_ms` (`confirmationTimeMs`, integer, nullable).

An Accept can create several credential types. The clock is **per operation**: the same value is stored on every credential created by that Accept.

## Not these other clocks

| Field | Where | What it measures |
| ----- | ----- | ---------------- |
| `confirmationTimeMs` | `access_credential` | Accept → this credential row saved |
| `access_key.recordingTime` | `access_key` | Duration of `CreateAccessKeyUseCase` (API / Omnilock) for **one** key. Fast-path `executeOfflineBatch` does not fill it. |
| `access_key.recordedAt` | `access_key` | Instant the key is marked recorded (chip encoded, or created already recorded) |
| `user.clock` | Client toast / console only | Send credentials (dialog open) → UI success. Not persisted. |
| `user.blocking` | Client toast / console only | Accept → UI success. Not persisted. Closest client twin of `confirmationTimeMs`. |

## How it is calculated

1. Client sends `acceptStartedAt` (epoch milliseconds of the operator Accept click).
2. API stores `Date.now() - acceptStartedAt` when creating the credential (`resolveConfirmationTimeMs`).
3. Bounds: ignore (persist `null`) if missing, not finite, or outside **1–600000** ms (10 minutes).

PIN / mobile / `KEYCARD_ONLINE` include network + SQL after Accept. Fast `KEYCARD_OFFLINE` also includes `cardupsm` because encode runs **before** COMMIT.

Staff generate: `CreateAccessCredentialDto.acceptStartedAt` is accepted; staff UI is not wired in this delivery.

## Clients that send `acceptStartedAt`

- Hotel check-in legacy: `POST /v1/extensions/hotel/check-in`
- Fast check-in: `POST /v1/extensions/hotel/check-in/commit` (retry COMMIT reuses the original Accept epoch)
- Reservation generate: each `POST /v1/extensions/hotel/access-credentials` of the same Accept shares one epoch

## Fast vs legacy KEYCARD_OFFLINE

Setting `hotelFastKeycardRecording` (default `false`):

- **ON (fast path):** encode (`cardupsm`) then COMMIT. `confirmationTimeMs` includes encode. Keys are created already recorded.
- **OFF (legacy):** POST creates the credential, then `CardRecordingAssistant` encodes the chip. The field is Accept → credential created, **not** until `errCode=0`. No PATCH after the assistant in this delivery.

## Average (SQL)

```sql
SELECT AVG(confirmation_time_ms)
FROM access_credential
WHERE confirmation_time_ms IS NOT NULL
  AND created_at >= now() - interval '7 days';
```

## Related

- [`ACCESS-CREDENTIALS.md`](./ACCESS-CREDENTIALS.md)
- [`HOTEL-CHECK-IN.md`](../../extensions/hotel/use-cases/HOTEL-CHECK-IN.md)
- [`KEYCARD-OFFLINE-PERF-PLAN.md`](../../extensions/hotel/use-cases/KEYCARD-OFFLINE-PERF-PLAN.md) §11
