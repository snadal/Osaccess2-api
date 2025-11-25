# System Permissions Module

Módulo de permisos del sistema basado en matriz de roles y permisos.

## Estructura

El módulo implementa un sistema de permisos donde cada rol tiene una fila en la tabla `system_permissions` con columnas booleanas para cada permiso disponible.

### Tabla de Base de Datos

La tabla `system_permissions` tiene la siguiente estructura:

| id | role | users.list | users.create | floor.list | floor.create | ... |
|----|------|------------|--------------|------------|--------------|-----|
| 1  | ROOT | true       | true         | true       | true         | ... |
| 2  | ADMIN| true       | false        | true       | false        | ... |

## Uso

### 1. Usar el decorador @Right en un controlador

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { Right } from 'src/modules/core/system-permissions';
import { RightGuard } from 'src/modules/core/system-permissions';

@UseGuards(RightGuard)
@Controller('users')
export class UsersController {
  // Permiso único
  @Right('users.list')
  @Get()
  findAll() {
    return [];
  }

  // Múltiples permisos (todos requeridos)
  @Right(['users.list', 'users.create'])
  @Get('admin-view')
  adminView() {
    return [];
  }
}
```

### 2. Agregar nuevos permisos

1. **Actualizar el tipo `PermissionCode`** en `permission.types.ts`:

```typescript
export type PermissionCode =
  | 'users.list'
  | 'users.create'
  | 'floor.list'
  | 'floor.create'
  | 'new-resource.action'; // Agregar aquí
```

**Agregar columna en la entidad** `system-permission.entity.ts`:

```typescript
@Column({ name: 'new-resource.action', type: 'boolean', default: false })
newResourceAction: boolean;
```

**Actualizar el mapeo en el servicio** `system-permissions.service.ts`:

```typescript
const permissionMap: Record<PermissionCode, boolean> = {
  // ... permisos existentes
  'new-resource.action': row.newResourceAction,
};
```

- **Crear migración de base de datos** para agregar la nueva columna.

### 3. Crear permisos para un rol

```typescript
// POST /system-permissions
{
  "role": "ADMIN",
  "usersList": true,
  "usersCreate": false,
  "floorList": true,
  "floorCreate": false
}
```

## Componentes

- **SystemPermission Entity**: Entidad que representa la matriz de permisos
- **SystemPermissionsService**: Servicio para verificar permisos
- **RightGuard**: Guard que verifica permisos en endpoints
- **@Right Decorator**: Decorador para especificar permisos requeridos
- **PermissionCode Type**: Tipo TypeScript para códigos de permisos

## Flujo de Verificación

1. El usuario hace una petición a un endpoint protegido
2. `RightGuard` se ejecuta y obtiene los permisos requeridos del decorador `@Right()`
3. Obtiene el rol del usuario desde `request.user.role`
4. Consulta la tabla `system_permissions` para el rol
5. Verifica que todos los permisos requeridos estén en `true`
6. Si todos los permisos están presentes, permite el acceso; de lo contrario, lanza `UnauthorizedException`
