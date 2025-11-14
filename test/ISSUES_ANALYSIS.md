# Análisis de Problemas en Tests de Infraestructura

## Resumen de Problemas Encontrados

### 1. Update floor - Expected 200, received 409
**Problema**: El test 14 actualiza el nombre a "Updated Floor Name". Si otro floor tiene ese nombre, el test 64 puede fallar por validación de nombre.

**Causa**: El `UpdateFloorUseCase` valida conflictos de nombre (líneas 59-66). Si el floor ya tiene un nombre y se intenta actualizar con un nombre que ya existe en otro floor, retorna 409.

**Solución**: 
- En el test 64, usar un nombre único o no enviar el nombre al actualizar solo el zoneId.
- O cambiar el test 14 para usar un nombre más único.

### 2. List floors by zone - Expected 200, received 400
**Problema**: El DTO `ListFloorsDto` NO tiene `zoneIds` como parámetro. El test está usando `zoneIds` que no existe.

**Causa**: El `ListFloorsDto` solo tiene `ids`, `name`, `includeDeleted`, `fields`, `includeRelations`. No tiene `zoneIds`.

**Solución**: 
- Cambiar el test para usar `ids` en lugar de `zoneIds`.
- O agregar soporte para `zoneIds` en el backend (DTO y use case).

### 3. Update sub-space space - Expected 200, received 400
**Problema**: El `UpdateSubSpaceDto` NO tiene `spaceId` como campo. Solo tiene `id`, `type`, `name`, `description`.

**Causa**: El DTO no permite actualizar el `spaceId` de un sub-space.

**Solución**: 
- Agregar `spaceId` al `UpdateSubSpaceDto`.
- Agregar validación en `UpdateSubSpaceUseCase` para verificar que el space existe.

### 4. Update space with invalid floorId - Expected 400/404/422, received 200
**Problema**: El `UpdateSpaceUseCase` NO valida que el `floorId` exista. Solo valida que el space exista.

**Causa**: El use case no tiene validación de la relación `floorId` similar a la que tiene `UpdateFloorUseCase` para `zoneId`.

**Solución**: 
- Agregar validación en `UpdateSpaceUseCase` para verificar que el `floorId` existe usando `GetFloorUseCase`.

### 5. Update lock-slot with invalid subSpaceId - Expected 400/404/422, received 200
**Problema**: El `UpdateLockSlotUseCase` NO valida que el `subSpaceId` exista. Solo valida conflictos de nombre.

**Causa**: El use case no tiene validación de la relación `subSpaceId`.

**Solución**: 
- Agregar validación en `UpdateLockSlotUseCase` para verificar que el `subSpaceId` existe usando `GetSubSpaceUseCase`.

### 6. Create duplicate DEFAULT sub-space - Expected 409, received 201
**Problema**: El test 75 intenta crear un segundo DEFAULT en el mismo space, pero puede estar usando un space diferente o el primero ya fue eliminado/movido.

**Causa**: El `CreateSubSpaceUseCase` valida que solo un DEFAULT existe por space (líneas 73-82), pero el test puede estar usando un space diferente.

**Solución**: 
- Asegurar que el test 75 use el mismo space que ya tiene un DEFAULT (el primer space creado).
- Verificar que el primer DEFAULT no haya sido eliminado antes del test 75.

## Correcciones Aplicadas

1. ✅ Agregar validación de `floorId` en `UpdateSpaceUseCase`
2. ✅ Agregar validación de `subSpaceId` en `UpdateLockSlotUseCase`
3. ✅ Agregar `spaceId` al `UpdateSubSpaceDto` y validación en `UpdateSubSpaceUseCase`
4. ✅ Corregir test 48 para usar `ids` en lugar de `zoneIds`
5. ✅ Corregir test 64 para no causar conflicto de nombre
6. ✅ Corregir test 75 para usar el mismo space que tiene el DEFAULT

