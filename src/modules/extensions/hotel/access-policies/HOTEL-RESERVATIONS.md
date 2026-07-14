# Hotel reservations — list, credentials, and lifecycle

Private hotel reservations are `AccessPolicy` rows with `extension: HOTEL`. The web **Reservations** page lists them and supports credential generation and deletion on an existing stay.

## Endpoints

| Method | Path | Permission | Purpose |
|--------|------|------------|---------|
| `GET` | `/v1/extensions/hotel/access-policies` | `hotel.reservations.list` | Paginated reservation list |
| `GET` | `/v1/extensions/hotel/access-policies/:id` | `hotel.reservations.list` | Reservation detail |
| `POST` | `/v1/extensions/hotel/access-credentials` | `hotel.checkin.create` | Add credentials to an existing stay |
| `DELETE` | `/v1/extensions/hotel/access-policies/:id` | `hotel.checkin.update` | Cancel stay (soft-delete policy + credentials) |

## List filter — open reservations only

Query params on `GET /v1/extensions/hotel/access-policies` (via `ListAccessPolicyDto`):

| Param | Default (web) | Behaviour |
|-------|---------------|-----------|
| `openReservationsOnly` | `true` when toggle is off | `isActive = true`, `checkOutAt IS NULL`, and (`validTo IS NULL` OR `validTo >= now`) |
| `includeDeleted` | `true` when toggle is on | Omits the default `isActive = true` filter so soft-deleted stays appear |

When the web toggle **Show all reservations** is enabled, `openReservationsOnly` is omitted and `includeDeleted=true` is sent so ended, checked-out, and cancelled (soft-deleted) stays appear.

When `openReservationsOnly=true`, list responses include `meta.counts.closedReservations` (total hotel reservations minus open count, same search/filters; the total query uses `includeDeleted=true` so cancelled stays are counted). The web uses this for the toggle hint instead of a second list request.

## Detail — soft-deleted stays

`GET /v1/extensions/hotel/access-policies/:id` accepts `includeDeleted=true`. Required for cancelled stays (`isActive = false`), including those replaced during check-in conflict resolution. The web reservations page always passes this on detail and credential fallback requests so a selected cancelled row does not return 404.

The controller must type the query as `HotelGetAccessPolicyDto` (not `Omit<…>`) so the global `ValidationPipe` runs `@Transform` on booleans; otherwise `includeDeleted` stays the string `"true"` and the active filter is still applied.

## Search

Query param `search` (trimmed) matches when **any** of these fields contain the term (case-insensitive):

- Reservation `code`
- Guest `owner.email`
- Linked space `code` (room / main room)

The web search box placeholder: code, email, or main room.

## Generate credentials on an existing stay

Unlike `POST /extensions/hotel/users/:id/generate-access-credentials` (which targets the guest's first owned policy), the reservations UI calls:

```
POST /v1/extensions/hotel/access-credentials
{
  "accessPolicyId": <reservation id>,
  "type": "PIN_CODE_ONLINE",
  "email": "guest@example.com",
  "emailLanguage": "ES"
}
```

`emailLanguage` follows the same rules as check-in (see [`ACCESS-CREDENTIALS.md`](../../core/access/ACCESS-CREDENTIALS.md)).

## Delete reservation

`DELETE /v1/extensions/hotel/access-policies/:id` runs the standard cascade: external key invalidation, then soft-delete of keys, credentials, and the policy.

## Register check-out

`POST /v1/extensions/hotel/access-policies/:id/checkout` records guest departure:

- Sets `checkOutAt` (defaults to now).
- Revokes active credentials and keys (external invalidation + local soft-delete).
- Keeps the access-policy row active (no `deletedAt`) so the stay remains in history.

## Update reservation lifecycle timestamps

`PUT /v1/extensions/hotel/access-policies/:id` accepts `checkInAt`, `checkOutAt`, and date/space changes. The web uses it for **Register check-in** (`checkInAt = now`).

When credentials are created via `POST /check-in`, the API sets `checkInAt` to the stay `validFrom` (credential start).

## Related

- Check-in (new stays): [`HOTEL-CHECK-IN.md`](../use-cases/HOTEL-CHECK-IN.md)
- Web module: `osaccess2-web/src/modules/hotel/README.md`
