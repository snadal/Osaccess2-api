# Tenant (organization)

Each **tenant database** holds exactly **one** active `tenant` row (singleton).

## Rules

| Rule | Detail |
|------|--------|
| Singleton | At most one row with `is_active = true` and `deleted_at IS NULL` (enforced by DB index `IDX_tenant_singleton_active`). |
| Create | `POST /v1/tenant` only succeeds when no active row exists → otherwise **409 Conflict**. Used by Root extension / OSAdmin during tenant provisioning. |
| Read | `GET /v1/tenant` returns the singleton (no `id` in the DTO). `GetSessionUseCase` loads tenant via `GetTenantUseCase`. |
| Update | `PUT /v1/tenant/:id` on the canonical row. |

## Migrations

- `1779400000000-feature_154_access_types_use_queues_singletons` (unified production release since `177930`): includes tenant singleton cleanup and partial unique index `IDX_tenant_singleton_active`.

## Related

- Extension flags and `useQueues` live on the **Settings** singleton — see [`SETTINGS.md`](../settings/SETTINGS.md).
- Shared helpers: `tenant/shared/tenant-singleton.util.ts` (`applyActiveTenantFilter`, `findActiveTenant`, `assertNoActiveTenantExist`).
