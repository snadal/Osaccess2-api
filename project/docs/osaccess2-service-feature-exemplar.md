# OSAccess2 Service - Feature Ejemplar: Users

Este documento describe la estructura y patrones del feature **Users** como ejemplo de referencia para desarrollar otros features en el proyecto OSAccess2 Service.

## 📁 Estructura del Feature

```
src/modules/core/users/
├── entities/
│   └── user.entity.ts          # Entidad TypeORM
├── use-cases/
│   ├── create-user/
│   │   ├── create-user.controller.ts
│   │   ├── create-user.dto.ts
│   │   └── create-user.use-case.ts
│   ├── get-user/
│   │   ├── get-user.controller.ts
│   │   ├── get-user.dto.ts
│   │   └── get-user.use-case.ts
│   ├── list-users/
│   │   ├── list-users.controller.ts
│   │   ├── list-users.dto.ts
│   │   └── list-users.use-case.ts
│   ├── update-user/
│   │   ├── update-user.controller.ts
│   │   ├── update-user.dto.ts
│   │   └── update-user.use-case.ts
│   └── delete-user/
│       ├── delete-user.controller.ts
│       ├── delete-user.dto.ts
│       └── delete-user.use-case.ts
└── users.module.ts              # Módulo NestJS
```

## 🏗️ Arquitectura

### Patrón: Use Case + Controller

Cada operación CRUD tiene su propio use case y controller:

- **Controller**: Maneja la petición HTTP, extrae parámetros y delega al use case
- **Use Case**: Contiene la lógica de negocio y orquesta las operaciones
- **DTO**: Define la estructura de datos de entrada con validaciones

### Módulo NestJS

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

**Características:**

- Todos los use cases son exportados para reutilización
- Dependencias compartidas: `RepositoryModule`, `ConsoleLoggerModule`
- Scope por defecto: `REQUEST` (cada request tiene su propia instancia)

## 📝 Entidad

### Estructura de la Entidad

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

  // The name is auto-generated for guests.
  @Column({ nullable: true })
  name: string;

  // Email is not required for guests using card methods.
  @Column({ nullable: true })
  email: string;

  // Select false to hide the data field.
  @Column({ nullable: true, select: false })
  password: string;

  // Phone number is not required for guests using card methods.
  @Column({ nullable: true })
  phoneNumber: string;

  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt: Date;

  // Has OSAccess account.
  @Column({ nullable: false, default: false })
  hasOSAccessAccount: boolean;

  // Has Upkey account.
  @Column({ nullable: false, default: false })
  hasUpkeyAccount: boolean;

  // Has Rentandpass account.
  @Column({ nullable: false, default: false })
  hasRentandpassAccount: boolean;
}
```

**Convenciones:**

- Secciones claramente separadas con comentarios (PRIMARY COLUMNS, RELATIONS, PROPERTIES)
- Campos sensibles con `select: false` (ej: `password`)
- Soft delete usando `isActive: boolean`
- Timestamps automáticos con `@CreateDateColumn` y `@UpdateDateColumn`
- Valores por defecto para campos como `extension` y `role`
- Comentarios descriptivos para campos opcionales o con lógica especial

## 🎯 Use Cases

### 1. Create User

**Responsabilidades:**

- Validar entrada
- Verificar conflictos (email único)
- Encriptar datos sensibles (password)
- Crear y guardar entidad
- Remover datos sensibles de la respuesta

```typescript
@Injectable({ scope: Scope.REQUEST })
export class CreateUserUseCase {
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

    await RepositoryUtils.checkConflictByFieldName({
      repository: userRepository,
      value: email,
      fieldName: 'email',
      logger: this.logger,
    });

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

**Patrones clave:**

- Validación de entrada antes de operaciones costosas
- Uso de `RepositoryUtils.checkConflictByFieldName` para validar unicidad
- Encriptación de datos sensibles antes de guardar
- Eliminación de datos sensibles antes de retornar

### 2. Get User

**Responsabilidades:**

- Buscar por ID o email
- Aplicar filtros (deleted, sensitive fields, relations)
- Selección de campos
- Manejo de errores

```typescript
@Injectable({ scope: Scope.REQUEST })
export class GetUserUseCase {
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

    // RESPONSE

    return { data: user };
  }
}
```

**Patrones clave:**

- Uso de `RepositoryUtils.applyActiveFilter` para filtrar registros eliminados
- Uso de `RepositoryUtils.applyFieldSelection` para selección de campos
- Uso de `RepositoryUtils.applySensitiveFields` para campos sensibles
- Uso de `RepositoryUtils.applyRelations` para relaciones
- Uso de `RepositoryUtils.getEntityByQueryBuilder` para ejecutar query

### 3. List Users

**Responsabilidades:**

- Filtros múltiples (ids, roles, extensions)
- Paginación
- Ordenamiento
- Selección de campos y relaciones

```typescript
@Injectable({ scope: Scope.REQUEST })
export class ListUsersUseCase {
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

**Patrones clave:**

- Filtros múltiples con `andWhere` e `IN`
- Uso de `RepositoryUtils.applySorting` para aplicar ordenamiento con validación automática
- Uso de `RepositoryUtils.applyPagination` para aplicar paginación
- Uso de `RepositoryUtils.getEntitiesByQueryBuilder` para obtener lista con conteo
- Uso de `buildListResponse` para construir respuesta paginada

### 4. Update User

**Responsabilidades:**

- Obtener entidad existente
- Validar estado
- Actualizar campos
- Guardar cambios

```typescript
@Injectable()
export class UpdateUserUseCase {
  async execute(
    updateUserDto: UpdateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    // INPUT DESTRUCTURE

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

    // VALIDATE ISACTIVE STATE

    if (existingUser.isActive !== updateUserDto.isActive) {
      throw new BadRequestException(
        `User is already ${updateUserDto.isActive ? 'active' : 'inactive'}.`,
      );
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

**Patrones clave:**

- Uso de `ValidationUtils.validateRequiredFields` para validación de entrada
- Reutilización de `GetUserUseCase` para obtener entidad existente
- Validación de estado antes de actualizar
- Retorno temprano si no hay cambios
- Uso de `RepositoryUtils.save` para guardar con manejo de errores
- Eliminación de datos sensibles antes de retornar
- Scope por defecto: singleton (sin `Scope.REQUEST`)

### 5. Delete User

**Responsabilidades:**

- Validar entrada
- Obtener entidad existente
- Soft delete (marcar como inactivo)
- Guardar cambios

```typescript
@Injectable({ scope: Scope.REQUEST })
export class DeleteUserUseCase {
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

**Patrones clave:**

- Uso de `RepositoryUtils.getEntityByFieldName` para obtener entidad (valida automáticamente que el campo existe)
- Soft delete: marcar `isActive = false` en lugar de eliminar físicamente
- Verificación de estado antes de actualizar

## 🔧 Utilidades (RepositoryUtils)

### Métodos Principales

#### 1. `getEntityByFieldName`

Busca una entidad por cualquier campo (por defecto `id`):

```typescript
const user = await RepositoryUtils.getEntityByFieldName({
  repository: userRepository,
  id, // o cualquier otro valor
  fieldName: 'id', // opcional, por defecto 'id'
  logger: this.logger,
});
```

**Características:**

- Valida automáticamente que el campo existe en la entidad
- Lanza `NotFoundException` si no se encuentra
- Campo por defecto: `id`

#### 2. `getEntitiesByFieldName`

Busca múltiples entidades por un campo:

```typescript
const users = await RepositoryUtils.getEntitiesByFieldName({
  repository: userRepository,
  ids: [1, 2, 3],
  fieldName: 'id',
  logger: this.logger,
});
```

**Características:**

- Valida que todas las entidades existan
- Lanza `NotFoundException` si alguna falta

#### 3. `checkConflictByFieldName`

Verifica conflictos de unicidad:

```typescript
await RepositoryUtils.checkConflictByFieldName({
  repository: userRepository,
  value: email,
  fieldName: 'email',
  logger: this.logger,
});
```

**Características:**

- Valida automáticamente que el campo existe
- Lanza `ConflictException` si encuentra un conflicto

#### 4. `applyActiveFilter`

Aplica filtro de registros activos:

```typescript
RepositoryUtils.applyActiveFilter({
  queryBuilder,
  alias: 'user',
  includeDeleted,
});
```

**Características:**

- Si `includeDeleted !== true`, filtra `isActive = true`
- Maneja `undefined` correctamente

#### 5. `applyPagination`

Aplica paginación al query builder:

```typescript
RepositoryUtils.applyPagination({
  queryBuilder,
  page: 1,
  limit: 10,
});
```

**Características:**

- Calcula automáticamente el offset basado en `page` y `limit`
- Si `limit > 0`, aplica `skip(offset)` y `take(limit)`
- Si `limit === 0`, aplica `take(0)` para retornar 0 resultados
- Valores por defecto: `page = 1`, `limit = 10`

#### 6. `applySorting`

Aplica ordenamiento al query builder con validación automática:

```typescript
RepositoryUtils.applySorting({
  queryBuilder,
  repository: userRepository,
  alias: 'user',
  sort: 'id',
  order: 'ASC',
});
```

**Características:**

- Valida automáticamente que el campo de ordenamiento existe en la entidad
- Aplica `orderBy` con el alias y campo validado
- Soporta ordenamiento `ASC` y `DESC`

#### 7. `applyFieldSelection`

Aplica selección de campos:

```typescript
RepositoryUtils.applyFieldSelection({
  queryBuilder,
  repository: userRepository,
  alias: 'user',
  fields, // opcional
});
```

**Características:**

- Valida que los campos existan en la entidad
- Siempre incluye el campo `id`
- Si no hay campos, selecciona toda la entidad

#### 8. `applySensitiveFields`

Aplica campos sensibles:

```typescript
RepositoryUtils.applySensitiveFields({
  queryBuilder,
  repository: userRepository,
  alias: 'user',
  sensitiveFields: ['password'],
});
```

**Características:**

- Valida que los campos sensibles existan
- Solo los agrega si son válidos

#### 9. `applyRelations`

Aplica relaciones:

```typescript
RepositoryUtils.applyRelations({
  queryBuilder,
  repository: userRepository,
  alias: 'user',
  relations: includeRelations, // opcional
});
```

**Características:**

- Valida que las relaciones existan en la entidad
- Usa `leftJoinAndSelect` para cada relación válida
- Maneja `undefined` correctamente

#### 10. `getEntityByQueryBuilder`

Ejecuta query builder y obtiene una entidad:

```typescript
const user = await RepositoryUtils.getEntityByQueryBuilder<User>({
  queryBuilder,
  logger: this.logger,
});
```

**Características:**

- Retorna `null` si no se encuentra (no lanza excepción)
- Maneja errores de base de datos

#### 11. `getEntitiesByQueryBuilder`

Ejecuta query builder y obtiene lista con conteo:

```typescript
const [users, total] = await RepositoryUtils.getEntitiesByQueryBuilder<User>({
  queryBuilder,
  logger: this.logger,
});
```

**Características:**

- Retorna tupla `[entities, total]`
- Útil para paginación

#### 12. `save`

Guarda entidad con manejo de errores:

```typescript
const savedUser = await RepositoryUtils.save({
  repository: userRepository,
  entity: user,
  operation: 'creating', // 'creating' | 'updating' | 'deleting'
  logger: this.logger,
});
```

**Características:**

- Maneja errores de base de datos
- Logging automático

#### 13. `validateEntitySortField`

Valida campo de ordenamiento:

```typescript
const validatedSortField = RepositoryUtils.validateEntitySortField(
  userRepository,
  sort,
);
```

**Características:**

- Valida que el campo existe en la entidad
- Retorna el campo validado o lanza excepción

## 📋 DTOs

### Estructura de DTOs

#### Create DTO

```typescript
export class CreateUserDto {
  @ApiProperty({ type: String })
  @IsString()
  name: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsEmail()
  email?: string;

  // ...
}
```

#### Get DTO

```typescript
export class GetUserDto {
  @ApiPropertyOptional({
    type: Number,
  })
  @IsOptional() // Optional for url path parameters
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiPropertyOptional({
    type: String,
  })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeDeleted?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeSensitiveFields?: boolean;

  @ApiPropertyOptional({
    enum: USER_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(USER_ENTITY_FIELDS_ENUM, { each: true })
  fields?: USER_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: USER_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(USER_ENTITY_INCLUDE_ENUM, { each: true })
  includeRelations?: USER_ENTITY_INCLUDE_ENUM[];
}
```

#### List DTO

```typescript
export class ListUsersDto extends CommonPaginationDto {
  @ApiPropertyOptional({
    type: Number,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @ApiPropertyOptional({
    enum: USER_ENTITY_ROLE_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(USER_ENTITY_ROLE_ENUM, { each: true })
  roles?: USER_ENTITY_ROLE_ENUM[];

  @ApiPropertyOptional({
    enum: USER_ENTITY_EXTENSION_ENUM,
    isArray: true,
    required: false,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(USER_ENTITY_EXTENSION_ENUM, { each: true })
  extensions?: USER_ENTITY_EXTENSION_ENUM[];

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeDeleted?: boolean;

  @ApiPropertyOptional({
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  includeSensitiveFields?: boolean;

  @ApiPropertyOptional({
    enum: USER_ENTITY_FIELDS_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(USER_ENTITY_FIELDS_ENUM, { each: true })
  fields?: USER_ENTITY_FIELDS_ENUM[];

  @ApiPropertyOptional({
    enum: USER_ENTITY_INCLUDE_ENUM,
    isArray: true,
  })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(USER_ENTITY_INCLUDE_ENUM, { each: true })
  includeRelations?: USER_ENTITY_INCLUDE_ENUM[];
}
```

#### Update DTO

```typescript
export class UpdateUserDto {
  @ApiProperty({
    type: Number,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  id?: number;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({
    enum: USER_ENTITY_ROLE_ENUM,
    required: false,
  })
  @IsOptional()
  @IsEnum(USER_ENTITY_ROLE_ENUM)
  role?: USER_ENTITY_ROLE_ENUM;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiProperty({
    type: String,
    required: false,
  })
  @IsOptional()
  @IsString()
  password?: string;

  @ApiProperty({
    type: Boolean,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({
    enum: USER_ENTITY_EXTENSION_ENUM,
    required: false,
  })
  @IsOptional()
  @IsEnum(USER_ENTITY_EXTENSION_ENUM)
  extension?: USER_ENTITY_EXTENSION_ENUM;
}
```

**Convenciones:**

- Uso de `@ApiProperty` y `@ApiPropertyOptional` para Swagger
- Validaciones con `class-validator`
- Transformaciones con `class-transformer` y `ClassTransformerUtils`
- Herencia de `CommonPaginationDto` para listados

## 🎮 Controllers

### Estructura de Controllers

**Patrón de Imports:**

```typescript
// 1. NestJS core
import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';

// 2. Constantes
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';

// 3. Decoradores compartidos
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

// 4. DTOs compartidos
import { CommonSingleResponseDto, CommonListResponseDto, CommonDeleteResponseDto } from 'src/shared/common/dto';

// 5. Entidades (rutas relativas)
import { User } from '../../entities/user.entity';

// 6. Imports locales (rutas relativas)
import { CreateUserDto } from './create-user.dto';
import { CreateUserUseCase } from './create-user.use-case';
```

**Ejemplo de Create Controller:**

```typescript
import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { User } from '../../entities/user.entity';
import { CreateUserDto } from './create-user.dto';
import { CreateUserUseCase } from './create-user.use-case';

@SwaggerDecorator('Core - Users')
@Controller()
export class CreateUserController {
  constructor(private readonly createUserUseCase: CreateUserUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('users')
  @Version('1')
  @ApiOperation({
    summary: 'Create a new user',
  })
  async createUser(
    @Body() createUserDto: CreateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    return await this.createUserUseCase.execute(createUserDto);
  }
}
```

**Ejemplo de Get Controller:**

```typescript
import {
  Controller,
  Get,
  Param,
  Query,
  Request,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { User } from '../../entities/user.entity';
import { GetUserDto } from './get-user.dto';
import { GetUserUseCase } from './get-user.use-case';

@SwaggerDecorator('Core - Users')
@Controller()
export class GetUserController {
  constructor(private readonly getUserUseCase: GetUserUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('users/me')
  @Version('1')
  @ApiOperation({
    summary: 'Get user me',
  })
  async getUserMe(
    @Request() req: any,
    @Query() getUserDto: GetUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    getUserDto.id = req.user.id;
    return await this.getUserUseCase.execute(getUserDto);
  }

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('users/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get user by ID',
  })
  async getUserById(
    @Param('id') id: number,
    @Query() getUserDto: GetUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    getUserDto.id = Number(id);
    return await this.getUserUseCase.execute(getUserDto);
  }
}
```

**Ejemplo de List Controller:**

```typescript
import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { User } from '../../entities/user.entity';
import { ListUsersDto } from './list-users.dto';
import { ListUsersUseCase } from './list-users.use-case';

@SwaggerDecorator('Core - Users')
@Controller()
export class ListUsersController {
  constructor(private readonly listUsersUseCase: ListUsersUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('users')
  @Version('1')
  @ApiOperation({
    summary: 'List users',
  })
  async listUsers(
    @Query() listUsersDto: ListUsersDto,
  ): Promise<CommonListResponseDto<User>> {
    return await this.listUsersUseCase.execute(listUsersDto);
  }
}
```

**Ejemplo de Update Controller:**

```typescript
import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { User } from '../../entities/user.entity';
import { UpdateUserDto } from './update-user.dto';
import { UpdateUserUseCase } from './update-user.use-case';

@SwaggerDecorator('Core - Users')
@Controller()
export class UpdateUserController {
  constructor(private readonly updateUserUseCase: UpdateUserUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('users/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update user by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateUserById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    updateUserDto.id = id;
    return await this.updateUserUseCase.execute(updateUserDto);
  }
}
```

**Ejemplo de Delete Controller:**

```typescript
import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteUserDto } from './delete-user.dto';
import { DeleteUserUseCase } from './delete-user.use-case';

@SwaggerDecorator('Core - Users')
@Controller()
export class DeleteUserController {
  constructor(private readonly deleteUserUseCase: DeleteUserUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('users/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete user by ID',
  })
  @HttpCode(HttpStatus.OK)
  async deleteUserById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteUserDto: DeleteUserDto = { id };
    return await this.deleteUserUseCase.execute(deleteUserDto);
  }
}
```

**Convenciones:**

- **Imports organizados**: NestJS core → Constantes → Decoradores → DTOs compartidos → Entidades (relativas) → Locales (relativas)
- **Tipado de respuestas**: 
  - `Promise<CommonSingleResponseDto<Entity>>` para create, get, update
  - `Promise<CommonListResponseDto<Entity>>` para list
  - `Promise<CommonDeleteResponseDto>` para delete
- Decorador `@SwaggerDecorator` para agrupar endpoints en Swagger
- Decorador `@Roles` para autorización
- Decorador `@Version('1')` para versionado de API (sin prefijo `v1/` en rutas)
- Decorador `@ApiOperation` con summary descriptivo
- Decorador `@HttpCode(HttpStatus.OK)` en PUT y DELETE (no usar números literales)
- Extracción de parámetros y delegación al use case
- Conversión de tipos cuando es necesario
- Uso de `ParseIntPipe` para validar parámetros numéricos en rutas
- Rutas sin prefijo `v1/` (el versionado se maneja con `@Version('1')`)

## ✅ Mejores Prácticas

### 1. Estructura de Use Cases

Sigue este orden en cada use case:

```typescript
async execute(dto: Dto): Promise<Response> {
  // 1. INPUT DESTRUCTURING
  const { field1, field2 } = dto;

  // 2. INPUT VALIDATION
  if (!field1) {
    throw new BadRequestException('...');
  }

  // 3. REPOSITORY
  const repository: Repository<Entity> =
    await this.repositoryService.getRepository(Entity);

  // 4. BUSINESS LOGIC
  // - Validaciones de negocio
  // - Transformaciones
  // - Operaciones

  // 5. QUERY BUILDING (si aplica)
  const queryBuilder = repository.createQueryBuilder('alias');
  // ... aplicar utilidades

  // 6. QUERY EXECUTION (si aplica)
  const result = await RepositoryUtils.getEntityByQueryBuilder<Entity>({
    queryBuilder,
    logger: this.logger,
  });

  // 7. RESPONSE
  return { data: result };
}
```

### 2. Manejo de Errores

- **BadRequestException**: Validación de entrada incorrecta
- **NotFoundException**: Recurso no encontrado
- **ConflictException**: Conflicto de unicidad
- **InternalServerErrorException**: Errores inesperados (manejados por `RepositoryUtils`)

### 3. Validaciones

- **Entrada**: Validar en el use case antes de operaciones costosas
- **Campos**: Usar `RepositoryUtils` para validar que campos/relaciones existen
- **Negocio**: Validar reglas de negocio específicas

### 4. Logging

- Usar `this.logger` para operaciones importantes
- `RepositoryUtils` maneja logging automático de errores de base de datos

### 5. Imports

**Orden preferido:**

```typescript
// 1. NestJS core
import { Injectable, Scope } from '@nestjs/common';

// 2. Librerías externas
import { Repository } from 'typeorm';

// 3. Módulos compartidos
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';

// 4. Módulos locales (relativos)
import { User } from '../../entities/user.entity';
import { GetUserDto } from './get-user.dto';
```

### 6. Scope de Inyección

- **Por defecto**: `Scope.REQUEST` (una instancia por request)
- **Singleton**: Solo si es necesario compartir estado entre requests (ej: `UpdateUserUseCase` usa singleton para reutilizar `GetUserUseCase`)

### 7. Soft Delete

- Usar `isActive: boolean` en lugar de eliminar físicamente
- Filtrar con `RepositoryUtils.applyActiveFilter`
- Verificar estado antes de actualizar en update/delete

### 8. Datos Sensibles

- Marcar campos sensibles con `select: false` en la entidad
- Usar `RepositoryUtils.applySensitiveFields` solo cuando sea necesario
- Eliminar de la respuesta después de operaciones (ej: `delete savedUser.password`)

## 🎯 Checklist para Nuevos Features

Al crear un nuevo feature, asegúrate de:

- [ ] Estructura de carpetas: `entities/`, `use-cases/`, `*.module.ts`
- [ ] Entidad con secciones claras (PRIMARY COLUMNS, RELATIONS, PROPERTIES)
- [ ] Use cases con estructura estándar (INPUT, VALIDATION, REPOSITORY, LOGIC, RESPONSE)
- [ ] DTOs con validaciones y transformaciones apropiadas
- [ ] Controllers con decoradores de Swagger, Roles y Version
- [ ] Módulo con imports, controllers, providers y exports
- [ ] Uso de `RepositoryUtils` para operaciones de base de datos
- [ ] Manejo de errores apropiado
- [ ] Logging en operaciones importantes
- [ ] Soft delete si aplica
- [ ] Manejo de datos sensibles si aplica

## 📚 Referencias

- **RepositoryUtils**: `src/shared/common/utils/repository.util.ts`
- **ValidationUtils**: `src/shared/validation/utils/validation.util.ts`
- **ClassTransformerUtils**: `src/shared/common/utils/class-transformer.utils.ts`
- **Common DTOs**: `src/shared/common/dto/`

---

**Última actualización**: Basado en el feature Users del proyecto OSAccess2 Service.
