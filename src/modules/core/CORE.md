# Core Module - Architecture Documentation

The `core` module is the **domain layer** of the OS Access 2 service. It is responsible for all business logic related to entities, data persistence, and use cases. Core operates as the single source of truth for data operations.

---

## Purpose

- **Entity Management**: Core defines all business entities (User, Tenant, AccessCredential, AccessPolicy, AccessProfile, AccessKey, AccessProvisioningTask, etc.)
- **CRUD Operations**: Every feature in Core implements Create, Read, Update, Delete, and List operations through Use Cases
- **Repository Access**: Core is the **only** module that directly accesses the `Repository` layer for database operations
- **Feature Isolation**: Each feature in Core can only access its own repository. To interact with other features, it must use their exported Use Cases

---

## Module Dependency Rules

### Allowed Dependencies

| Module           | Can Use                  |
| ---------------- | ------------------------ |
| **Core**         | Repository, Integrations |
| **Extension**    | Core, Integrations       |
| **Integrations** | (None - isolated)        |
| **Repository**   | (None - isolated)        |

### Dependency Flow Diagram

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│ Extension   │────▶│    Core     │────▶│ Repository  │
│             │     │             │     │             │
│             │     │             │────▶│ Integrations│
│             │     │             │     │             │
│             │────▶│ Integrations│     │             │
└─────────────┘     └─────────────┘     └─────────────┘
```

### Restrictions

- ❌ **Integrations** cannot use: `Core`, `Extension`, or `Repository`
- ❌ **Repository** cannot use: `Core`, `Extension`, or `Integrations`
- ❌ **Core** cannot use: `Extensions`
- ✅ **Core** can use: `Repository` and `Integrations`
- ✅ **Extensions** can use: `Core` and `Integrations`

---

## Feature Repository Isolation Rule

### The Golden Rule

> **A Core feature can only access its own feature repository. If it needs data from another feature, it must use the use cases exported by that feature.**

### Example

If `CreateUserUseCase` needs to validate data from another feature (e.g., Tenant), it should:

1. **NOT** inject `TenantRepository` directly
2. **Instead**, inject and use `GetTenantUseCase` or `ListTenantsUseCase` from the Tenant feature

```typescript
// ✅ CORRECT: Using another feature's Use Case
@Injectable({ scope: Scope.REQUEST })
export class CreateUserUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly getTenantUseCase: GetTenantUseCase, // From Tenant feature
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(dto: CreateUserDto) {
    // Validate tenant exists using the feature's use case
    const tenant = await this.getTenantUseCase.execute({ id: dto.tenantId });
    // ... rest of logic
  }
}

// ❌ INCORRECT: Direct repository access from another feature
@Injectable({ scope: Scope.REQUEST })
export class CreateUserUseCase {
  constructor(
    @InjectRepository(Tenant) // WRONG! Should not inject another feature's repository
    private readonly tenantRepository: Repository<Tenant>,
  ) {}
}
```

---

## Directory Structure

Core is organized into **8 domain groups**. `CoreModule` only imports the 8 group barrel modules — never the individual feature modules directly.

```
src/modules/core/
├── core.module.ts              # imports the 8 group modules only
│
├── iam/                        # Identity & Access Management
│   ├── iam.module.ts
│   ├── users/
│   └── roles/
│
├── access/                     # Access control
│   ├── access.module.ts
│   ├── access-credentials/
│   ├── access-keys/
│   ├── access-policies/
│   ├── access-profiles/
│   ├── access-provisioning-tasks/
│   └── access-schedulers/
│
├── facilities/                 # Physical site: building layout + installed equipment
│   ├── facilities.module.ts    # Aggregates DevicesModule + InfrastructureModule
│   ├── FACILITIES.md           # Domain glossary (physical vs logical access)
│   ├── devices/                # Equipment (gateways, locks, card-readers)
│   │   ├── devices.module.ts
│   │   ├── gateways/
│   │   ├── locks/
│   │   └── card-readers/
│   └── infrastructure/         # Building & space hierarchy (NOT platform infra)
│       ├── infrastructure.module.ts
│       ├── buildings/
│       ├── floors/
│       ├── spaces/
│       ├── sub-spaces/
│       ├── space-tags/
│       ├── space-groups/
│       └── lock-slots/
│
├── audit/                      # Traceability — see [`audit/AUDIT.md`](./audit/AUDIT.md)
│   ├── AUDIT.md
│   ├── audit.module.ts
│   └── lock-slot-records/
│
├── observability/              # Internal observability
│   ├── observability.module.ts
│   └── http-logs/
│
├── notifications/              # Communications
│   ├── notifications.module.ts
│   └── email-templates/
│
├── organization/               # Multi-tenancy
│   ├── organization.module.ts
│   ├── tenant/
│   └── settings/
│
└── support/                    # Incidents
    ├── support.module.ts
    └── incidence-reports/
```

Each feature module inside a group follows the standard structure:

```
<group>/<feature>/
├── <feature>.module.ts
├── entities/
│   └── <feature>.entity.ts
└── use-cases/
    ├── create-<feature>/
    │   ├── create-<feature>.use-case.ts
    │   ├── create-<feature>.dto.ts
    │   └── create-<feature>.controller.ts
    ├── get-<feature>/
    ├── list-<features>/
    ├── update-<feature>/
    └── delete-<feature>/
```

Facilities subdomain semantics (physical site vs logical access, devices vs infrastructure): see [`facilities/FACILITIES.md`](./facilities/FACILITIES.md).

Audit openings / Omnilock history sync: see [`audit/AUDIT.md`](./audit/AUDIT.md).

### Current Core Features

| Group | Feature | Entity | Description |
| ----- | ------- | ------ | ----------- |
| **iam** | `users` | `User` | User accounts |
| **iam** | `roles` | `Role` | User role definitions; `rights` JSONB (RBAC) — ver [`iam/rights/README.md`](./iam/rights/README.md) |
| **access** | `access-credentials` | `AccessCredential` | Physical/digital credentials assigned to users — see [`access/ACCESS-CREDENTIALS.md`](./access/ACCESS-CREDENTIALS.md) |
| **access** | `access-keys` | `AccessKey` | Key instances per credential and lock slot (mobile, PIN, keycard) |
| **access** | `access-policies` | `AccessPolicy` | Access rules defining who can go where |
| **access** | `access-profiles` | `AccessProfile` | Reusable policy templates for user groups |
| **access** | `access-provisioning-tasks` | `AccessProvisioningTask` | Async provisioning jobs for access operations |
| **access** | `access-schedulers` | `AccessScheduler` | Time-based access schedule rules |
| **facilities** | `infrastructure/buildings` | `Building` | Physical building definitions |
| **facilities** | `infrastructure/floors` | `Floor` | Floors within buildings |
| **facilities** | `infrastructure/spaces` | `Space` | Named areas within floors |
| **facilities** | `infrastructure/sub-spaces` | `SubSpace` | Sub-areas within a space |
| **facilities** | `infrastructure/space-tags` | `SpaceTag` | Tagging system for spaces |
| **facilities** | `infrastructure/space-groups` | `SpaceGroup` | Grouping of spaces |
| **facilities** | `infrastructure/lock-slots` | `LockSlot` | Physical openings / mount points for locks |
| **facilities** | `devices/card-readers` | `CardReader` | Card reader equipment registry |
| **facilities** | `devices/locks` | `Lock` | Lock equipment registry |
| **facilities** | `devices/gateways` | `Gateway` | Gateway equipment registry |
| **audit** | `lock-slot-records` | `LockSlotRecord` | History of lock openings — see [`audit/AUDIT.md`](./audit/AUDIT.md) |
| **observability** | `http-logs` | `HttpLog` | Audit log of HTTP requests |
| **notifications** | `email-templates` | `EmailTemplate` | Tenant-scoped email templates |
| **organization** | `tenant` | `Tenant` | Tenant (organization) definitions — singleton per DB ([`TENANT.md`](organization/tenant/TENANT.md)) |
| **organization** | `settings` | `Settings` | Per-tenant feature flag configuration — singleton per DB ([`SETTINGS.md`](organization/settings/SETTINGS.md)) |
| **support** | `incidence-reports` | `IncidenceReport` | Access incident records |

### Naming Conventions

| Element         | Convention                                | Example                              |
| --------------- | ----------------------------------------- | ------------------------------------ |
| Group folder    | singular domain noun, kebab-case          | `iam`, `access`, `facilities`        |
| Group module    | kebab-case + `.module.ts`                 | `iam.module.ts`                      |
| Group class     | PascalCase + `Module`                     | `IamModule`                          |
| Feature folder  | plural, kebab-case                        | `users`, `access-credentials`        |
| Entity file     | kebab-case + `.entity.ts`                 | `user.entity.ts`                     |
| Entity class    | PascalCase                                | `User`                               |
| Use Case folder | verb-noun, kebab-case                     | `create-user`, `list-users`          |
| Use Case file   | kebab-case + `.use-case.ts`               | `create-user.use-case.ts`            |
| DTO file        | kebab-case + `.dto.ts`                    | `create-user.dto.ts`                 |
| Controller file | kebab-case + `.controller.ts`             | `create-user.controller.ts`          |
| Module file     | kebab-case + `.module.ts`                 | `users.module.ts`                    |

---

## Feature Implementation Pattern

### Entity Structure

```typescript
@Entity({ name: 'users' })
export class User {
  /* PRIMARY COLUMNS */
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ nullable: false, default: true })
  isActive: boolean;

  /* RELATIONS */
  @OneToMany(() => AccessPolicy, accessPolicy => accessPolicy.owner)
  ownedAccessPolicies: AccessPolicy[];

  /* PROPERTIES */
  @Column({ default: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF })
  extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM;

  @Column({ default: USER_ENTITY_ROLE_ENUM.GUEST })
  role: USER_ENTITY_ROLE_ENUM;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true, select: false })
  password: string;
}
```

### Use Case Structure

```typescript
@Injectable({ scope: Scope.REQUEST })
export class CreateUserUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly requestContext: RequestContextService, // ← contexto HTTP centralizado
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(dto: CreateUserDto): Promise<CommonSingleResponseDto<User>> {
    // 1. INPUT DESTRUCTURING
    const { role, email, password, name, ...rest } = dto;

    // 2. INPUT VALIDATION
    ValidationUtils.validateRequiredFields({ email, password, name });

    // 3. REPOSITORY
    const userRepository: Repository<User> =
      await this.repositoryService.getRepository(User);

    // 4. CONFLICT VALIDATION
    await RepositoryUtils.checkConflictByFieldName({
      repository: userRepository,
      value: email,
      fieldName: 'email',
      logger: this.logger,
    });

    // 5. CREATE & SAVE
    const createdUser = userRepository.create({
      name,
      email,
      role,
      ...rest,
    });

    const savedUser = await RepositoryUtils.save({
      repository: userRepository,
      entity: createdUser,
      operation: 'creating',
      logger: this.logger,
    });

    // 6. RESPONSE (remove sensitive data)
    delete savedUser.password;
    return { data: savedUser };
  }
}
```

### Acceso al Contexto HTTP: RequestContextService

Los use-cases que necesitan saber quién hace la petición o en qué tenant se ejecutan deben usar `RequestContextService`, **nunca** `@Inject(REQUEST)`.

```typescript
// ✅ CORRECTO: acceder al usuario autenticado desde el contexto centralizado
@Injectable({ scope: Scope.REQUEST })
export class CreateActivityUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly requestContext: RequestContextService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(dto: CreateActivityDto) {
    const actorId = this.requestContext.currentUser?.id;
    // ...
  }
}

// ❌ INCORRECTO: inyectar el objeto Request crudo en un use-case de negocio
@Injectable({ scope: Scope.REQUEST })
export class CreateActivityUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request, // ← nunca en business logic
  ) {}
}
```

`@Inject(REQUEST)` solo es legítimo en:
- `RequestContextService` (infraestructura que origina el contexto)
- `ValidationPipe` (infraestructura que escribe en `request.headers`)

### Module Structure

```typescript
@Module({
  imports: [RepositoryModule, ConsoleLoggerModule],
  controllers: [
    CreateUserController,
    GetUserController,
    ListUsersController,
    UpdateUserController,
    DeleteUserController,
  ],
  providers: [
    CreateUserUseCase,
    GetUserUseCase,
    ListUsersUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
  ],
  exports: [
    CreateUserUseCase,
    GetUserUseCase,
    ListUsersUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
  ],
})
export class UsersModule {}
```

---

## Key Patterns

### Request-Scoped Use Cases

All use cases in Core use `Scope.REQUEST` to ensure isolation between requests:

```typescript
@Injectable({ scope: Scope.REQUEST })
export class CreateUserUseCase { ... }
```

### RepositoryUtils Usage

Core relies on `RepositoryUtils` for consistent database operations:

| Method                     | Purpose                          |
| -------------------------- | -------------------------------- |
| `getEntityByFieldName`     | Get entity by ID or unique field |
| `getEntityByQueryBuilder`  | Execute custom queries           |
| `checkConflictByFieldName` | Validate uniqueness              |
| `applyActiveFilter`        | Handle soft delete filtering     |
| `applyFieldSelection`      | Select specific fields           |
| `applyRelations`           | Load related entities            |
| `applySorting`             | Handle pagination sorting        |
| `applyPagination`          | Handle pagination                |
| `save`                     | Save with logging                |

### DTO Patterns

- Use `@ApiProperty` for required fields
- Use `@ApiPropertyOptional` for optional fields
- **Never use** `required: true` or `required: false` in Swagger decorators

```typescript
export class CreateUserDto {
  @ApiProperty({ type: String })
  @IsString()
  name: string; // Required

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsEmail()
  email?: string; // Optional
}
```

---

## Soft Delete Pattern

Core features implement **soft delete** using the `isActive` flag:

```typescript
// Delete operation - sets isActive to false
async execute(deleteUserDto: DeleteUserDto) {
  const user = await RepositoryUtils.getEntityByFieldName({
    repository: userRepository,
    id: deleteUserDto.id,
    logger: this.logger,
  });

  if (user.isActive) {
    user.isActive = false;
    await RepositoryUtils.save({
      repository: userRepository,
      entity: user,
      operation: 'deleting',
      logger: this.logger,
    });
  }

  return { data: { message: 'User deleted successfully' } };
}
```

---

## Integration with Other Modules

### Using Integrations from Core

Core can use integrations (e.g., external services) directly:

```typescript
@Injectable({ scope: Scope.REQUEST })
export class CreateUserUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly omnilockService: OmnilockService, // Integration
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(dto: CreateUserDto) {
    // Use integration service directly
    await this.omnilockService.registerUser(dto.email);
    // ... rest of logic
  }
}
```

### Exporting Use Cases for Other Modules

Core modules export their use cases so Extensions can use them:

```typescript
// In UsersModule
exports: [
  CreateUserUseCase,
  GetUserUseCase,
  ListUsersUseCase,
  UpdateUserUseCase,
  DeleteUserUseCase,
],
```

---

## Best Practices Checklist

- [ ] Each feature has its own folder with `entities/` and `use-cases/`
- [ ] Entities have clear sections: `PRIMARY COLUMNS`, `RELATIONS`, `PROPERTIES`
- [ ] Use `isActive` for soft delete on all entities
- [ ] Use `select: false` on sensitive fields (passwords, tokens, API keys)
- [ ] All use cases use `Scope.REQUEST`
- [ ] DTOs use proper Swagger decorators (`@ApiProperty` / `@ApiPropertyOptional`)
- [ ] Sensitive data is removed before returning responses
- [ ] Use `RepositoryUtils` for all database operations
- [ ] Feature repositories are never injected directly in other features
- [ ] Use other feature's use cases for cross-feature data access
- [ ] Access HTTP context via `RequestContextService`, **never** via `@Inject(REQUEST)` in business logic
- [ ] All `process.env` reads are in `src/config/index.ts`; rest of the code imports from there

---

## Related Documentation

- [Feature Exemplar (Users)](../../project/docs/osaccess2-service-feature-exemplar.md) - Complete CRUD implementation example
- [Naming Rules](../../project/docs/osaccess2-naming-rules.md) - File and code naming conventions
- [Service Rules](../../project/docs/osaccess2-service-rules.md) - General architecture rules
- [IAM Rights (RBAC)](iam/rights/README.md) - Catálogo, interceptor, rutas Staff
- [E2E tests (live API)](../../test/README.md) · [RBAC E2E hallazgos](../../test/RBAC-E2E.md) - Extensiones vs core HTTP, settings field names, includes
- [Facilities domain](facilities/FACILITIES.md) - Spaces, space-groups, list-spaces joins

---

## Summary

The **Core module** is the heart of the OS Access 2 service's domain logic. It enforces strict isolation between features while providing a clean, consistent pattern for CRUD operations. By following these rules, the codebase remains maintainable, testable, and free from circular dependencies.
