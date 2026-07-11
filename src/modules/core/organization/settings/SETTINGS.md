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

## Migrations

- `1779800000000-enforce_settings_singleton`: soft-deletes duplicate active rows (keeps the most recently updated), adds the partial unique index.

## Avoiding duplicates in dev

E2E `settings.test.js` no longer creates multiple rows per run. Legacy duplicates are cleaned by the migration above.
