# Settings (extension settings)

Each **tenant database** holds exactly **one** active `settings` row (singleton).

## Rules

| Rule | Detail |
|------|--------|
| Singleton | At most one row with `is_active = true` and `deleted_at IS NULL` (enforced by DB index `IDX_settings_singleton_active`). |
| Create | `POST /v1/settings` only succeeds when no active row exists → otherwise **409 Conflict**. Tenant seed creates or updates via `launch-tenant-seed`. |
| Read (session) | `GetSessionUseCase` loads the singleton via `GetSettingsUseCase` without `id`. |
| Update | `PUT /v1/settings/:id` on the canonical row. |
| Delete | Soft-delete; a new row may be created only after the active one is deleted. |
| `useQueues` | Online access provisioning queues (`PIN_CODE_ONLINE`, `KEYCARD_ONLINE`). Configure via `PUT /v1/settings/:id` with `{ "useQueues": true \| false }`. |

## Migrations

- `1779400000000-feature_154_access_types_use_queues_singletons` (unified production release since `177930`): adds `settings.use_queues`, soft-deletes duplicate active rows, adds partial unique index `IDX_settings_singleton_active`.

## Avoiding duplicates in dev

E2E `settings.test.js` no longer creates multiple rows per run. Legacy duplicates are cleaned by the migration above.

## Related

- Tenant profile singleton — see [`TENANT.md`](../tenant/TENANT.md).
- Internal reads use `GetSettingsUseCase` (singleton) via `get-active-settings.util.ts` — not `ListSettingsUseCase` (HTTP list only).
- HTTP `GET/PUT /v1/settings` requires `organization.tenant.read` / `organization.tenant.update` (Root/Admin bypass).
- **Marketplace extension flags** (`hasHotelExtension`, `hasStaffExtension`, etc.): only **Root** may change them on `PUT /v1/settings`. Admin and other roles with `organization.tenant.update` may update operational config (`useQueues`, hotel passcodes, infra digits, etc.) only. Non-root marketplace flag fields are stripped server-side (`marketplace-extension-flags.util.ts`).
