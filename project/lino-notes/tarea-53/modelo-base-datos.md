# Diseño del Modelo de Base de Datos - Sistema de Roles y Permisos

## 1. Resumen

Este documento define el modelo de base de datos completo para el sistema de roles y permisos de OSAccess. El modelo permite:

- Mantener los roles actuales del enum como roles de sistema
- Crear roles personalizados sin modificar código
- Asignar permisos granulares a cada rol
- **Múltiples roles por usuario** (relación N:M mediante tabla `user_roles`)
- **Scope por tenant**: Los roles se asignan a usuarios en el contexto de un tenant específico
- El rol `ANY` se maneja de forma especial en el código (no se persiste en DB)

---

## 2. Estructura de Tablas

### 2.1. Tabla `users`

**Descripción**: Tabla principal de usuarios. **Se elimina el campo `role` (enum)**. La relación con roles se hace mediante la tabla intermedia `user_roles` (N:M).

**Campos**:

| Campo                   | Tipo           | Restricciones                       | Descripción                                                      |
| ----------------------- | -------------- | ----------------------------------- | ---------------------------------------------------------------- |
| `id`                    | `INTEGER`      | PRIMARY KEY, AUTO_INCREMENT         | Identificador único                                              |
| `email`                 | `VARCHAR(255)` | NULLABLE, UNIQUE                    | Email del usuario                                                |
| `name`                  | `VARCHAR(255)` | NULLABLE                            | Nombre del usuario                                               |
| `password`              | `VARCHAR(255)` | NULLABLE, SELECT: false             | Contraseña hasheada                                              |
| `phoneNumber`           | `VARCHAR(50)`  | NULLABLE                            | Teléfono                                                         |
| `extension`             | `VARCHAR(50)`  | NULLABLE                            | Extensión del usuario (STAFF_MANAGEMENT, HOTEL_MANAGEMENT, etc.) |
| `isActive`              | `BOOLEAN`      | NOT NULL, DEFAULT true              | Usuario activo/inactivo                                          |
| `hasOSAccessAccount`    | `BOOLEAN`      | NOT NULL, DEFAULT false             | Tiene cuenta OSAccess                                            |
| `hasUpkeyAccount`       | `BOOLEAN`      | NOT NULL, DEFAULT false             | Tiene cuenta Upkey                                               |
| `hasRentandpassAccount` | `BOOLEAN`      | NOT NULL, DEFAULT false             | Tiene cuenta Rentandpass                                         |
| `lastActivityAt`        | `TIMESTAMP`    | NULLABLE                            | Última actividad                                                 |
| `createdAt`             | `TIMESTAMP`    | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Fecha de creación                                                |
| `updatedAt`             | `TIMESTAMP`    | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Fecha de actualización                                           |

**Índices**:

- PRIMARY KEY: `id`
- UNIQUE: `email`

**Notas de migración**:

- El campo `role` (enum) se elimina completamente
- Los roles se asignan mediante la tabla `user_roles` (ver sección 2.5)

---

### 2.2. Tabla `roles`

**Descripción**: Almacena los roles del sistema (del enum actual) y roles personalizados creados por los usuarios.

**Campos**:

| Campo          | Tipo           | Restricciones                       | Descripción                                                                             |
| -------------- | -------------- | ----------------------------------- | --------------------------------------------------------------------------------------- |
| `id`           | `INTEGER`      | PRIMARY KEY, AUTO_INCREMENT         | Identificador único                                                                     |
| `name`         | `VARCHAR(100)` | NOT NULL, UNIQUE                    | Nombre técnico del rol (ej: "ROOT", "ADMIN", "CUSTOM_HELPDESK")                         |
| `displayName`  | `VARCHAR(255)` | NULLABLE                            | Nombre legible para mostrar (ej: "Root", "Administrador", "Agente de Soporte")          |
| `description`  | `TEXT`         | NULLABLE                            | Descripción del rol                                                                     |
| `isSystemRole` | `BOOLEAN`      | NOT NULL, DEFAULT false             | **true** = Rol del enum (no se puede eliminar/modificar), **false** = Rol personalizado |
| `createdAt`    | `TIMESTAMP`    | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Fecha de creación                                                                       |
| `updatedAt`    | `TIMESTAMP`    | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Fecha de actualización                                                                  |

**Índices**:

- PRIMARY KEY: `id`
- UNIQUE: `name`
- INDEX: `isSystemRole` (para filtrar roles de sistema)

**Datos iniciales (seed)**:

| id  | name           | displayName       | description                                                  | isSystemRole |
| --- | -------------- | ----------------- | ------------------------------------------------------------ | ------------ |
| 1   | `ROOT`         | "Root"            | "Superusuario del sistema con acceso completo"               | true         |
| 2   | `ADMIN`        | "Administrador"   | "Administrador de organización con control total del tenant" | true         |
| 3   | `DELEGATE`     | "Delegado"        | "Usuario con capacidad de gestionar recursos limitados"      | true         |
| 4   | `AUDITOR`      | "Auditor"         | "Solo lectura de datos y auditoría"                          | true         |
| 5   | `ASSOCIATE`    | "Asociado"        | "Usuario estándar con acceso a sus propios datos"            | true         |
| 6   | `GUEST`        | "Invitado"        | "Usuario temporal con permisos mínimos"                      | true         |
| 7   | `API_KEY_USER` | "Usuario API Key" | "Rol para integraciones y API keys"                          | true         |

**Notas**:

- **El rol `ANY` NO se persiste en la base de datos**. Se maneja de forma especial en el código (guards, decoradores) para permitir acceso sin verificación de permisos. En el futuro se puede eliminar completamente.
- Los roles con `isSystemRole = true` no se pueden eliminar ni renombrar desde la UI
- Los roles personalizados (`isSystemRole = false`) pueden ser creados, editados y eliminados por usuarios con permisos adecuados

---

### 2.3. Tabla `permissions`

**Descripción**: Almacena todos los permisos granulares del sistema. Cada permiso representa una acción específica sobre un módulo.

**Campos**:

| Campo | Tipo | Restricciones | Descripción |
| ----- | ---- | ------------- | ----------- |

| `id` | `INTEGER` | PRIMARY KEY, AUTO_INCREMENT | Identificador único |
| `code` | `VARCHAR(100)` | NOT NULL, UNIQUE | Código único del permiso (ej: "users.list", "sessions.force_terminate") |
| `module` | `VARCHAR(50)` | NOT NULL | Módulo al que pertenece (ej: "USERS", "SESSIONS", "AUDIT") |
| `action` | `VARCHAR(50)` | NOT NULL | Acción específica (ej: "list", "create", "force_terminate") |
| `description` | `TEXT` | NULLABLE | Descripción legible del permiso |
| `isSystemPermission` | `BOOLEAN` | NOT NULL, DEFAULT true | **true** = Permiso del sistema (no se puede eliminar), **false** = Permiso personalizado (futuro) |
| `createdAt` | `TIMESTAMP` | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Fecha de creación |
| `updatedAt` | `TIMESTAMP` | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Fecha de actualización |

**Índices**:

- PRIMARY KEY: `id`
- UNIQUE: `code`
- INDEX: `module` (para filtrar por módulo)
- INDEX: `(module, action)` (composite, para búsquedas rápidas)

**Convención de nombres para `code`**:

- Formato: `<modulo>.<accion>` (ej: `users.list`, `sessions.create`, `audit.export`)
- Módulos en UPPERCASE, acciones en lowercase
- Separador: punto (`.`)

**Ejemplos de permisos iniciales**:

| code                       | module     | action            | description                      |
| -------------------------- | ---------- | ----------------- | -------------------------------- |
| `users.list`               | `USERS`    | `list`            | "Listar usuarios del sistema"    |
| `users.read`               | `USERS`    | `read`            | "Ver detalle de usuario"         |
| `users.create`             | `USERS`    | `create`          | "Crear nuevo usuario"            |
| `users.update`             | `USERS`    | `update`          | "Editar usuario"                 |
| `users.delete`             | `USERS`    | `delete`          | "Eliminar usuario"               |
| `users.block`              | `USERS`    | `block`           | "Bloquear usuario"               |
| `users.impersonate`        | `USERS`    | `impersonate`     | "Suplantar identidad de usuario" |
| `sessions.list`            | `SESSIONS` | `list`            | "Listar sesiones"                |
| `sessions.create`          | `SESSIONS` | `create`          | "Crear sesión"                   |
| `sessions.force_terminate` | `SESSIONS` | `force_terminate` | "Forzar terminación de sesión"   |
| `audit.export`             | `AUDIT`    | `export`          | "Exportar auditoría"             |
| ...                        | ...        | ...               | ...                              |

**Notas**:

- La lista completa de permisos se genera a partir de los módulos y acciones definidos en `sistema.md`
- Los permisos se crean mediante un seed/migración inicial
- Los permisos con `isSystemPermission = true` no se pueden eliminar

---

### 2.4. Tabla `user_roles`

**Descripción**: Tabla intermedia que relaciona usuarios con roles (relación N:M). **Un usuario puede tener múltiples roles**, y cada asignación es específica de un tenant. Esto permite que un usuario tenga diferentes roles en diferentes tenants.

**Campos**:

| Campo       | Tipo        | Restricciones                                  | Descripción                                                          |
| ----------- | ----------- | ---------------------------------------------- | -------------------------------------------------------------------- |
| `id`        | `INTEGER`   | PRIMARY KEY, AUTO_INCREMENT                    | Identificador único                                                  |
| `userId`    | `INTEGER`   | NOT NULL, FK → `users.id`, ON DELETE CASCADE   | Referencia al usuario                                                |
| `roleId`    | `INTEGER`   | NOT NULL, FK → `roles.id`, ON DELETE CASCADE   | Referencia al rol                                                    |
| `tenantId`  | `INTEGER`   | NOT NULL, FK → `tenants.id`, ON DELETE CASCADE | **Scope por tenant**: El rol se aplica en el contexto de este tenant |
| `expiresAt` | `TIMESTAMP` | NULLABLE                                       | Fecha de expiración del rol (opcional, para roles temporales)        |
| `createdAt` | `TIMESTAMP` | NOT NULL, DEFAULT CURRENT_TIMESTAMP            | Fecha de asignación                                                  |
| `updatedAt` | `TIMESTAMP` | NOT NULL, DEFAULT CURRENT_TIMESTAMP            | Fecha de actualización                                               |

**Índices**:

- PRIMARY KEY: `id`
- UNIQUE: `(userId, roleId, tenantId)` (un usuario no puede tener el mismo rol dos veces en el mismo tenant)
- INDEX: `userId` (para buscar roles de un usuario)
- INDEX: `roleId` (para buscar usuarios con un rol)
- INDEX: `tenantId` (para buscar roles por tenant)
- INDEX: `(userId, tenantId)` (composite, para obtener todos los roles de un usuario en un tenant)

**Restricciones**:

- No se permiten duplicados: la combinación `(userId, roleId, tenantId)` es única
- ON DELETE CASCADE: si se elimina un usuario, rol o tenant, se eliminan automáticamente las relaciones
- Un usuario puede tener múltiples roles en el mismo tenant (ej: ADMIN + DELEGATE)
- Un usuario puede tener el mismo rol en diferentes tenants con diferentes permisos efectivos

**Ejemplo de datos**:

| userId | roleId | tenantId | Descripción                               |
| ------ | ------ | -------- | ----------------------------------------- |
| 1      | 2      | 10       | Usuario 1 tiene rol ADMIN en tenant 10    |
| 1      | 3      | 10       | Usuario 1 tiene rol DELEGATE en tenant 10 |
| 1      | 2      | 20       | Usuario 1 tiene rol ADMIN en tenant 20    |
| 2      | 4      | 10       | Usuario 2 tiene rol AUDITOR en tenant 10  |

**Notas**:

- Los permisos efectivos de un usuario se calculan como la unión de todos los permisos de sus roles en el tenant actual
- Si un usuario tiene múltiples roles, tiene todos los permisos de todos esos roles combinados
- El campo `expiresAt` permite crear roles temporales (ej: para invitados con acceso limitado en el tiempo)

---

### 2.5. Tabla `role_permissions`

**Descripción**: Tabla intermedia que relaciona roles con permisos (relación N:M). Un rol puede tener muchos permisos, y un permiso puede estar en muchos roles.

**Campos**:

| Campo          | Tipo        | Restricciones                                      | Descripción           |
| -------------- | ----------- | -------------------------------------------------- | --------------------- |
| `roleId`       | `INTEGER`   | NOT NULL, FK → `roles.id`, ON DELETE CASCADE       | Referencia al rol     |
| `permissionId` | `INTEGER`   | NOT NULL, FK → `permissions.id`, ON DELETE CASCADE | Referencia al permiso |
| `createdAt`    | `TIMESTAMP` | NOT NULL, DEFAULT CURRENT_TIMESTAMP                | Fecha de asignación   |

**Índices**:

- PRIMARY KEY: `(roleId, permissionId)` (clave compuesta)
- INDEX: `roleId` (para buscar permisos de un rol)
- INDEX: `permissionId` (para buscar roles que tienen un permiso)

**Restricciones**:

- No se permiten duplicados: la combinación `(roleId, permissionId)` es única
- ON DELETE CASCADE: si se elimina un rol o permiso, se eliminan automáticamente las relaciones

**Ejemplo de datos**:

| roleId    | permissionId     | Descripción                      |
| --------- | ---------------- | -------------------------------- |
| 1 (ROOT)  | 1 (users.list)   | ROOT tiene permiso users.list    |
| 1 (ROOT)  | 2 (users.read)   | ROOT tiene permiso users.read    |
| 1 (ROOT)  | ...              | ROOT tiene todos los permisos    |
| 2 (ADMIN) | 1 (users.list)   | ADMIN tiene permiso users.list   |
| 2 (ADMIN) | 2 (users.read)   | ADMIN tiene permiso users.read   |
| 2 (ADMIN) | 3 (users.create) | ADMIN tiene permiso users.create |
| ...       | ...              | ...                              |

**Notas**:

- El rol `ROOT` tendrá todos los permisos asignados (o se manejará de forma especial en el código)
- Los demás roles tendrán un subconjunto de permisos según su función
- La asignación inicial se hace mediante un seed/migración

---

## 3. Diagrama de Relaciones

```text
┌─────────────┐
│   users     │
├─────────────┤
│ id (PK)     │
│ email       │
│ name        │
│ ...         │
└─────────────┘
      │
      │
      │ N
┌─────────────┐      M      ┌─────────────┐
│ user_roles  │◄───────────┤   roles     │
├─────────────┤            ├─────────────┤
│ id (PK)     │            │ id (PK)     │
│ userId (FK) │            │ name        │
│ roleId (FK) │            │ displayName │
│ tenantId(FK)│──┐        │ description │
│ expiresAt   │  │        │ isSystemRole│
└─────────────┘  │        └─────────────┘
                 │                │
                 │                │ M
                 │        ┌──────────────────┐
                 │        │ role_permissions │
                 │        ├──────────────────┤
                 │        │ roleId (FK)      │
                 │        │ permissionId (FK)│
                 │        └──────────────────┘
                 │                │
                 │                │ M
                 │        ┌─────────────────┐
                 │        │  permissions    │
                 │        ├─────────────────┤
                 │        │ id (PK)         │
                 │        │ code (UNIQUE)   │
                 │        │ module          │
                 │        │ action          │
                 │        │ description     │
                 │        └─────────────────┘
                 │
┌─────────────┐  │
│  tenants   │◄─┘
├─────────────┤
│ id (PK)    │
│ name       │
│ ...        │
└─────────────┘
```

**Notas del diagrama**:

- Un usuario puede tener múltiples roles (N:M mediante `user_roles`)
- Cada asignación de rol es específica de un tenant (scope por tenant)
- Los permisos son globales, pero se aplican en el contexto del tenant donde el usuario tiene el rol
- El rol `ANY` no aparece en el diagrama porque no se persiste en la base de datos

---

## 4. Entidades TypeORM

### 4.1. Entidad `Role`

```typescript
// src/modules/core/roles/entities/role.entity.ts

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { RolePermission } from '../../role-permissions/entities/role-permission.entity';

@Entity({ name: 'roles' })
export class Role {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'name', unique: true, nullable: false })
  name: string;

  @Column({ name: 'displayName', nullable: true })
  displayName: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;

  @Column({ name: 'isSystemRole', nullable: false, default: false })
  isSystemRole: boolean;

  @CreateDateColumn({ name: 'createdAt', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updatedAt', type: 'timestamp' })
  updatedAt: Date;

  // Relaciones
  @OneToMany(() => User, user => user.role)
  users: User[];

  @OneToMany(() => RolePermission, rolePermission => rolePermission.role)
  rolePermissions: RolePermission[];
}
```

### 4.2. Entidad `Permission`

```typescript
// src/modules/core/permissions/entities/permission.entity.ts

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { RolePermission } from '../../role-permissions/entities/role-permission.entity';

@Entity({ name: 'permissions' })
export class Permission {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'code', unique: true, nullable: false, length: 100 })
  code: string;

  @Column({ name: 'module', nullable: false, length: 50 })
  module: string;

  @Column({ name: 'action', nullable: false, length: 50 })
  action: string;

  @Column({ name: 'description', type: 'text', nullable: true })
  description: string;

  @Column({ name: 'isSystemPermission', nullable: false, default: true })
  isSystemPermission: boolean;

  @CreateDateColumn({ name: 'createdAt', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updatedAt', type: 'timestamp' })
  updatedAt: Date;

  // Relaciones
  @OneToMany(() => RolePermission, rolePermission => rolePermission.permission)
  rolePermissions: RolePermission[];
}
```

### 4.3. Entidad `RolePermission`

```typescript
// src/modules/core/role-permissions/entities/role-permission.entity.ts

import {
  Entity,
  PrimaryColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { Role } from '../../roles/entities/role.entity';
import { Permission } from '../../permissions/entities/permission.entity';

@Entity({ name: 'role_permissions' })
export class RolePermission {
  @PrimaryColumn({ name: 'roleId' })
  roleId: number;

  @PrimaryColumn({ name: 'permissionId' })
  permissionId: number;

  @CreateDateColumn({ name: 'createdAt', type: 'timestamp' })
  createdAt: Date;

  // Relaciones
  @ManyToOne(() => Role, role => role.rolePermissions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'roleId' })
  role: Role;

  @ManyToOne(() => Permission, permission => permission.rolePermissions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'permissionId' })
  permission: Permission;
}
```

### 4.4. Entidad `UserRole`

```typescript
// src/modules/core/user-roles/entities/user-role.entity.ts

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Role } from '../../roles/entities/role.entity';
import { Tenant } from '../../tenant/entities/tenant.entity';

@Entity({ name: 'user_roles' })
export class UserRole {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'userId', nullable: false })
  userId: number;

  @Column({ name: 'roleId', nullable: false })
  roleId: number;

  @Column({ name: 'tenantId', nullable: false })
  tenantId: number;

  @Column({ name: 'expiresAt', type: 'timestamp', nullable: true })
  expiresAt: Date;

  @CreateDateColumn({ name: 'createdAt', type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updatedAt', type: 'timestamp' })
  updatedAt: Date;

  // Relaciones
  @ManyToOne(() => User, user => user.userRoles, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: User;

  @ManyToOne(() => Role, role => role.userRoles, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'roleId' })
  role: Role;

  @ManyToOne(() => Tenant, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'tenantId' })
  tenant: Tenant;
}
```

### 4.5. Modificación de la entidad `User`

```typescript
// src/modules/core/users/entities/user.entity.ts
// ... código existente ...

import { UserRole } from '../../user-roles/entities/user-role.entity';

@Entity({ name: 'users' })
export class User {
  // ... campos existentes ...

  // CAMBIO: Eliminar el campo role (enum)
  // @Column({ nullable: true })
  // role: USER_ENTITY_ROLE_ENUM; // ❌ ELIMINAR

  // Relación con UserRole (N:M)
  @OneToMany(() => UserRole, userRole => userRole.user)
  userRoles: UserRole[];

  // ... resto de campos ...
}
```

### 4.6. Modificación de la entidad `Role`

```typescript
// src/modules/core/roles/entities/role.entity.ts
// ... código existente ...

import { UserRole } from '../../user-roles/entities/user-role.entity';

@Entity({ name: 'roles' })
export class Role {
  // ... campos existentes ...

  // Relación con UserRole (N:M)
  @OneToMany(() => UserRole, userRole => userRole.role)
  userRoles: UserRole[];

  // ... resto de relaciones ...
}
```

---

## 5. Migración de Datos

### 5.1. Pasos de Migración

1. **Crear las nuevas tablas** (`roles`, `permissions`, `role_permissions`, `user_roles`)
2. **Poblar la tabla `roles`** con los valores del enum actual (excepto `ANY`, que no se persiste)
3. **Poblar la tabla `permissions`** con todos los permisos del sistema
4. **Poblar la tabla `role_permissions`** con las asignaciones iniciales
5. **Migrar datos de `users.role` a `user_roles`**:
   - ```sql
     -- Para cada usuario, crear un registro en user_roles
     -- Asumiendo que cada usuario tiene un tenantId (ajustar según tu modelo)
     INSERT INTO user_roles ("userId", "roleId", "tenantId", "createdAt", "updatedAt")
     SELECT
       u.id AS "userId",
       r.id AS "roleId",
       COALESCE(u."tenantId", 1) AS "tenantId", -- Ajustar según tu modelo de tenant
       CURRENT_TIMESTAMP AS "createdAt",
       CURRENT_TIMESTAMP AS "updatedAt"
     FROM users u
     INNER JOIN roles r ON r.name = u.role
     WHERE u.role IS NOT NULL
       AND u.role != 'ANY'; -- Excluir el rol ANY
     ```

   ```

   ```

6. **Validar la migración**: Verificar que todos los usuarios tienen al menos un rol asignado
7. **Eliminar la columna `role` de `users`** (después de validar que la migración fue exitosa)

### 5.2. Script de Migración SQL (ejemplo)

```sql
-- 1. Crear tabla roles
CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  "displayName" VARCHAR(255),
  description TEXT,
  "isSystemRole" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Crear tabla permissions
CREATE TABLE permissions (
  id SERIAL PRIMARY KEY,
  code VARCHAR(100) NOT NULL UNIQUE,
  module VARCHAR(50) NOT NULL,
  action VARCHAR(50) NOT NULL,
  description TEXT,
  "isSystemPermission" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Crear tabla user_roles
CREATE TABLE user_roles (
  id SERIAL PRIMARY KEY,
  "userId" INTEGER NOT NULL,
  "roleId" INTEGER NOT NULL,
  "tenantId" INTEGER NOT NULL,
  "expiresAt" TIMESTAMP,
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("userId") REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY ("roleId") REFERENCES roles(id) ON DELETE CASCADE,
  FOREIGN KEY ("tenantId") REFERENCES tenants(id) ON DELETE CASCADE,
  UNIQUE ("userId", "roleId", "tenantId")
);

-- 4. Crear tabla role_permissions
CREATE TABLE role_permissions (
  "roleId" INTEGER NOT NULL,
  "permissionId" INTEGER NOT NULL,
  "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("roleId", "permissionId"),
  FOREIGN KEY ("roleId") REFERENCES roles(id) ON DELETE CASCADE,
  FOREIGN KEY ("permissionId") REFERENCES permissions(id) ON DELETE CASCADE
);

-- 5. Crear índices
CREATE INDEX idx_roles_is_system_role ON roles("isSystemRole");
CREATE INDEX idx_permissions_module ON permissions(module);
CREATE INDEX idx_permissions_module_action ON permissions(module, action);
CREATE INDEX idx_role_permissions_role_id ON role_permissions("roleId");
CREATE INDEX idx_role_permissions_permission_id ON role_permissions("permissionId");
CREATE INDEX idx_user_roles_user_id ON user_roles("userId");
CREATE INDEX idx_user_roles_role_id ON user_roles("roleId");
CREATE INDEX idx_user_roles_tenant_id ON user_roles("tenantId");
CREATE INDEX idx_user_roles_user_tenant ON user_roles("userId", "tenantId");

-- 6. Migrar datos de users.role a user_roles
-- (Ver sección 5.1 para el script completo de migración)

-- 7. Eliminar columna role después de validar
-- ALTER TABLE users DROP COLUMN role;
```

---

## 6. Consideraciones de Implementación

### 6.1. Compatibilidad hacia atrás

- Durante la migración, mantener el campo `role` temporalmente hasta validar la migración
- Validar que todos los usuarios tienen al menos un registro en `user_roles` antes de eliminar `role`
- Crear un script de validación que verifique la integridad de los datos
- El rol `ANY` se maneja en el código (guards) sin persistencia en DB

### 6.2. Performance

- Los índices en `userId`, `roleId`, `tenantId` y `(userId, tenantId)` son críticos para consultas eficientes
- Considerar cachear los permisos del usuario por tenant en memoria (Redis) si el volumen es alto
- Usar JOINs optimizados al cargar usuarios con sus roles y permisos
- Al verificar permisos, filtrar primero por `tenantId` para reducir el conjunto de datos

### 6.3. Validaciones

- No permitir eliminar roles con `isSystemRole = true`
- No permitir eliminar permisos con `isSystemPermission = true`
- Validar que un usuario tenga al menos un rol asignado en cada tenant donde está activo
- Validar que el código de permiso sigue el formato `<modulo>.<accion>`
- Validar que no se creen duplicados en `user_roles` (mismo usuario, mismo rol, mismo tenant)
- Validar que `tenantId` existe antes de asignar un rol a un usuario

### 6.4. Rollback

- Mantener un backup de la tabla `users` antes de eliminar la columna `role`
- Documentar el proceso de rollback en caso de problemas

---

## 7. Próximos Pasos

1. **Aprobar este diseño** con el equipo
2. **Generar la lista completa de permisos** basada en `sistema.md`
3. **Crear el seed inicial** con roles y permisos
4. **Implementar las entidades TypeORM**
5. **Crear la migración de base de datos**
6. **Implementar los guards y decoradores** para usar permisos en lugar de roles
7. **Actualizar todos los endpoints** para usar el nuevo sistema

---

## 8. Decisiones Aprobadas

✅ **Múltiples roles por usuario**: Un usuario puede tener múltiples roles, cada uno asignado en el contexto de un tenant específico mediante la tabla `user_roles`.

✅ **Scope por tenant**: Los permisos son globales, pero se aplican en el contexto del tenant donde el usuario tiene el rol asignado. Un usuario puede tener diferentes roles (y por tanto diferentes permisos) en diferentes tenants.

✅ **Sin permisos directos**: No se necesita la tabla `user_permissions`. Todos los permisos se asignan a través de roles.

✅ **Rol `ANY` especial**: El rol `ANY` no se persiste en la base de datos. Se maneja de forma especial en el código (guards, decoradores) para permitir acceso sin verificación de permisos. En el futuro se puede eliminar completamente.

---

## 9. Cálculo de Permisos Efectivos

Para determinar los permisos efectivos de un usuario en un tenant específico:

1. Obtener todos los roles del usuario en ese tenant: `SELECT roleId FROM user_roles WHERE userId = ? AND tenantId = ?`
2. Obtener todos los permisos de esos roles: `SELECT permissionId FROM role_permissions WHERE roleId IN (...)`
3. La unión de todos esos permisos es el conjunto de permisos efectivos del usuario en ese tenant

**Ejemplo en código**:

```typescript
// Pseudocódigo
async function getUserPermissions(
  userId: number,
  tenantId: number,
): Promise<string[]> {
  const userRoles = await userRolesRepository.find({
    where: { userId, tenantId },
    relations: [
      'role',
      'role.rolePermissions',
      'role.rolePermissions.permission',
    ],
  });

  const permissions = new Set<string>();

  for (const userRole of userRoles) {
    for (const rolePermission of userRole.role.rolePermissions) {
      permissions.add(rolePermission.permission.code);
    }
  }

  return Array.from(permissions);
}
```
