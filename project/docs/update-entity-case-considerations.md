# Update Entity Case Considerations

This document outlines the pattern and rules for implementing UPDATE operations in use cases across the project.

## Core Principle

**"Undefined means don't update"**: If a field is not provided in the DTO, it should NOT be updated in the database. Only the fields explicitly provided should be modified.

## The Problem

Before implementing this pattern, use cases were using `RepositoryUtils.save()` with the entire entity:

```typescript
// ❌ WRONG - This can cause issues
const updatedEntity = await RepositoryUtils.save({
  repository: entityRepository,
  entity: {
    ...existingEntity,    // Includes all existing values
    ...updateDto,        // Only partially updates
  } as Entity,
});
```

This approach had problems:
1. It spreads the entire existing entity, potentially including stale data
2. If the DTO has `undefined` for some fields, they might overwrite existing values unexpectedly

## The Solution

### For Simple Fields

Use `RepositoryUtils.update()` which only updates the fields that are explicitly provided:

```typescript
// ✅ CORRECT - Only updates fields present in the DTO
const { id: _, ...updateData } = updateDto;

if (Object.keys(updateData).length > 0) {
  await RepositoryUtils.update({
    repository: entityRepository,
    criteria: id,
    partialEntity: updateData,  // Only contains fields from DTO
    operation: 'updating',
    logger: this.logger,
  });
}
```

### For ManyToOne Relations

ManyToOne relations (e.g., `buildingId`, `floorId`) must be handled separately using the query builder:

```typescript
const { id: _, buildingId, ...updateData } = updateFloorDto;

// Update simple fields
if (Object.keys(updateData).length > 0) {
  await RepositoryUtils.update({
    repository: floorRepository,
    criteria: id,
    partialEntity: updateData,
    operation: 'updating',
    logger: this.logger,
  });
}

// Update relation separately
if (buildingId !== undefined) {
  if (buildingId === null) {
    // Explicitly remove the relation
    await floorRepository
      .createQueryBuilder()
      .relation(Floor, 'building')
      .of(id)
      .set(null);
  } else {
    // Set new relation
    await floorRepository
      .createQueryBuilder()
      .relation(Floor, 'building')
      .of(id)
      .set(buildingId);
  }
}
```

### For ManyToMany Relations

When updating ManyToMany relations, use `save()` but only include the relations being updated:

```typescript
const hasRelationUpdates = buildingIds !== undefined || floorIds !== undefined;

if (hasRelationUpdates) {
  const updatedModel: any = {
    id: existingProfile.id,
    createdAt: existingProfile.createdAt,
    ...restUpdateData,
  };

  // Only include relations that are explicitly provided
  if (buildingIds !== undefined) {
    updatedModel.buildings = buildings || [];
  }
  if (floorIds !== undefined) {
    updatedModel.floors = floors || [];
  }

  updatedProfile = await RepositoryUtils.save({
    repository: profileRepository,
    entity: updatedModel as Profile,
    operation: 'updating',
    logger: this.logger,
  });
} else {
  // For simple fields, use update()
  await RepositoryUtils.update({
    repository: profileRepository,
    criteria: id,
    partialEntity: restUpdateData,
    operation: 'updating',
    logger: this.logger,
  });
}
```

## Field Handling Semantics

The implementation distinguishes between:

| DTO Value | Meaning | Behavior |
|-----------|---------|----------|
| `undefined` | Field not provided | **Don't touch** - Keep existing value |
| `null` | Field explicitly set to null | **Set to null** - Remove relation/value |
| `value` | Field has a value | **Update** - Set to new value |

## Always Return Updated Entity

After updating, always fetch the entity again to ensure the response contains the most current data:

```typescript
// GET UPDATED ENTITY
const updatedEntityResponse = await this.getEntityUseCase.execute({ id });
const updated = updatedEntityResponse.data;

// RESPONSE
return { data: updated };
```

## DTO Validation

`RepositoryUtils.update()` validates that all fields in the partial entity exist in the database entity. This means:

- **Before**: Fields in DTO that don't exist in the entity were silently ignored
- **After**: Will throw a validation error

If a field exists in the DTO but not in the entity, either:
1. Remove it from the DTO
2. Add it to the entity if it's a valid field

## Pattern Summary

```typescript
async execute(updateDto: UpdateDto): Promise<Response> {
  // 1. Get existing entity
  const existing = await this.getUseCase.execute({ id });

  // 2. Validate relationships if provided
  if (updateDto.relatedId) {
    await this.validateRelatedEntity(updateDto.relatedId);
  }

  // 3. Separate relations from simple fields
  const { id: _, relationId, ...simpleFields } = updateDto;

  // 4. Check if there's anything to update
  if (Object.keys(simpleFields).length === 0 && relationId === undefined) {
    return { data: existing };
  }

  // 5. Get repository
  const repo = await this.repositoryService.getRepository(Entity);

  // 6. Update simple fields
  if (Object.keys(simpleFields).length > 0) {
    await RepositoryUtils.update({
      repository: repo,
      criteria: id,
      partialEntity: simpleFields,
      operation: 'updating',
      logger: this.logger,
    });
  }

  // 7. Update relation if provided
  if (relationId !== undefined) {
    await repo.createQueryBuilder()
      .relation(Entity, 'relation')
      .of(id)
      .set(relationId);
  }

  // 8. Get and return updated entity
  const updated = await this.getUseCase.execute({ id });
  return { data: updated.data };
}
```

## Files Using This Pattern

### Service
- `src/modules/core/buildings/use-cases/update-building/update-building.use-case.ts`
- `src/modules/core/floors/use-cases/update-floor/update-floor.use-case.ts`
- `src/modules/core/spaces/use-cases/update-space/update-space.use-case.ts`
- `src/modules/core/sub-spaces/use-cases/update-sub-space/update-sub-space.use-case.ts`
- `src/modules/core/lock-slots/use-cases/update-lock-slot/update-lock-slot.use-case.ts`
- `src/modules/core/roles/use-cases/update-role/update-role.use-case.ts`
- `src/modules/core/schedulers/use-cases/update-scheduler/update-scheduler.use-case.ts`
- `src/modules/core/methods/use-cases/update-method/update-method.use-case.ts`
- `src/modules/core/locks/use-cases/update-lock/update-lock.use-case.ts`
- `src/modules/core/gateways/use-cases/update-gateway/update-gateway.use-case.ts`
- `src/modules/core/gateway-slots/use-cases/update-gateway-slot/update-gateway-slot.use-case.ts`
- `src/modules/core/email-templates/use-cases/update-email-template/update-email-template.use-case.ts`
- `src/modules/core/extension-settings/use-cases/update-extension-settings/update-extension-settings.use-case.ts`
- `src/modules/core/card-readers/use-cases/update-card-reader/update-card-reader.use-case.ts`
- `src/modules/core/incidence-reports/use-cases/update-incidence-report/update-incidence-report.use-case.ts`
- `src/modules/core/jobs/use-cases/update-job/update-job.use-case.ts`
- `src/modules/core/keys/use-cases/update-key/update-key.use-case.ts`
- `src/modules/core/tenant/use-cases/update-tenant/update-tenant.use-case.ts`
- `src/modules/core/space-tags/use-cases/update-space-tag/update-space-tag.use-case.ts`
- `src/modules/core/permissions/use-cases/update-permission/update-permission.use-case.ts` (hybrid)
- `src/modules/core/profiles/use-cases/update-profile/update-profile.use-case.ts` (hybrid)
- `src/modules/core/users/use-cases/update-user/update-user.use-case.ts` (already correct)

---

**Last Updated**: March 2026
