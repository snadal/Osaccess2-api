# Feature 360 — Hotel guest: Upkey link + web access

Three different jobs. Do not mix names or paths.

| Job | Meaning | Where |
| --- | --- | --- |
| **Check-in** | Reception creates the stay + credentials | `POST /v1/extensions/hotel/check-in`, SPA `/hotel-checkin` |
| **Reservation** | The stay (`AccessPolicy` hotel, `isReserved`) | Staff `/hotel-reservations`; guest SPA `/reservation/:code`; API `guest-reservations` |
| **App link** | Open Upkey, or 302 to the store | `GET /upkey/hotel/:token` on `api.osaccess.cloud` (no `/v1`) |

Hotel `MOBILE_KEY` email sends **both** guest CTAs:

| Param | Opens |
| --- | --- |
| `upkeyUrl` | App (Universal Link / App Link) |
| `webAppUrl` | Public SPA; loads the stay without the search form |

Staff `SEND_MOBILE_KEYS` gets neither.

Token encoding is FEATURE_319 (`{tenantRef}-{policyCode}`, e.g. `00A-ADKV42A`). This feature is the **URLs**, the **fallback 302**, `Tenant.osadminTenantId`, and the email params.

---

## App link: `/upkey/hotel/:token`

Canonical (API host, no `/v1`):

```
https://api.osaccess.cloud/upkey/hotel/00A-ADKV42A
```

The segment `hotel` is the channel so a future staff token can live at `/upkey/staff/:token`. `:token` stays opaque (`00A-ADKV42A`).

Well-known files that Apple and Google scrape **must** be on the same host (`api.osaccess.cloud`). Staff login is out of this flow.

```
Email tap → Universal Link / App Link on api.osaccess.cloud
  → App installed: OS opens Upkey, prefills 00A-ADKV42A
  → App missing: Nest 302 to App Store / Play Store (User-Agent)
```

`GET /upkey/hotel/:token` does **not** load the reservation. After the app opens, Upkey calls `GET /v1/extensions/upkey/hotel/guest-reservations/:code`. The redirect only decodes `tenantRef` to open that hotel DB and read store URLs from settings (`ekeyAccessCredentialMovileAppIOSURL` / `AndroidURL`).

AASA `paths`: `['/upkey/hotel/*']`. HTTP metrics skip `/.well-known` and paths that **start with** `/upkey/` (not `/v1/extensions/upkey/...`).

---

## Token (FEATURE_319)

| Piece | Encoding | Example |
| --- | --- | --- |
| `tenantRef` | OSAdmin tenant **id** in **base 36**, uppercase, 3 chars. Max `46655`. | `00A` → **10** |
| `policyCode` | `AccessPolicy.code` | `ADKV42A` |

OS Access encodes. Upkey (and the SPA) decode. Never put `00A` in `x-tenant-id`. Never encode local `Tenant.id` (almost always `1`).

### `Tenant.osadminTenantId`

Column `osadmin_tenant_id` on the local tenant singleton. Not in initialize/create/seed. No backfill endpoint.

`RepositoryService.getDataSource()` already loads the tenant from OSAdmin (`data.id`). After the migration:

1. No local tenant row → no-op.
2. `osadminTenantId` already set → no-op.
3. Column null → persist `data.id` (best-effort; write failure is logged, the request continues).

---

## Endpoints (app link + well-known)

`VERSION_NEUTRAL`. Public, no tenant, no throttle. Well-known JSON is raw (no `{ data, meta, traceId }`).

| Method | Path | Role |
| --- | --- | --- |
| `GET /.well-known/assetlinks.json` | Android App Links (`com.omnitecsystems.upkey2`) |
| `GET /.well-known/apple-app-site-association` | iOS Universal Links (`DG4T69Q983.com.omnitecsystems.upkey2`) |
| `GET /upkey/hotel/:token` | 302 to tenant store URLs (`@Res()`, no envelope) |

`GET /check-in/:token` and `GET /v1/upkey/hotel/:token` are **not** this fallback.

---

## Email (`HOTEL` + `MOBILE_KEY`)

```
upkeyUrl  = {osaccessServiceUrl}/upkey/hotel/{token}
webAppUrl = {osaccessWebUrl}/reservation/{token}
```

`osaccessServiceUrl` trailing slash stripped; fallback `https://api.osaccess.cloud`. Universal Links only work if that host is in Upkey’s associated domains.

- No `osadminTenantId` → email without `upkeyUrl` (web URL can still use the policy code if `osaccessWebUrl` is set).
- No `osaccessWebUrl` → without `webAppUrl`.

OSAdmin templates `hotelSendMobileKeys` (9 languages) declare `<<upkeyUrl>>` and `<<webAppUrl>>`. After deploying OSAdmin, each OS Access tenant must **pull** templates.

---

## Web (osaccess2-web)

Public guest reservation (doors / remote open): `/reservation` (form) and `/reservation/:code`.

The email `webAppUrl` is `/reservation/00A-ADKV42A`. The SPA parses the token, sets `x-tenant-id` to the decimal OSAdmin id, calls `GET /v1/extensions/hotel/guest-reservations/:code` with the **policy code only**, and opens the doors view. No search form.

Not the same host or path as the app link. UI: [`GUEST-RESERVATION.md`](../../../osaccess2-web/src/modules/hotel/GUEST-RESERVATION.md).

---

## Upkey app (not this repo)

- Associated domain: `api.osaccess.cloud`
- Handle `/upkey/hotel/{token}` into the guest field (full token)
- Then `GET /v1/extensions/upkey/hotel/guest-reservations/:code` with decimal `x-tenant-id`

---

## Tests

- AASA `paths`: `/upkey/hotel/*`
- `GET /upkey/hotel/:token` 302 (iOS vs Android UA)
- Encoder + `webAppUrl` builder
- Hotel email includes `upkeyUrl` and `webAppUrl`; staff does not
- Web: parse `00A-ADKV42A` → policy code + tenant `10`; session persist for auto-enter
