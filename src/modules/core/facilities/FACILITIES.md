# Facilities domain (Core)

Purpose and boundaries of the **`facilities`** aggregate inside `CoreModule`. Complements the overview in [`CORE.md`](../CORE.md) and the repository tree in [`ARCHITECTURE.md`](../../../../ARCHITECTURE.md).

---

## What this domain owns

**Facilities** covers everything **tied to the physical deployment**: building geometry (where things are) and **equipment** installed at those points (locks, readers, gateways).

**Logical / virtual** access-control concerns —credentials, keys, policies, profiles, schedulers, provisioning tasks— live under **`access`** (and **`iam`** for identity). Those modules **reference** facilities entities (e.g. policies pointing at buildings, floors, spaces, or lock slots) but are not part of the “physical site” domain.

---

## Team glossary

| Term | Meaning in this codebase |
| ---- | ------------------------ |
| **`FacilitiesModule`** | Nest façade that imports and re-exports both physical subgroup modules (`DevicesModule` + `InfrastructureModule`). Other core code typically depends on `FacilitiesModule` when it needs both sides, or on the specific submodule. |
| **`facilities/devices`** | **Installed equipment**: gateways, locks, card readers. It models the **device**, not primarily “where the door sits” in the building hierarchy. |
| **`facilities/infrastructure`** | **Physical layout of the building and spaces**: buildings, floors, spaces, sub-spaces, space groups and tags, and **openings / lock slots** as physical anchor points where a lock may mount. Here, *infrastructure* does **not** mean platform/runtime infrastructure (Redis, queues, Kubernetes, etc.). |

Onboarding readers: this table prevents the usual ambiguity of the word “infrastructure” in other repositories.

---

## Directory layout

```
src/modules/core/facilities/
├── FACILITIES.md           # This document
├── facilities.module.ts    # Imports DevicesModule, InfrastructureModule
├── devices/
│   ├── devices.module.ts
│   ├── gateways/
│   ├── locks/
│   └── card-readers/
└── infrastructure/
    ├── infrastructure.module.ts
    ├── buildings/
    ├── floors/
    ├── spaces/
    ├── sub-spaces/
    ├── space-tags/
    ├── space-groups/
    └── lock-slots/
```

---

## Typical dependencies between submodules

- **`infrastructure`** models hierarchies and mount points (**`LockSlot`** linked to **`SubSpace`**, etc.).
- **`devices`** models **`Lock`**, **`Gateway`**, **`CardReader`**, linked to slots, spaces, or other entities per use-case rules.

Nest dependencies may cross **`devices`** and **`infrastructure`** (e.g. lock-slots and locks); cyclic graphs should stay resolved with **`forwardRef`** where that pattern already applies.

---

## Related extensions

- The **facilities extension** (`src/modules/extensions/facilities/`, `FacilitiesExtensionModule`) aggregates Nest classes **`DevicesModule`** and **`InfrastructureModule`** that expose **`GET /extensions/facilities/devices`** and **`GET /extensions/facilities/infrastructure`** (aggregated listings). Omnilock gateway **inventory** pull is **`POST /gateways/pull-omnilock`** (`PullGatewaysUseCase`). Status-only pulls: **`POST /locks/pull-status-from-omnilock`**, **`POST /locks/:id/pull-status-from-omnilock`**, **`POST /gateways/pull-status-from-omnilock`**, **`POST /gateways/:id/pull-status-from-omnilock`**. LockSlot name push: **`POST /lock-slots/push-name-to-omnilock`**, **`POST /lock-slots/:id/push-name-to-omnilock`**.

---

## Code imports

Absolute paths commonly use the `src/` alias:

- `src/modules/core/facilities/devices/...`
- `src/modules/core/facilities/infrastructure/...`

Other core groups may use relative imports into `facilities/` depending on file depth.

---

## Recent noteworthy changes

- **`POST /v1/spaces`**: creates a **DEFAULT** sub-space automatically (`CreateSpaceUseCase` → `CreateSubSpaceUseCase`). Clients should not require a separate sub-space creation step for new rooms or common areas.
- Omnilock gateway **inventory**: **`POST /gateways/pull-omnilock`** (`PullGatewaysUseCase`) under core gateways (not the facilities extension). Status pull: **`…/pull-status-from-omnilock`**. LockSlot alias push: **`…/push-name-to-omnilock`**.

- **`gateway-slots`** was removed from core; gateways are created and updated without an intermediate slot entity.

- **List spaces with nested relations:** `ListSpacesUseCase` joins lock slots via `lockSlots.keys` (TypeORM property on `LockSlot`), not legacy `access-keys` / `accessKeys` names.

- **Space groups membership:** `AddSpacesToSpaceGroupDto` / `RemoveSpacesFromSpaceGroupDto` treat route `id` as optional in the JSON body (`@IsOptional()`), because controllers set `dto.id` from `:id` after validation. Required body field: `spaceIds: number[]`.

- **E2E:** `test/spaces.test.js`, `test/subspaces.test.js`, `test/space-groups.test.js`; pitfalls (cascade delete when moving floor/space) documented in [`test/RBAC-E2E.md`](../../../../test/RBAC-E2E.md).

- Released versions: [`CHANGELOG.md`](../../../../CHANGELOG.md).
