# Diseño inicial de roles y permisos para OSAccess

Voy a plantear un diseño completo pero pragmático, pensado para NestJS y fácil de implementar en `DOSAccessService` y otros servicios.

---

## 1. Módulos del sistema y sus acciones

Propongo una estructura modular con nombres estables (en inglés para claves técnicas, descripciones en español). Cada módulo tendrá acciones estándar (`list/read/create/update/delete`) y acciones específicas.

### 1.1. Módulos principales

- **`AUTHZ` (Autorización / Gestión de roles y permisos)**
  - Acciones: `list`, `read`, `create`, `update`, `delete`, `assign_role`, `revoke_role`, `assign_permission`, `revoke_permission`.

- **`USERS` (Usuarios de OSAccess)**
  - Acciones: `list`, `read`, `create`, `update`, `delete`, `block`, `unblock`, `impersonate`, `reset_password`.

- **`ORGANIZATIONS` (Organizaciones / Clientes / Tenants)**
  - Acciones: `list`, `read`, `create`, `update`, `delete`, `activate`, `deactivate`, `manage_quotas`.

- **`PROJECTS` (Proyectos / Espacios lógicos de trabajo)**
  - Acciones: `list`, `read`, `create`, `update`, `delete`, `assign_user`, `remove_user`.

- **`ACCESS_PROFILES` (Perfiles de acceso a sistemas / OS / recursos)**
  - Acciones: `list`, `read`, `create`, `update`, `delete`, `assign_to_user`, `remove_from_user`.

- **`SESSIONS` (Sesiones de acceso remoto / DOS / OS)**
  - Acciones: `list`, `read`, `create`, `terminate`, `force_terminate`, `approve`, `reject`, `view_live`.

- **`DEVICES` (Máquinas / Hosts / Endpoints gestionados)**
  - Acciones: `list`, `read`, `create`, `update`, `delete`, `register`, `decommission`.

- **`AUDIT` (Auditoría / Logs / Registros de actividad)**
  - Acciones: `list`, `read`, `export`, `download_session_recording`.

- **`API_KEYS` (Llaves de API / Integraciones)**
  - Acciones: `list`, `read`, `create`, `update`, `delete`, `revoke`, `rotate`.

- **`BILLING` (Facturación / Planes / Uso)**
  - Acciones: `read`, `update_payment_method`, `view_invoices`, `manage_plan`.

- **`SETTINGS` (Configuración general del sistema / tenant)**
  - Acciones: `read`, `update`, `manage_security_policies`, `manage_notifications`.

- **`REPORTS` (Reportes / Informes)**
  - Acciones: `list`, `generate`, `download`, `schedule`.

- **`SUPPORT` (Soporte / Tickets internos)**
  - Acciones: `list`, `read`, `create`, `update`, `close`.

- **`SYSTEM` (Configuración global del sistema, solo ROOT)**
  - Acciones: `read`, `update`, `manage_services`, `manage_migrations`, `manage_feature_flags`.

---

## 2. Lista de permisos: nombres y agrupación

### 2.1. Convención de nombres

- Clave de permiso: `"<modulo>.<accion>"` en `snake_case` o `dot_case`.
- Ejemplos:
  - `users.list`
  - `users.read`
  - `sessions.force_terminate`
  - `audit.export`
  - `system.manage_feature_flags`

### 2.2. Permisos por módulo (v1 propuesto)

#### **AUTHZ**

- **Gestión de roles**:
  - `authz.roles.list`
  - `authz.roles.read`
  - `authz.roles.create`
  - `authz.roles.update`
  - `authz.roles.delete`
- **Asignación de roles**:
  - `authz.roles.assign_to_user`
  - `authz.roles.revoke_from_user`
- **Gestión de permisos directos (si se permite)**:
  - `authz.permissions.assign_to_user`
  - `authz.permissions.revoke_from_user`

#### **USERS**

- **Administración básica**:
  - `users.list`
  - `users.read`
  - `users.create`
  - `users.update`
  - `users.delete`
- **Acciones sensibles**:
  - `users.block`
  - `users.unblock`
  - `users.reset_password`
  - `users.impersonate`

#### **ORGANIZATIONS**

- `organizations.list`
- `organizations.read`
- `organizations.create`
- `organizations.update`
- `organizations.delete`
- `organizations.activate`
- `organizations.deactivate`
- `organizations.manage_quotas`

#### **PROJECTS**

- `projects.list`
- `projects.read`
- `projects.create`
- `projects.update`
- `projects.delete`
- `projects.assign_user`
- `projects.remove_user`

#### **ACCESS_PROFILES**

- `access_profiles.list`
- `access_profiles.read`
- `access_profiles.create`
- `access_profiles.update`
- `access_profiles.delete`
- `access_profiles.assign_to_user`
- `access_profiles.remove_from_user`

#### **SESSIONS**

- `sessions.list`
- `sessions.read`
- `sessions.create`
- `sessions.terminate`
- `sessions.force_terminate`
- `sessions.approve`
- `sessions.reject`
- `sessions.view_live`

#### **DEVICES**

- `devices.list`
- `devices.read`
- `devices.create`
- `devices.update`
- `devices.delete`
- `devices.register`
- `devices.decommission`

#### **AUDIT**

- `audit.list`
- `audit.read`
- `audit.export`
- `audit.download_session_recording`

#### **API_KEYS**

- `api_keys.list`
- `api_keys.read`
- `api_keys.create`
- `api_keys.update`
- `api_keys.delete`
- `api_keys.revoke`
- `api_keys.rotate`

#### **BILLING**

- `billing.read`
- `billing.view_invoices`
- `billing.manage_plan`
- `billing.update_payment_method`

#### **SETTINGS**

- `settings.read`
- `settings.update`
- `settings.manage_security_policies`
- `settings.manage_notifications`

#### **REPORTS**

- `reports.list`
- `reports.generate`
- `reports.download`
- `reports.schedule`

#### **SUPPORT**

- `support.list`
- `support.read`
- `support.create`
- `support.update`
- `support.close`

#### **SYSTEM** (solo nivel ROOT / sistema)

- `system.read`
- `system.update`
- `system.manage_services`
- `system.manage_migrations`
- `system.manage_feature_flags`

---

## 3. Modelo de datos completo

### 3.1. Entidad `permissions`

Representa cada permiso granular.

- **Campos**:
  - `id`: UUID
  - `key`: string único (ej: `"users.list"`)
  - `module`: string (ej: `"USERS"`)
  - `action`: string (ej: `"list"`)
  - `description`: string (ej: `"Listar usuarios del sistema"`)
  - `is_system`: boolean (true si es permiso semilla del sistema, no editable)
  - `metadata`: JSON (opcional, para scopes, etiquetas, etc.)
  - `created_at`, `updated_at`

### 3.2. Entidad `roles`

Representa tanto roles de sistema (enum actual) como roles personalizados.

- **Campos**:
  - `id`: UUID
  - `key`: string único técnico (ej: `"ROOT"`, `"ADMIN"`, `"CUSTOM_HELPDESK_AGENT"`)
  - `name`: string legible (ej: `"Root"`, `"Administrador"`, `"Agente de Soporte"`)
  - `description`: string
  - `scope`: enum `['SYSTEM', 'TENANT']`
  - `is_system`: boolean (true para roles de enum, no modificables por usuarios)
  - `is_default`: boolean (si se asigna por defecto a nuevos usuarios en tenant, ej: `ASSOCIATE`)
  - `priority`: number (resolución de conflictos, opcional)
  - `created_at`, `updated_at`

### 3.3. Tabla intermedia `role_permissions`

Relación N:M entre `roles` y `permissions`.

- **Campos**:
  - `role_id` (FK `roles.id`)
  - `permission_id` (FK `permissions.id`)
- **Claves**:
  - PK compuesta (`role_id`, `permission_id`)

### 3.4. Entidad `user_roles`

Asigna roles a usuarios, con posible contexto (tenant / organización / proyecto).

- **Campos**:
  - `id`: UUID
  - `user_id`: referencia al usuario (puede ser global o de otro servicio)
  - `role_id`: FK `roles.id`
  - `organization_id`: opcional, si el rol es específico de organización
  - `project_id`: opcional, si es específico de proyecto
  - `expires_at`: opcional, rol temporal
  - `created_at`, `updated_at`

### 3.5. (Opcional) Entidad `api_key_roles`

Si se quiere distinguir usuarios humanos de API keys:

- **Campos**:
  - `api_key_id`
  - `role_id`
  - Mismo patrón que `user_roles`

> Nota: a nivel de dominio, es suficiente con que API keys tengan un “principal” similar a usuario y usen `user_roles`, pero conviene separarlo si la arquitectura lo requiere.

---

## 4. Mapeo del enum actual a permisos

Enum actual:  
`API_KEY_USER, ROOT, ADMIN, DELEGATE, AUDITOR, ASSOCIATE, GUEST, ANY`.

### 4.1. Semántica propuesta de cada rol

- **ROOT**: superusuario del sistema completo (multi-tenant, configuración global).
- **ADMIN**: administrador de organización/tenant, con control casi completo de su tenant.
- **DELEGATE**: usuario con capacidad de gestionar parte de los recursos (ej. equipos, proyectos, accesos) para un ámbito limitado (equipo, proyecto).
- **AUDITOR**: solo lectura de casi todo, fuerte foco en auditoría y reporting.
- **ASSOCIATE**: usuario “normal” de negocio, que consume accesos y sesiones.
- **GUEST**: acceso temporal/muy limitado, quizá solo a recursos concretos o vistas restringidas.
- **API_KEY_USER**: rol de máquina / integración con permisos específicos de API.
- **ANY**: pseudo-rol lógico que representa “cualquiera” para ciertas operaciones (no se persiste en DB).

### 4.2. Mapeo de permisos por rol (v1)

En lugar de listar cientos de permisos, uso patrones y grupos. En implementación se materializa como filas en `role_permissions`.

- **ROOT**
  - **Permisos**:
    - Todos los permisos: `*` (a nivel de implementación, no se necesitan filas en `role_permissions`, se resuelve por rol).
    - Puede incluir permisos de `SYSTEM.*` y todo lo demás.

- **ADMIN** (administrador de organización)
  - **Incluye**:
    - Todo `USERS` dentro de su organización:
      - `users.*` (excepto `users.impersonate` si queremos restringir).
    - Todo `AUTHZ` a nivel tenant (salvo roles de sistema):
      - `authz.roles.*` (crear roles personalizados, asignar roles dentro del tenant).
    - Gestión de organización:
      - `organizations.read`, `organizations.update`, `organizations.manage_quotas`
    - Gestión de proyectos:
      - `projects.*`
    - Gestión de perfiles de acceso:
      - `access_profiles.*`
    - Gestión de sesiones en su tenant:
      - `sessions.list`, `sessions.read`, `sessions.create`, `sessions.terminate`, `sessions.force_terminate`, `sessions.approve`, `sessions.reject`, `sessions.view_live`
    - Gestión de dispositivos:
      - `devices.*`
    - Auditoría a nivel tenant:
      - `audit.list`, `audit.read`, `audit.export`, `audit.download_session_recording`
    - API keys del tenant:
      - `api_keys.*`
    - Configuración del tenant:
      - `settings.*`
    - Billing del tenant:
      - `billing.read`, `billing.view_invoices`, `billing.manage_plan`, `billing.update_payment_method`
    - Reportes:
      - `reports.*`
    - Soporte:
      - `support.*`
  - **Excluye**:
    - `system.*`
    - Cualquier configuración global multi-tenant.

- **DELEGATE** (delegado local / team admin)
  - **Incluye** (ejemplo típico):
    - Usuarios dentro de su equipo/proyecto:
      - `users.list`, `users.read`, `users.create`, `users.update` (limitado por scope lógico), NO `users.delete`, NO `users.impersonate`.
    - Proyectos:
      - `projects.list`, `projects.read`, `projects.assign_user`, `projects.remove_user`.
    - Perfiles de acceso:
      - `access_profiles.list`, `access_profiles.read`, `access_profiles.assign_to_user`, `access_profiles.remove_from_user`.
    - Sesiones:
      - `sessions.list`, `sessions.read`, `sessions.create`, `sessions.terminate`, `sessions.approve`, `sessions.reject` (sin `force_terminate` ni `view_live` si se considera muy sensible).
    - Dispositivos:
      - `devices.list`, `devices.read`, `devices.register`.
    - Reportes limitados:
      - `reports.list`, `reports.generate`, `reports.download` para su ámbito.
  - **Excluye**:
    - `billing.*`, `system.*`, `organizations.*`, la mayoría de `authz.*` (no crea roles, solo usa).

- **AUDITOR**
  - **Incluye**:
    - `audit.list`, `audit.read`, `audit.export`, `audit.download_session_recording`
    - Lectura de entidades core:
      - `users.list`, `users.read`
      - `organizations.list`, `organizations.read`
      - `projects.list`, `projects.read`
      - `access_profiles.list`, `access_profiles.read`
      - `sessions.list`, `sessions.read`
      - `devices.list`, `devices.read`
      - `reports.list`, `reports.generate`, `reports.download`
      - `settings.read`
      - `billing.read`, `billing.view_invoices`
  - **Excluye**:
    - Cualquier `create/update/delete`, `impersonate`, `terminate`, etc.

- **ASSOCIATE** (usuario estándar)
  - **Incluye** (centrado en “usar el sistema”):
    - Sesiones:
      - `sessions.list` (solo propias), `sessions.read` (propias), `sessions.create` (propias)
    - Perfiles de acceso:
      - `access_profiles.list` (los suyos), `access_profiles.read`
    - Proyectos:
      - `projects.list`, `projects.read` (proyectos propios)
    - Soporte:
      - `support.create`, `support.read` (tickets propios)
    - Reportes:
      - `reports.list`, `reports.generate`, `reports.download` (propios / de equipo)
    - Usuario:
      - `users.read` (su propio perfil), `users.update` (su propio perfil)
  - **Excluye**:
    - Gestión de otros usuarios, roles, billing, settings.

- **GUEST**
  - **Incluye**:
    - Permisos muy limitados, por ejemplo:
      - `sessions.read` (solo ciertas sesiones invitadas)
      - `support.create` (abrir un ticket básico) – opcional
    - O incluso ningún permiso persistente y solo endpoints públicos.
  - Este rol puede servir como base para invitar a alguien a una sesión puntual.

- **API_KEY_USER**
  - **Incluye** (ejemplo de integración):
    - Sesiones controladas por API:
      - `sessions.create`, `sessions.terminate`, `sessions.list`, `sessions.read`
    - Dispositivos (si es una integración de provisioning):
      - `devices.create`, `devices.update`, `devices.register`
    - No puede gestionar usuarios, billing ni settings, salvo decisiones explícitas.

- **ANY**
  - No es un rol almacenado; es un alias lógico para endpoints “abiertos” o que solo requieren algún tipo de autenticación básica, pero no verificación de rol/permiso.
  - Ejemplos:
    - `/health`, `/status`, ciertas rutas de callback de SSO, etc.

---

## 5. Reglas de uso de roles de sistema y creación de nuevos roles

### 5.1. Roles del enum (roles de sistema)

- **Se crean como registros en `roles` con `is_system = true` y `key` igual al enum**.
- **No se pueden borrar ni renombrar**, solo se puede ajustar su set de permisos mediante migraciones controladas (no desde la UI normal).
- Solo ciertos roles pueden asignar otros roles:
  - `ROOT` puede asignar cualquier rol.
  - `ADMIN` puede asignar roles dentro de su tenant, excepto `ROOT` y otros roles marcados como “sistema global”.
- `ANY` no se persiste, se maneja solo a nivel de código (ej. un guard especial).

### 5.2. Creación de nuevos roles personalizados

- Solo usuarios con permiso `authz.roles.create` pueden crear roles nuevos (normalmente `ADMIN`).
- El flujo:
  1. Definir el **objetivo** del rol basado en un “job function” (ej: `Helpdesk Agent`, `Project Owner`).
  2. Seleccionar permisos concretos a partir de la lista de `permissions`.
  3. Guardar el rol como `scope = 'TENANT'`, `is_system = false`.
  4. Asignar el rol a usuarios específicos mediante `user_roles`.

- Restricciones:
  - No se puede asignar permisos de `SYSTEM.*` a roles `TENANT`.
  - Se puede bloquear ciertos permisos para que solo roles de sistema (ej. `ROOT`) los tengan (bandera `is_system` en `permissions`).

### 5.3. Uso combinado de roles

- Un usuario puede tener varios roles.
- El conjunto efectivo de permisos del usuario es la **unión** de todos los permisos de sus roles (por ahora, sin modelo de denegación explícita).
- La resolución se puede modelar como:
  - `effectivePermissions = union(role.permissions for role in user.roles)`
- Se recomienda un atributo `priority` en roles solo si en el futuro queremos aplicar reglas más complejas (ej. denegaciones explícitas).

---

## 6. Ejemplos de uso de permisos en guards (NestJS)

### 6.1. Decorador `@Permissions(...)`

```typescript
// permissions.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';

export const Permissions = (...permissions: string[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
```

### 6.2. Guard `PermissionsGuard`

```typescript
// permissions.guard.ts
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from './permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions =
      this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) || [];

    if (!requiredPermissions.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('Usuario no autenticado');
    }

    const userPermissions: string[] = user.permissions || [];

    const hasAll = requiredPermissions.every(perm =>
      userPermissions.includes(perm),
    );

    if (!hasAll) {
      throw new ForbiddenException('Permisos insuficientes');
    }

    return true;
  }
}
```

### 6.3. Uso en un controlador

```typescript
// users.controller.ts
import { Controller, Get, UseGuards } from '@nestjs/common';
import { Permissions } from '../authz/permissions.decorator';
import { PermissionsGuard } from '../authz/permissions.guard';

@Controller('users')
@UseGuards(PermissionsGuard)
export class UsersController {
  @Get()
  @Permissions('users.list')
  findAll() {
    // Solo ROOT, ADMIN, DELEGATE (según permisos mapeados) podrán acceder
  }
}
```

### 6.4. Uso combinado con roles de sistema (opcional)

Podríamos tener un guard adicional que, al detectar que el usuario tiene rol `ROOT`, le dé acceso sin comprobar permisos explícitos, o que inyecte `*` en `user.permissions`.

---

## 7. Preguntas / decisiones pendientes para el equipo

Para terminar de cerrar este diseño, haría estas preguntas al equipo:

- **Multi-tenant**:
  - ¿OSAccess es estrictamente multi-tenant (organizaciones separadas) o hay un solo tenant grande con “departamentos”?
  - ¿Los roles se definen por tenant o hay roles globales compartidos entre tenants?

- **Granularidad de permisos**:
  - ¿Queremos empezar con permisos tan detallados (`sessions.force_terminate`, `sessions.view_live`) o simplificamos a `sessions.manage` y luego refinamos?
  - ¿Hay acciones críticas adicionales que deban separarse (ej. “descargar grabaciones” vs “ver logs básicos”)?

- **Modelo de negación**:
  - ¿Necesitamos un sistema de “deny” explícito (ej. usuario con rol ADMIN pero explícitamente sin `audit.export`) o basta con modelo de “allow” por ahora?

- **Roles actuales en producción**:
  - ¿Los comportamientos actuales de `ADMIN`, `DELEGATE`, `AUDITOR`, etc., ya están documentados o hay diferencias entre servicios (por ejemplo, `DOSAccessService` vs otros)?
  - ¿Hay endpoints legacy que actualmente funcionan solo por rol sin granularidad de permisos que tengamos que respetar al migrar?

- **API keys**:
  - ¿Queremos que las API keys usen exactamente el mismo modelo de roles/permissions que los usuarios humanos, o un subconjunto más acotado?

- **Auditoría y cumplimiento**:
  - ¿Tenemos requisitos de cumplimiento (ISO, SOC2, etc.) que exijan que ciertas acciones solo puedan ser realizadas por roles específicos (ej. `AUDITOR` independiente de `ADMIN`)?

- **ANY / endpoints públicos**:
  - ¿Qué endpoints deben estar realmente abiertos (sin permisos) y cuáles deben exigir al menos un rol/permiso mínimo?

---

Si te parece bien este diseño inicial, en el siguiente paso puedo:

- Bajar esto a una **tabla concreta de permisos semilla** (seed de DB).
- Definir exactamente las filas de `roles` y `role_permissions` para cada valor del enum.
- Adaptar ejemplos concretos a `DOSAccessService` (controllers/guards/decorators específicos de este repo).
