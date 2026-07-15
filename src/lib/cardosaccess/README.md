# CardOSAccess UPSM payload generation

Pure library and integration layer that builds the JSON consumed by the CardOSAccess desktop encoder (`cardupsm`).

## Layout

| Path | Role |
| ---- | ---- |
| `generate-card-upsm-params.lib.ts` | Pure function — lock `list`, optional UID `blackList`, encryption |
| `examples/lock.example.json` | Access-only payload (no invalidations) |
| `examples/lock-invalidation.example.json` | Access + `blackList` reference shape |
| `examples/building-floor.example.json` | Zone/floor access (`mac: 0`) — not implemented in API yet |

Integration: `GET /v1/integrations/cardosaccess/cardupsm-params` → `GetCardOsAccessCardUpsmParamsUseCase`.

Offline keycard orchestration: `CreateKeycardOfflineUseCase`, `CreateAccessCredentialUseCase` (KEYCARD_OFFLINE).

## UPSM structure (terminology)

CardOSAccess uses two arrays inside each `upkeyList` entry. Do **not** confuse them with “whitelist/blacklist of reservations”:

| Field | Meaning |
| ----- | ------- |
| **`list`** | Lock access rows for the **new** card — one entry per lock slot (MAC, `buildNo`, `floorNo`, `endDate`, …). Grants opening rights on those locks until `endDate`. |
| **`blackList`** | Physical card UIDs (hex) to **revoke** on those locks when the new card is encoded. Does not grant access. |

The card being created is **not** listed in either array until it is physically recorded; after encoding, its decimal UID is stored on `AccessKey.value`.

## `blackList` generation (KEYCARD_OFFLINE)

When creating a new offline keycard, the API may attach `blackList` so previously issued cards for the same room/common areas stop working on the locks written by this encode pass.

**Resolver:** `ResolveKeycardOfflineBlackListUidsService`  
**Library input:** `GenerateCardUpsmParamsInput.blackListUids` (hex strings)

### Inclusion rules (all must pass)

1. `AccessKey.type = KEYCARD_OFFLINE`
2. `AccessKey.isRecorded = true` and `value` is a card UID (decimal or hex), **not** UPSM JSON
3. Validity **overlaps** the new credential window (inclusive SQL):
   - `COALESCE(key.validFrom, credential.validFrom) <= new.validTo`
   - `COALESCE(key.validTo, credential.validTo) >= new.validFrom`
4. Credential **or** its access policy shares at least one `spaceId` or `subSpaceId` with the new credential scope
5. Not the credential currently being created (`excludeAccessCredentialId`)

Both **invalidated/cancelled** keys and **still-active** recorded keys are included. Active keys matter for hotel check-in when a conflicting reservation is deleted but the physical card UID remains on another key row that was not marked invalidated.

**Same physical card:** when the encoder already knows the card UID (decimal or hex), pass `excludeCardUid` / `excludeBlackListUids` so that UID is **not** blacklisted — re-encoding the same card must not revoke itself.

**Hotel web app:** check-in stores the full UPSM (including `blackList`) before the UID exists. `CardRecordingAssistant` reads the UID from the reader and calls `excludeCardUidFromUpsmKeyResult()` in-memory immediately before `POST /card/cardupsm` — no extra OSAccess API call.

Stored decimal UIDs (post-encoding) are converted to uppercase hex via `cardUidValueToHex` (`normalizeCardUidToHex` in the pure lib).

### `blackList` endDate per UID

Each `blackList` row uses the **source stay `validTo`** of that UID (`COALESCE(accessKey.validTo, accessCredential.validTo)`), converted with `toExternalServiceEpochMs` — **not** the new card’s `validTo`.

When the same UID matches several invalidated keys, **`mergeBlackListEntriesByUid`** keeps the entry with the **latest `validTo`** (most critical — longest validity window on the physical card).

### Signature

Each `blackList` entry is signed as: `hotelInfo + endDate + uid` where `endDate` is that UID’s own converted `validTo`.

## Hotel check-in ordering

With `invalidateConflictingAccessPolicies = true`:

1. `CreateAccessPolicyUseCase` deletes overlapping stays (`DeleteAccessPolicyUseCase`) → prior keys marked invalidated
2. New policy + credential are created
3. UPSM is built → resolver sees invalidated keys from step 1

Conflict detection uses **date overlap on the same spaces**, not “currently checked in”. A future stay two months ahead is **not** auto-cancelled when booking three days starting today.

See [`HOTEL-CHECK-IN.md`](../../modules/extensions/hotel/use-cases/HOTEL-CHECK-IN.md) and the scenario section below.

## Worked scenario (multi-reservation room)

Assume **today = D0**. Same room. New stay **B** = `[D0, D0+3)` with `invalidateConflictingAccessPolicies = true`.

| Stay | Window | State before check-in | Auto-cancelled on B? | In `blackList` for B? |
| ---- | ------ | --------------------- | -------------------- | --------------------- |
| **A** | `[D0+60, D0+63]` | Active (future) | No (no date overlap) | No (still active; even if manually cancelled, dates do not overlap B) |
| **B** | `[D0, D0+3]` | Being created | — | No (excluded; no UID yet) |
| **C** | `[D0-2, D0+1]` | Active now | **Yes** (overlaps B) | **Yes** — if C had recorded KEYCARD_OFFLINE UIDs |
| **D** | ~1 month ago | Finished | No | No (validity ended before D0) |
| **E** | ~2 months ago | Cancelled | No | No (validity ended before D0) |

**`list` for B:** every lock slot in B’s scope (room + included common areas), with `endDate = B.validTo`.

## Known limitations (not covered)

Document these when designing hotel ops or future changes:

| Gap | Effect |
| --- | ------ |
| **Overlapping stay not invalidated** | If check-in proceeds without cancelling an overlapping stay (`invalidateConflictingAccessPolicies = false` and warning bypassed), prior **recorded** keys with overlapping dates are still included in `blackList` when the new KEYCARD_OFFLINE is created — but the old stay remains active in DB until manually cleaned up. |
| **Unrecorded prior card** | Cancelled credential whose keys never finished encoding (`isRecorded = false`, `value` still UPSM JSON) → **no UID** → cannot appear in `blackList`. |
| **Future stay manually cancelled** | Cancelling a non-overlapping future stay invalidates keys in DB but they are **not** blacklisted on a new card (date overlap rule). |
| **Past cancelled stays** | Same — no date overlap with the new window → excluded. |
| **KEYCARD_ONLINE only** | Resolver targets **KEYCARD_OFFLINE** only; online card UIDs are provisioned via Omnilock, not CardOSAccess `blackList`. |
| **Delete keycard offline** | `DeleteKeycardOfflineUseCase` only marks local invalidation; it does **not** build a standalone invalidation card. Revocation on locks for re-issued stays relies on the **next** KEYCARD_OFFLINE create flow. |
| **Zone/floor cards** | `building-floor.example.json` (`mac: 0`) is not generated by the API yet. |

## API query parameter

`GET .../cardupsm-params?blackListUids=8D18DFF0,AB12CD34` — optional manual override for integrators/tests. Each UID uses the request **`validTo`** as its `blackList` `endDate`. Optional `excludeCardUid` (decimal or hex) omits that UID from the output. Production hotel flow resolves UID + source `validTo` automatically in create use cases; same-card exclusion at encode time is handled in the web client (see above).

## Tests

```bash
npm test -- generate-card-upsm-params.lib.spec.ts
npm test -- card-uid-to-hex.util.spec.ts
npm test -- resolve-keycard-offline-blacklist-uids.service.spec.ts
npm test -- get-cardupsm-params.use-case.spec.ts
npm test -- create-keycard-offline.use-case.spec.ts
npm test -- create-access-credential.use-case.spec.ts
```

## Related

- [`ACCESS-CREDENTIALS.md`](../../modules/core/access/ACCESS-CREDENTIALS.md) — KEYCARD_OFFLINE orchestration
- [`HOTEL-CHECK-IN.md`](../../modules/extensions/hotel/use-cases/HOTEL-CHECK-IN.md) — conflict invalidation before credential issue
