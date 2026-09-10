# Hotel check-in — reservation availability and conflicts

Private hotel check-in creates a reserved `AccessPolicy` (`isReserved: true`, `extension: HOTEL`) and issues access credentials for the selected spaces.

## Endpoints

| Method | Path | Permission | Purpose |
|--------|------|------------|---------|
| `POST` | `/v1/extensions/hotel/check-in` | `hotel.checkin.create` | Create stay + credentials |
| `POST` | `/v1/extensions/hotel/check-in/prepare` | `hotel.checkin.create` | Stateless KEYCARD_OFFLINE UPSM (`hotelFastKeycardRecording`) |
| `POST` | `/v1/extensions/hotel/check-in/commit` | `hotel.checkin.create` | Persist stay after encode using prepared UPSM |
| `GET` | `/v1/extensions/hotel/check-in/occupancy` | `hotel.checkin.list` | Occupied space ids for a date range |

### Occupancy

Query params: `validFrom`, `validTo` (ISO 8601 **UTC** instants).

The web check-in UI composes these from the calendar day and check-in/out **clock times in `tenant.timeZone`**, then sends UTC via `toISOString()`. The API stores them unchanged in `timestamptz`. Omnilock provisioning converts to tenant-local epoch at the integration boundary; TT Lock offline uses the raw UTC instants (see [`ACCESS-CREDENTIALS.md`](../../core/access/ACCESS-CREDENTIALS.md) — Timezone).

Response:

```json
{ "spaceIds": [1, 3, 12] }
```

Returns active HOTEL stays (without checkout) whose validity range overlaps `[validFrom, validTo)` on at least one space. Includes legacy rows where the guest owner has `extension: HOTEL` but `accessPolicy.extension` was not persisted. Policies with `checkOutAt` set are excluded so rooms become available again after checkout.

### Check-in body flags (conflict handling)

Forwarded to `CreateAccessPolicyUseCase`:

| Field | Default | Behaviour |
|-------|---------|-----------|
| `skipWarningForConflictingAccessPolicies` | `false` | When `false` and overlaps exist → **422** without creating |
| `invalidateConflictingAccessPolicies` | `false` | When `true`, deletes overlapping HOTEL stays before creating the new one |

On conflict without invalidation, the API returns **422** with RFC 7807 Problem Details:

```json
{
  "status": 422,
  "detail": "Conflicting access-policies found, skipping access-policy creation.",
  "extensions": {
    "code": "CONFLICTING_RESERVATIONS",
    "conflictingAccessPolicyIds": [24, 318]
  }
}
```

The web client shows a three-option dialog:

| Action | Retry flags |
|--------|-------------|
| **Cancel overlapping and continue** | `skipWarningForConflictingAccessPolicies=true`, `invalidateConflictingAccessPolicies=true` — **all** overlapping stays on the same room(s) are soft-deleted |
| **Keep overlapping and continue** | `skipWarningForConflictingAccessPolicies=true` only — overlapping stays remain active; new stay and credentials are created |
| **Cancel** | No retry; user returns to the credentials form |

## Space eligibility

Shared util: `access-policy-reservation-conflict.util.ts`

| Rule | Included in check-in / conflict check |
|------|---------------------------------------|
| `isActive = false` | No |
| `isPrivate = true` | No |
| `type = COMMON_AREA` and `canBeReserved = true` | No (office staff booking) |
| Rooms with `canBeReserved = false` | Yes (default for hotel rooms) |

Sub-spaces inherit eligibility from their parent space.

## Conflict detection

1. Resolve target `spaceIds` / `subSpaceIds` from the new check-in (eligible spaces only).
2. Load overlapping active policies in the date range without checkout (hotel scope when `extension = HOTEL`).
3. Keep policies that share at least one target space or sub-space.

Hotel scope (tighter than generic reserved policies):

- `isReserved = true` AND (`accessPolicy.extension = HOTEL` OR `owner.extension = HOTEL`)
- OR legacy: `owner.extension = HOTEL` AND `accessPolicy.extension IS NULL`

## Persistence

`CreateAccessPolicyUseCase` must persist `isReserved` and `extension` from the DTO before `save`. Without these fields, occupancy and conflict queries miss new stays.

## Tests

```bash
npm test -- access-policy-reservation-conflict.util.spec.ts
```

## Related

- Reservations list: [`HOTEL-RESERVATIONS.md`](../access-policies/HOTEL-RESERVATIONS.md)
- Web flow: `osaccess2-web/src/modules/hotel/README.md`
- Access credentials: [`ACCESS-CREDENTIALS.md`](../../core/access/ACCESS-CREDENTIALS.md)
- CardOSAccess UPSM + blackList scenarios: [`src/lib/cardosaccess/README.md`](../../../lib/cardosaccess/README.md)
- Performance plan (KEYCARD_OFFLINE encode): [`KEYCARD-OFFLINE-PERF-PLAN.md`](./KEYCARD-OFFLINE-PERF-PLAN.md)

## KEYCARD_OFFLINE after conflict invalidation

When check-in confirms conflict resolution (`invalidateConflictingAccessPolicies = true`):

1. Overlapping stays on the same room are soft-deleted; their KEYCARD_OFFLINE keys are invalidated when present on the deleted policy.
2. The new stay’s KEYCARD_OFFLINE UPSM includes overlapping **recorded** card UIDs in **`blackList`** (active or invalidated keys in the same space scope).
3. Stays that do **not** overlap the new date range (e.g. a booking two months ahead) are **not** auto-cancelled and their UIDs are **not** blacklisted on the new card.

### Physical card encoding (web)

1. Check-in returns UPSM JSON in `keyResult` / `AccessKey.value` (includes `blackList` when applicable).
2. **Before check-in:** the web client reads the card UID and sends it as `keycardUid`. The API rejects the request if that UID appears in the resolved `blackList` (e.g. cancelled card still blocked on the lock until its source `validTo`). This validation runs **before** creating the guest, access-policy, or invalidating conflicting reservations — a blocked card never triggers auto-cancellation of overlapping stays.
3. `CardRecordingAssistant` encodes immediately with the pre-read UID — no second reader poll; UPSM is sent to CardOSAccess `POST /card/cardupsm` as returned by the API; on success the UID is persisted on the access key.

See the multi-reservation table and limitation list in [`src/lib/cardosaccess/README.md`](../../../lib/cardosaccess/README.md).

## Fast KEYCARD_OFFLINE (`hotelFastKeycardRecording`)

When the tenant setting is **on**:

1. `POST /v1/extensions/hotel/check-in/prepare` validates spaces/dates/conflicts/blacklist and returns UPSM (`status: ready`) or `awaiting_uid` if the UID is still missing. Nothing is persisted (`precheckinId: null`).
2. The web client encodes the chip (`cardupsm`) with that UPSM.
3. `POST /v1/extensions/hotel/check-in/commit` rechecks `inputHash` and calls generate check-in with `precomputedUpsm` + `recordedCardUid` so keys are created already recorded. Response shape matches `POST /check-in`.

When the setting is **off**, only `POST /check-in` is used (legacy UID → persist → encode).

Check-in and COMMIT accept `acceptStartedAt` (epoch ms of Accept). Each created credential stores the same `confirmationTimeMs`. See [`ACCESS-CREDENTIAL-CONFIRMATION-TIME.md`](../../core/access/ACCESS-CREDENTIAL-CONFIRMATION-TIME.md).

`POST /v1/extensions/hotel/access-credentials/prepare` is the same UPSM prepare for an existing reservation policy.
