# OSAccess2 Service – Feature Ejemplar (Users)

Guía práctica para copiar el patrón de **feature modular** usado en `src/modules/core/users`. La idea es tener un blueprint compacto para cualquier feature CRUD basado en Use Cases + Controllers + DTOs + RepositoryUtils.

---

## 🧭 Guía Rápida

1. **Duplica la estructura** de carpetas (`entities/`, `use-cases/`, `*.module.ts`).
2. **Crea la entidad** con secciones claras (PRIMARY/RELATIONS/PROPERTIES).
3. **Define DTOs** con `class-validator` + `class-transformer` + `Swagger`.
4. **Implementa un use case por operación** (create/get/list/update/delete) usando `Scope.REQUEST`.
5. **Agrega controllers delgados** que solo mapean rutas → DTOs → use cases.
6. **Registra todo en el módulo** (imports, controllers, providers, exports).
7. **Apóyate en RepositoryUtils** para consistencia (filtros, validaciones, guardados).

---

## 📁 Estructura del Feature

```text
src/modules/core/users/
├── entities/
│   └── user.entity.ts
├── use-cases/
│   ├── create-user/     (controller + dto + use-case)
│   ├── get-user/
│   ├── list-users/
│   ├── update-user/
│   └── delete-user/
└── users.module.ts
```

- **Regla**: cada operación vive en su carpeta con controller/dto/use-case.
- **Reutilización**: `RepositoryModule` y `ConsoleLoggerModule` se importan en todos los features core.

---

## 🏗️ Arquitectura del Feature

### Componentes Principales

- **Entidad TypeORM** con comentarios por sección.
- **DTOs** tipados + validaciones + transforms.
- **Use Cases (`@Injectable({ scope: Scope.REQUEST })`)** para toda la lógica.
- **Controllers** muy delgados (HTTP → DTO → Use Case).
- **Módulo NestJS** que ensambla dependencias y exporta use cases reutilizables.

### Scope e Inyección

- Todos los use cases usan `Scope.REQUEST`. Evitamos singletons para no compartir estado entre peticiones.
- Los controllers reciben use cases por DI estándar.

### DTOs y Swagger

**Regla importante**: Usar `@ApiPropertyOptional` para campos opcionales y `@ApiProperty` para campos obligatorios. **Nunca usar `required: true` o `required: false`** en los decoradores.

- **Campos obligatorios** (sin `@IsOptional()`): usar `@ApiProperty({ type: Type })`
- **Campos opcionales** (con `@IsOptional()`): usar `@ApiPropertyOptional({ type: Type })`

**Ejemplo correcto**:

```typescript
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({
    type: String,
  })
  @IsString()
  name: string; // Obligatorio

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsEmail()
  email?: string; // Opcional
}
```

**Ejemplo incorrecto** (evitar):

```typescript
// ❌ NO hacer esto
@ApiProperty({
  type: String,
  required: false, // ❌ No usar required
})
@IsOptional()
email?: string;
```

### UsersModule (referencia)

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

### Rutas reales `@users`

| Método y ruta       | Controller → Use Case                        | Descripción                                                                         |
| ------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------- |
| `POST /users`       | `CreateUserController` → `CreateUserUseCase` | Crear usuario (valida rol/email/password y hashea password).                        |
| `GET /users/me`     | `GetUserController` → `GetUserUseCase`       | Retorna usuario autenticado (`req.user.id`).                                        |
| `GET /users/:id`    | `GetUserController` → `GetUserUseCase`       | Busca por `id` (acepta query params para filtros).                                  |
| `GET /users`        | `ListUsersController` → `ListUsersUseCase`   | Lista con filtros, paginación y sort.                                               |
| `PUT /users/:id`    | `UpdateUserController` → `UpdateUserUseCase` | Actualiza campos parciales, reutiliza get-user y guarda con `RepositoryUtils.save`. |
| `DELETE /users/:id` | `DeleteUserController` → `DeleteUserUseCase` | Soft delete (`isActive = false`).                                                   |

> Todos los controllers comparten `@SwaggerDecorator('Core - Users')`, `@Roles(USER_ENTITY_ROLE_ENUM.ANY)` y `@Version('1')`. Cuando copies este patrón, sólo cambia el prefijo (`'users'`) y las descripciones.

### Plantilla base de Use Case

```typescript
@Injectable({ scope: Scope.REQUEST })
export class SampleUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(dto: SampleDto): Promise<CommonSingleResponseDto<Entity>> {
    // 1. INPUT DESTRUCTURING
    const { id, ...payload } = dto;

    // 2. INPUT VALIDATION
    ValidationUtils.validateRequiredFields({ id });

    // 3. REPOSITORY
    const repository: Repository<Entity> =
      await this.repositoryService.getRepository(Entity);

    // 4. BUSINESS LOGIC
    //    - Reglas de negocio / validaciones custom

    // 5. QUERY BUILDING (opcional)
    //    RepositoryUtils.applyActiveFilter / applyRelations / applyFieldSelection

    // 6. EXECUTION
    const entity = await RepositoryUtils.getEntityByFieldName({
      repository,
      id,
      logger: this.logger,
    });

    // 7. RESPONSE
    return { data: entity };
  }
}
```

### Plantilla base de Controller

```typescript
@SwaggerDecorator('Core - Users')
@Controller()
export class SampleController {
  constructor(private readonly useCase: SampleUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('users')
  @Version('1')
  @ApiOperation({ summary: 'Sample operation' })
  async handle(@Body() dto: SampleDto): Promise<CommonSingleResponseDto<User>> {
    return this.useCase.execute(dto);
  }
}
```

- Orden de imports: NestJS core → librerías externas → módulos compartidos → locales.
- Decoradores estándar: `@SwaggerDecorator`, `@Roles`, `@Version('1')`, `@ApiOperation`.

---

## 🎯 Operaciones CRUD (Users) - Código Real

### 1. Create User

**Responsabilidades**: validar entrada, evitar emails duplicados, hashear password, retornar sin campos sensibles.

```typescript
@Injectable({ scope: Scope.REQUEST })
export class CreateUserUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    createUserDto: CreateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    // INPUT DESTRUCTURING

    const { role, email, password, name, ...rest } = createUserDto;

    // INPUT VALIDATION

    // If Guest, dont need email and password.
    if (role !== USER_ENTITY_ROLE_ENUM.GUEST) {
      ValidationUtils.validateRequiredFields({
        email,
        password,
        name,
      });
    }

    // REPOSITORY

    const userRepository: Repository<User> =
      await this.repositoryService.getRepository(User);

    // CONFLICT VALIDATION
    // Only check email conflict if email is provided (not for GUEST users without email)
    if (email) {
      await RepositoryUtils.checkConflictByFieldName({
        repository: userRepository,
        value: email,
        fieldName: 'email',
        logger: this.logger,
      });
    }

    // ENCRYPTION

    let hashedPassword: string | null = null;

    if (role !== USER_ENTITY_ROLE_ENUM.GUEST) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    // CREATE MODEL

    const createdUserModel = userRepository.create({
      name,
      email,
      password: hashedPassword,
      role,
      ...rest,
    });

    // SAVE NEW MODEL TO DATABASE

    const savedUser = await RepositoryUtils.save({
      repository: userRepository,
      entity: createdUserModel,
      operation: 'creating',
      logger: this.logger,
    });

    // REMOVE SENSITIVE DATA FROM RESPONSE

    delete savedUser.password;

    // RESPONSE

    return { data: savedUser };
  }
}
```

**Patrones clave**:

- `ValidationUtils.validateRequiredFields` para validación condicional según rol.
- `RepositoryUtils.checkConflictByFieldName` para validar unicidad de email.
- `RepositoryUtils.save` con `operation: 'creating'` para logging consistente.
- Eliminación de campos sensibles antes de retornar.

### 2. Get User

**Responsabilidades**: buscar por `id` o `email`, permitir filtros (`includeDeleted`, `fields`, `relations`, `includeSensitiveFields`), retornar 404 amigable.

```typescript
@Injectable({ scope: Scope.REQUEST })
export class GetUserUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getUserDto: GetUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    // INPUT DESTRUCTURING

    const {
      id,
      email,
      includeDeleted,
      includeSensitiveFields,
      fields,
      includeRelations,
    } = getUserDto;

    // INPUT VALIDATION

    // At least one of id or email must be provided
    if (!id && !email) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or email.',
      );
    }

    // REPOSITORY

    const userRepository: Repository<User> =
      await this.repositoryService.getRepository(User);

    // BUILD QUERY

    const queryBuilder = userRepository.createQueryBuilder('user');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('user.id = :id', { id });
    } else if (email) {
      queryBuilder.where('user.email = :email', { email });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'user',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: userRepository,
      alias: 'user',
      fields,
    });

    // INCLUDE SENSITIVE FIELDS

    if (includeSensitiveFields) {
      const sensitiveFields = ['password'];
      RepositoryUtils.applySensitiveFields({
        queryBuilder,
        repository: userRepository,
        alias: 'user',
        sensitiveFields,
      });
    }

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: userRepository,
      alias: 'user',
      relations: includeRelations,
    });

    // QUERY EXECUTION

    const user = await RepositoryUtils.getEntityByQueryBuilder<User>({
      queryBuilder,
      logger: this.logger,
    });

    if (!user) {
      const identifier = id ? `ID ${id}` : `email ${email}`;
      throw new NotFoundException(
        `User with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // UPDATE LAST ACTIVITY AT WHEN GET USER/ME

    if (
      this.request &&
      (this.request as any).user &&
      user.id === (this.request as any).user.id
    ) {
      user.lastActivityAt = new Date();
      await RepositoryUtils.save({
        repository: userRepository,
        entity: user,
        operation: 'updating',
        logger: this.logger,
      });
    }

    // RESPONSE

    return { data: user };
  }
}
```

**Patrones clave**:

- `RepositoryUtils.applyActiveFilter` para filtrar registros eliminados.
- `RepositoryUtils.applyFieldSelection` para selección de campos.
- `RepositoryUtils.applySensitiveFields` para incluir campos sensibles cuando sea necesario.
- `RepositoryUtils.applyRelations` para joins opcionales.
- `RepositoryUtils.getEntityByQueryBuilder` para ejecutar query con manejo de errores.
- Actualización automática de `lastActivityAt` cuando el usuario consulta su propio perfil.

### 3. List Users

**Responsabilidades**: filtros múltiples (`ids`, `roles`, `extensions`), paginación (`page`, `limit`), ordenamiento (`sort`, `order`), joins opcionales.

```typescript
@Injectable({ scope: Scope.REQUEST })
export class ListUsersUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    listUsersDto: ListUsersDto,
  ): Promise<CommonListResponseDto<User>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      roles,
      extensions,
      includeDeleted,
      includeSensitiveFields,
      fields,
      includeRelations,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listUsersDto;

    // REPOSITORY

    const userRepository: Repository<User> =
      await this.repositoryService.getRepository(User);

    // BUILD QUERY

    const queryBuilder = userRepository.createQueryBuilder('user');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('user.id IN (:...ids)', { ids });
    }

    if (roles?.length > 0) {
      queryBuilder.andWhere('user.role IN (:...roles)', { roles });
    }

    if (extensions?.length > 0) {
      queryBuilder.andWhere('user.extension IN (:...extensions)', {
        extensions,
      });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'user',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: userRepository,
      alias: 'user',
      fields,
    });

    // INCLUDE SENSITIVE FIELDS

    if (includeSensitiveFields) {
      const sensitiveFields = ['password']; // Define per entity
      RepositoryUtils.applySensitiveFields({
        queryBuilder,
        repository: userRepository,
        alias: 'user',
        sensitiveFields,
      });
    }

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: userRepository,
      alias: 'user',
      relations: includeRelations,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: userRepository,
      alias: 'user',
      sort,
      order,
    });

    // PAGINATION

    RepositoryUtils.applyPagination({
      queryBuilder,
      page,
      limit,
    });

    // QUERY EXECUTION

    const [users, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<User>({
        queryBuilder,
        logger: this.logger,
      });

    // BUILD RESPONSE

    return buildListResponse<User>({
      data: users,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
```

**Patrones clave**:

- Filtros múltiples con `andWhere` e `IN` para arrays.
- `RepositoryUtils.applySorting` con validación automática de campos.
- `RepositoryUtils.applyPagination` para calcular `skip`/`take`.
- `RepositoryUtils.getEntitiesByQueryBuilder` retorna tupla `[entities, total]`.
- `buildListResponse` para construir respuesta paginada estándar.

### 4. Update User

**Responsabilidades**: obtener entidad, validar cambios, guardar con `RepositoryUtils.save`, remover campos sensibles.

```typescript
@Injectable({ scope: Scope.REQUEST })
export class UpdateUserUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
  ) {}

  async execute(
    updateUserDto: UpdateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    // INPUT DESTRUCTURING

    const { id } = updateUserDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING USER

    let existingUser: User;
    try {
      const response = await this.getUserUseCase.execute({ id });
      existingUser = response.data;
    } catch (error) {
      this.logger.warn('PUT /users', error.message);
      throw new NotFoundException(`User not found.`);
    }

    // EMAIL CONFLICT VALIDATION (DISABLED - Allow email conflicts)

    // CHECK THAT THERE IS DATA TO UPDATE

    if (Object.keys(updateUserDto).length === 0) {
      return {
        data: existingUser,
      };
    }

    // REPOSITORY

    const userRepository: Repository<User> =
      await this.repositoryService.getRepository(User);

    // UPDATE

    const updatedUser = await RepositoryUtils.save({
      repository: userRepository,
      entity: {
        ...existingUser,
        ...updateUserDto,
      } as User,
      operation: 'updating',
      logger: this.logger,
    });

    // REMOVE SENSITIVE DATA FROM RESPONSE

    delete updatedUser.password;

    // RESPONSE

    return {
      data: updatedUser,
    };
  }
}
```

**Patrones clave**:

- `ValidationUtils.validateRequiredFields` para validar entrada.
- Reutilización de `GetUserUseCase` para obtener entidad existente.
- Retorno temprano si no hay cambios.
- `RepositoryUtils.save` con `operation: 'updating'` para logging.
- Eliminación de campos sensibles antes de retornar.

### 5. Delete User

**Responsabilidades**: validar `id`, buscar entidad, aplicar soft delete (`isActive = false`), confirmar operación.

```typescript
@Injectable({ scope: Scope.REQUEST })
export class DeleteUserUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteUserDto: DeleteUserDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteUserDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const userRepository: Repository<User> =
      await this.repositoryService.getRepository(User);

    // FIND EXISTING MODEL

    const existingUser = await RepositoryUtils.getEntityByFieldName({
      repository: userRepository,
      id,
      logger: this.logger,
    });

    // SOFT DELETE MODEL

    if (existingUser.isActive) {
      existingUser.isActive = false;
      await RepositoryUtils.save({
        repository: userRepository,
        entity: existingUser,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    // RESPONSE

    return { data: { message: 'User deleted successfully' } };
  }
}
```

**Patrones clave**:

- `ValidationUtils.validateRequiredFields` para validar entrada.
- `RepositoryUtils.getEntityByFieldName` valida automáticamente que el campo existe y lanza `NotFoundException` si no encuentra.
- Soft delete: marcar `isActive = false` en lugar de eliminar físicamente.
- `RepositoryUtils.save` con `operation: 'deleting'` para logging.
- Verificación de estado antes de actualizar.

---

## 📝 Entidad `User`

```typescript
@Entity()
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
  @OneToMany(() => Permission, permission => permission.createdBy)
  createdPermissions: Permission[];

  @OneToMany(() => Permission, permission => permission.owner)
  ownedPermissions: Permission[];

  @OneToMany(() => Method, method => method.createdBy)
  createdMethods: Method[];

  /* PROPERTIES */
  @Column({ default: USER_ENTITY_EXTENSION_ENUM.STAFF_MANAGEMENT })
  extension: USER_ENTITY_EXTENSION_ENUM;

  @Column({ default: USER_ENTITY_ROLE_ENUM.GUEST })
  role: USER_ENTITY_ROLE_ENUM;

  @Column({ nullable: true })
  name: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true, select: false })
  password: string;

  @Column({ nullable: true })
  phoneNumber: string;

  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt: Date;

  @Column({ nullable: false, default: false })
  hasOSAccessAccount: boolean;

  @Column({ nullable: false, default: false })
  hasUpkeyAccount: boolean;

  @Column({ nullable: false, default: false })
  hasRentandpassAccount: boolean;
}
```

**Buenas prácticas**: comentar secciones, usar `select: false` en sensibles, `isActive` para soft delete, timestamps automáticos y defaults claros.

---

## 📦 DTOs y Validaciones

| Operación  | Claves de implementación                                                                                                                              |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Create** | `@ApiProperty`, `@IsString`, `@IsEmail`, `@IsEnum`, campos opcionales con `@IsOptional`.                                                              |
| **Get**    | Acepta `id` o `email`, booleans transformados con `ClassTransformerUtils`, enums para `fields` y `includeRelations`.                                  |
| **List**   | Extiende `CommonPaginationDto`, filtros en arrays con `@Transform` a `number[]`/`string[]`, incluye flags `includeDeleted`, `includeSensitiveFields`. |
| **Update** | `id` obligatorio (vía `@Type(() => Number)`), resto opcional; permite parches parciales.                                                              |
| **Delete** | DTO minimalista con `id`, pensado para `@Param + ParseIntPipe`.                                                                                       |

- Siempre documentar DTOs con Swagger (`@ApiProperty`/`@ApiPropertyOptional`).
- Usa `ClassTransformerUtils` para convertir query params (boolean, number[], string[]).

---

## 🔧 Utilidades Clave (`RepositoryUtils` & friends)

| Utilidad                                                | Uso típico                                                                            |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `getEntityByFieldName`                                  | Obtener una entidad por `id` (u otro campo) con manejo de errores uniforme.           |
| `getEntitiesByQueryBuilder` / `getEntityByQueryBuilder` | Ejecutar queries construidos manualmente manteniendo logging centralizado.            |
| `checkConflictByFieldName`                              | Validar unicidad antes de crear/actualizar.                                           |
| `applyActiveFilter`                                     | Forzar `isActive = true` salvo que `includeDeleted` sea `true`.                       |
| `applyFieldSelection`                                   | Seleccionar campos específicos asegurando que `id` siempre esté presente.             |
| `applySensitiveFields`                                  | Añadir campos marcados `select: false` solo cuando sea necesario.                     |
| `applyRelations`                                        | Validar y agregar joins (`leftJoinAndSelect`) basados en enums `*_INCLUDE_ENUM`.      |
| `applySorting`                                          | Sanitiza `sort` para evitar columnas inválidas/inyección.                             |
| `applyPagination`                                       | Calcula `skip`/`take` según `page` y `limit`.                                         |
| `save`                                                  | Guardado con logging y manejo de errores (`creating`, `updating`, `deleting`).        |
| `buildListResponse`                                     | Helper para respuestas paginadas (`data`, `total`, `page`, `limit`, `sort`, `order`). |

Complementos: `ValidationUtils` (validaciones rápidas) y `ClassTransformerUtils` (transformaciones desde query params).

---

## ✅ Checklist para Nuevos Features

- [ ] Crear estructura `entities/`, `use-cases/`, `feature.module.ts`.
- [ ] Entidad con secciones claras y comentarios, `isActive`, timestamps y `select: false` en sensibles.
- [ ] DTOs con validaciones + transforms + Swagger.
- [ ] Un use case por operación, todos con `Scope.REQUEST` y pasos ordenados (input → validation → repository → lógica → response).
- [ ] Controllers delgados con `@SwaggerDecorator`, `@Roles`, `@Version('1')`, `@ApiOperation` y `@HttpCode` cuando aplica.
- [ ] Módulo que importe dependencias compartidas, registre controllers/providers y exporte use cases.
- [ ] Uso consistente de `RepositoryUtils` para consultas, filtros, guardados y respuestas.
- [ ] Soft delete implementado con `isActive` y filtros en listados/gets.
- [ ] Passwords / campos sensibles nunca regresan en las respuestas.
- [ ] Pruebas manuales con los endpoints clave antes de exponerlos.

---

## 📚 Referencias Rápidas

- `src/modules/core/users` – implementación real del feature.
- `src/shared/common/utils/repository.util.ts` – todas las utilidades mencionadas.
- `src/shared/common/dto` – DTOs comunes (`CommonSingleResponseDto`, `CommonListResponseDto`, etc.).
- `src/shared/common/utils/class-transformer.utils.ts` y `validation.util.ts` – helpers para DTOs.

Con este patrón puedes clonar cualquier feature core manteniendo consistencia, legibilidad y mejores prácticas del proyecto.
\*\*\* End Patch
