# Convenciones de Nombres - OS Access 2

## Regla de Oro

- **Inglés** para todo el código
- **kebab-case** para archivos y carpetas
- **PascalCase** para clases y tipos
- **camelCase** para variables/funciones/propiedades
- **SCREAMING_SNAKE_CASE** para constantes y env vars
- **Plural** para recursos (users, companies)

## Estructura de Carpetas

### Carpetas de Features (plural)

- `users`, `companies`, `tenants`

### Capas

- `modules/core/<feature>/...` (dominio)
- `modules/extension/<feature>/...` (HTTP, auth, etc.)
- `infra/typeorm/<feature>/...` (si separas infraestructura)

### Carpetas Internas por Feature

- `entities/`
- `use-cases/`

### Ejemplo

```
modules/
  core/
    users/
      entities/
      use-cases/
        post-user/
        put-user/
        ...
      users.module.ts
```

## Estructura Completa del Proyecto

**Prefiere nombrar los casos de uso según la intención de negocio:**  
Utiliza nombres como _create_, _update_, _delete_, _restore_, _get_ o _list_ en vez de verbos HTTP (_post_, _put_, _get_).

**Ventajas de este enfoque:**

- **Agnóstico al transporte:** El use-case funciona igual sin importar si lo ejecuta un endpoint HTTP, una tarea cron, una cola, etc.
- **Reusabilidad:** Un mismo CreateUserUseCase puede ser usado por REST, CLI y otros contextos.
- **Claridad semántica:** "create" expresa la acción del negocio, mientras que "post" solo denota el método HTTP asociado.

**Ejemplo de estructura recomendada:**

```
create-user/
  create-user.use-case.ts
  create-user.dto.ts
  create-user.controller.ts

get-user/
  get-user.use-case.ts
  get-user.dto.ts
  get-user.controller.ts

list-users/
  list-users.use-case.ts
  list-users.dto.ts
  list-users.controller.ts

update-user/
  update-user.use-case.ts
  update-user.dto.ts
  update-user.controller.ts

delete-user/
  delete-user.use-case.ts
  delete-user.dto.ts
  delete-user.controller.ts

restore-user/
  restore-user.use-case.ts
  restore-user.dto.ts
  restore-user.controller.ts
```

### Tree Completo según Naming Rules

```
src/
├── config/
│   ├── index.ts
│   ├── database.config.ts
│   ├── env.validation.ts
│   └── config.module.ts
│
├── lib/
│   ├── constants/
│   │   ├── enum.constant.ts
│   │   ├── time-zones.constant.ts
│   │   └── countries.ts
│   │
│   └── utils/
│       ├── class-transformer/
│       │   └── class-transformer.utils.ts
│       ├── cryptography/
│       │   ├── aes-node-encryptor.ts
│       │   └── omnitec-encryptor.ts
│       └── swagger/
│           └── swagger.decorator.ts
│
├── modules/
│   ├── core/                           # Capa de dominio (singular)
│   │   ├── users/                      # Feature plural
│   │   │   ├── entities/
│   │   │   │   └── user.entity.ts
│   │   │   ├── use-cases/
│   │   │   │   ├── post-user/
│   │   │   │   │   ├── post-user.use-case.ts
│   │   │   │   │   ├── post-user.dto.ts
│   │   │   │   │   └── post-user.controller.ts
│   │   │   │   ├── get-user/
│   │   │   │   │   ├── get-user.use-case.ts
│   │   │   │   │   ├── get-user.dto.ts
│   │   │   │   │   └── get-user.controller.ts
│   │   │   │   ├── get-user-list/
│   │   │   │   │   ├── get-user-list.use-case.ts
│   │   │   │   │   ├── get-user-list.dto.ts
│   │   │   │   │   └── get-user-list.controller.ts
│   │   │   │   ├── put-user/
│   │   │   │   │   ├── put-user.use-case.ts
│   │   │   │   │   ├── put-user.dto.ts
│   │   │   │   │   └── put-user.controller.ts
│   │   │   │   ├── delete-user/
│   │   │   │   │   ├── delete-user.use-case.ts
│   │   │   │   │   ├── delete-user.dto.ts
│   │   │   │   │   └── delete-user.controller.ts
│   │   │   │   └── post-user-restore/
│   │   │   │       ├── post-user-restore.use-case.ts
│   │   │   │       ├── post-user-restore.dto.ts
│   │   │   │       └── post-user-restore.controller.ts
│   │   │   └── users.module.ts
│   │   │
│   │   ├── companies/                  # Feature plural
│   │   │   ├── entities/
│   │   │   │   └── company.entity.ts
│   │   │   ├── use-cases/
│   │   │   │   ├── post-company/
│   │   │   │   │   ├── post-company.use-case.ts
│   │   │   │   │   ├── post-company.dto.ts
│   │   │   │   │   └── post-company.controller.ts
│   │   │   │   ├── get-company/
│   │   │   │   │   ├── get-company.use-case.ts
│   │   │   │   │   ├── get-company.dto.ts
│   │   │   │   │   └── get-company.controller.ts
│   │   │   │   ├── get-company-list/
│   │   │   │   │   ├── get-company-list.use-case.ts
│   │   │   │   │   ├── get-company-list.dto.ts
│   │   │   │   │   └── get-company-list.controller.ts
│   │   │   │   ├── put-company/
│   │   │   │   │   ├── put-company.use-case.ts
│   │   │   │   │   ├── put-company.dto.ts
│   │   │   │   │   └── put-company.controller.ts
│   │   │   │   ├── delete-company/
│   │   │   │   │   ├── delete-company.use-case.ts
│   │   │   │   │   ├── delete-company.dto.ts
│   │   │   │   │   └── delete-company.controller.ts
│   │   │   │   └── post-company-restore/
│   │   │   │       ├── post-company-restore.use-case.ts
│   │   │   │       ├── post-company-restore.dto.ts
│   │   │   │       └── post-company-restore.controller.ts
│   │   │   └── companies.module.ts
│   │   │
│   │   ├── tenants/                    # Feature plural
│   │   │   ├── entities/
│   │   │   │   └── tenant.entity.ts
│   │   │   ├── use-cases/
│   │   │   │   ├── post-tenant/
│   │   │   │   │   ├── post-tenant.use-case.ts
│   │   │   │   │   ├── post-tenant.dto.ts
│   │   │   │   │   └── post-tenant.controller.ts
│   │   │   │   ├── get-tenant/
│   │   │   │   │   ├── get-tenant.use-case.ts
│   │   │   │   │   ├── get-tenant.dto.ts
│   │   │   │   │   └── get-tenant.controller.ts
│   │   │   │   ├── get-tenant-list/
│   │   │   │   │   ├── get-tenant-list.use-case.ts
│   │   │   │   │   ├── get-tenant-list.dto.ts
│   │   │   │   │   └── get-tenant-list.controller.ts
│   │   │   │   ├── put-tenant/
│   │   │   │   │   ├── put-tenant.use-case.ts
│   │   │   │   │   ├── put-tenant.dto.ts
│   │   │   │   │   └── put-tenant.controller.ts
│   │   │   │   ├── put-tenant-approved/
│   │   │   │   │   ├── put-tenant-approved.use-case.ts
│   │   │   │   │   ├── put-tenant-approved.dto.ts
│   │   │   │   │   └── put-tenant-approved.controller.ts
│   │   │   │   ├── put-tenant-initialize-step-database/
│   │   │   │   │   ├── put-tenant-initialize-step-database.use-case.ts
│   │   │   │   │   ├── put-tenant-initialize-step-database.dto.ts
│   │   │   │   │   └── put-tenant-initialize-step-database.controller.ts
│   │   │   │   ├── put-tenant-initialize-step-omnilock/
│   │   │   │   │   ├── put-tenant-initialize-step-omnilock.use-case.ts
│   │   │   │   │   ├── put-tenant-initialize-step-omnilock.dto.ts
│   │   │   │   │   └── put-tenant-initialize-step-omnilock.controller.ts
│   │   │   │   ├── put-tenant-initialize-step-osaccess/
│   │   │   │   │   ├── post-tenant-initialize-step-3.use-case.ts
│   │   │   │   │   ├── post-tenant-initialize-step-3.dto.ts
│   │   │   │   │   └── post-tenant-initialize-step-3.controller.ts
│   │   │   │   ├── delete-tenant/
│   │   │   │   │   ├── delete-tenant.use-case.ts
│   │   │   │   │   ├── delete-tenant.dto.ts
│   │   │   │   │   └── delete-tenant.controller.ts
│   │   │   │   └── post-tenant-restore/
│   │   │   │       ├── post-tenant-restore.use-case.ts
│   │   │   │       ├── post-tenant-restore.dto.ts
│   │   │   │       └── post-tenant-restore.controller.ts
│   │   │   └── tenants.module.ts
│   │   │
│   │   ├── distributors/               # Feature plural
│   │   │   ├── entities/
│   │   │   │   └── distributor.entity.ts
│   │   │   ├── use-cases/
│   │   │   │   ├── post-distributor/
│   │   │   │   │   ├── post-distributor.use-case.ts
│   │   │   │   │   ├── post-distributor.dto.ts
│   │   │   │   │   └── post-distributor.controller.ts
│   │   │   │   ├── get-distributor/
│   │   │   │   │   ├── get-distributor.use-case.ts
│   │   │   │   │   ├── get-distributor.dto.ts
│   │   │   │   │   └── get-distributor.controller.ts
│   │   │   │   ├── get-distributor-list/
│   │   │   │   │   ├── get-distributor-list.use-case.ts
│   │   │   │   │   ├── get-distributor-list.dto.ts
│   │   │   │   │   └── get-distributor-list.controller.ts
│   │   │   │   ├── put-distributor/
│   │   │   │   │   ├── put-distributor.use-case.ts
│   │   │   │   │   ├── put-distributor.dto.ts
│   │   │   │   │   └── put-distributor.controller.ts
│   │   │   │   ├── delete-distributor/
│   │   │   │   │   ├── delete-distributor.use-case.ts
│   │   │   │   │   ├── delete-distributor.dto.ts
│   │   │   │   │   └── delete-distributor.controller.ts
│   │   │   │   └── post-distributor-restore/
│   │   │   │       ├── post-distributor-restore.use-case.ts
│   │   │   │       ├── post-distributor-restore.dto.ts
│   │   │   │       └── post-distributor-restore.controller.ts
│   │   │   └── distributors.module.ts
│   │   │
│   │   ├── clusters/                   # Feature plural
│   │   │   ├── entities/
│   │   │   │   └── cluster.entity.ts
│   │   │   ├── use-cases/
│   │   │   │   ├── post-cluster/
│   │   │   │   │   ├── post-cluster.use-case.ts
│   │   │   │   │   ├── post-cluster.dto.ts
│   │   │   │   │   └── post-cluster.controller.ts
│   │   │   │   ├── get-cluster/
│   │   │   │   │   ├── get-cluster.use-case.ts
│   │   │   │   │   ├── get-cluster.dto.ts
│   │   │   │   │   └── get-cluster.controller.ts
│   │   │   │   ├── get-cluster-list/
│   │   │   │   │   ├── get-cluster-list.use-case.ts
│   │   │   │   │   ├── get-cluster-list.dto.ts
│   │   │   │   │   └── get-cluster-list.controller.ts
│   │   │   │   ├── put-cluster/
│   │   │   │   │   ├── put-cluster.use-case.ts
│   │   │   │   │   ├── put-cluster.dto.ts
│   │   │   │   │   └── put-cluster.controller.ts
│   │   │   │   ├── delete-cluster/
│   │   │   │   │   ├── delete-cluster.use-case.ts
│   │   │   │   │   ├── delete-cluster.dto.ts
│   │   │   │   │   └── delete-cluster.controller.ts
│   │   │   │   └── post-cluster-restore/
│   │   │   │       ├── post-cluster-restore.use-case.ts
│   │   │   │       ├── post-cluster-restore.dto.ts
│   │   │   │       └── post-cluster-restore.controller.ts
│   │   │   └── clusters.module.ts
│   │   │
│   │   ├── upkey-users/                # Feature plural
│   │   │   ├── entities/
│   │   │   │   └── upkey-user.entity.ts
│   │   │   ├── use-cases/
│   │   │   │   ├── post-upkey-user/
│   │   │   │   │   ├── post-upkey-user.use-case.ts
│   │   │   │   │   ├── post-upkey-user.dto.ts
│   │   │   │   │   └── post-upkey-user.controller.ts
│   │   │   │   ├── get-upkey-user/
│   │   │   │   │   ├── get-upkey-user.use-case.ts
│   │   │   │   │   ├── get-upkey-user.dto.ts
│   │   │   │   │   └── get-upkey-user.controller.ts
│   │   │   │   ├── get-upkey-user-list/
│   │   │   │   │   ├── get-upkey-user-list.use-case.ts
│   │   │   │   │   ├── get-upkey-user-list.dto.ts
│   │   │   │   │   └── get-upkey-user-list.controller.ts
│   │   │   │   ├── put-upkey-user/
│   │   │   │   │   ├── put-upkey-user.use-case.ts
│   │   │   │   │   ├── put-upkey-user.dto.ts
│   │   │   │   │   └── put-upkey-user.controller.ts
│   │   │   │   ├── delete-upkey-user/
│   │   │   │   │   ├── delete-upkey-user.use-case.ts
│   │   │   │   │   ├── delete-upkey-user.dto.ts
│   │   │   │   │   └── delete-upkey-user.controller.ts
│   │   │   │   └── post-upkey-user-restore/
│   │   │   │       ├── post-upkey-user-restore.use-case.ts
│   │   │   │       ├── post-upkey-user-restore.dto.ts
│   │   │   │       └── post-upkey-user-restore.controller.ts
│   │   │   └── upkey-users.module.ts
│   │   │
│   │   ├── logs/                       # Feature plural
│   │   │   ├── entities/
│   │   │   │   └── log.entity.ts
│   │   │   ├── use-cases/
│   │   │   │   ├── post-log/
│   │   │   │   │   ├── post-log.use-case.ts
│   │   │   │   │   └── post-log.dto.ts
│   │   │   │   └── console-logger/
│   │   │   │       └── console-logger.use-case.ts
│   │   │   ├── interceptors/
│   │   │   │   └── log.interceptor.ts
│   │   │   ├── filters/
│   │   │   │   └── log.exception-filter.ts
│   │   │   └── logs.module.ts
│   │   │
│   │   └── common/                     # Utilidades compartidas
│   │       └── dto-extend/
│   │           └── common-pagination.dto.ts
│   │
│   ├── extension/                      # Capa de extensión (singular)
│   │   ├── auth/                       # Feature
│   │   │   ├── commands/
│   │   │   │   ├── post-login/
│   │   │   │   │   ├── post-login.use-case.ts
│   │   │   │   │   ├── post-login.dto.ts
│   │   │   │   │   └── post-login.controller.ts
│   │   │   │   └── post-validate-user/
│   │   │   │       ├── post-validate-user.use-case.ts
│   │   │   │       └── post-validate-user.dto.ts
│   │   │   ├── dtos/
│   │   │   │   └── auth-payload.dto.ts
│   │   │   ├── guards/
│   │   │   │   └── jwt-auth.guard.ts
│   │   │   ├── strategies/
│   │   │   │   └── jwt.strategy.ts
│   │   │   └── auth.module.ts
│   │   │
│   │   ├── root/                       # Feature
│   │   │   ├── commands/
│   │   │   │   └── post-root-user/
│   │   │   │       ├── post-root-user.use-case.ts
│   │   │   │       ├── post-root-user.dto.ts
│   │   │   │       └── post-root-user.controller.ts
│   │   │   └── root.module.ts
│   │   │
│   │   ├── utils/                      # Feature
│   │   │   ├── queries/
│   │   │   │   └── get-util-url-health-check/
│   │   │   │       ├── get-util-url-health-check.use-case.ts
│   │   │   │       ├── get-util-url-health-check.dto.ts
│   │   │   │       └── get-util-url-health-check.controller.ts
│   │   │   └── extension-utils.module.ts
│   │   │
│   │   └── extension.module.ts
│   │
│   ├── integration/                    # Capa de integración (singular)
│   │   ├── omnilock/                   # Feature
│   │   │   ├── signin/
│   │   │   │   ├── queries/
│   │   │   │   │   └── get-omnilock-signin-token/
│   │   │   │   │       ├── get-omnilock-signin-token.use-case.ts
│   │   │   │   │       ├── get-omnilock-signin-token.dto.ts
│   │   │   │   │       └── get-omnilock-signin-token.controller.ts
│   │   │   │   └── omnilock-signin.module.ts
│   │   │   ├── users/                  # Feature plural
│   │   │   │   ├── commands/
│   │   │   │   │   └── post-omnilock-user-register/
│   │   │   │   │       ├── post-omnilock-user-register.use-case.ts
│   │   │   │   │       ├── post-omnilock-user-register.dto.ts
│   │   │   │   │       └── post-omnilock-user-register.controller.ts
│   │   │   │   └── omnilock-users.module.ts
│   │   │   └── omnilock.module.ts
│   │   │
│   │   ├── osaccess/                   # Feature
│   │   │   ├── common/
│   │   │   │   └── osaccess-error-response.handler.ts
│   │   │   ├── core/
│   │   │   │   ├── tenants/            # Feature plural
│   │   │   │   │   └── osaccess-core-tenants.module.ts
│   │   │   │   └── osaccess-core.module.ts
│   │   │   ├── extension/
│   │   │   │   ├── root/
│   │   │   │   │   ├── commands/
│   │   │   │   │   │   └── post-osaccess-root-tenant-initialize/
│   │   │   │   │   │       ├── post-osaccess-root-tenant-initialize.use-case.ts
│   │   │   │   │   │       ├── post-osaccess-root-tenant-initialize.dto.ts
│   │   │   │   │   │       └── post-osaccess-root-tenant-initialize.controller.ts
│   │   │   │   │   └── osaccess-extension-root.module.ts
│   │   │   │   └── osaccess-extension.module.ts
│   │   │   └── osaccess.module.ts
│   │   │
│   │   ├── postgresql/                 # Feature
│   │   │   ├── commands/
│   │   │   │   └── post-database/
│   │   │   │       ├── post-postgresql-database.use-case.ts
│   │   │   │       ├── post-postgresql-database.dto.ts
│   │   │   │       └── post-postgresql-database.controller.ts
│   │   │   └── database.module.ts
│   │   │
│   │   └── integration.module.ts
│   │
│   └── middleware/                      # Capa de middleware (singular)
│       └── request.middleware.ts
│
├── types/
│   └── express.d.ts
│
├── app.module.ts
└── main.ts
```

### Principales Cambios Necesarios

#### 1. Carpetas de features deben ser PLURALES:

- `user` → `users`
- `company` → `companies`
- `tenant` → `tenants`
- `distributor` → `distributors`
- `cluster` → `clusters`
- `upkey-user` → `upkey-users`

#### 2. Archivos de módulos deben seguir kebab-case:

- `tentant.module.ts` → `tenants.module.ts` (y corregir typo)
- `distributor.module.ts` → `distributors.module.ts`
- `cluster.module.ts` → `clusters.module.ts`

#### 3. Estructura de use-cases por operación:

- Cada operación (post, get, put, delete, recover) debe tener su propia carpeta
- Dentro de cada carpeta: `.use-case.ts`, `.dto.ts`, `.controller.ts`

#### 4. Convenciones de naming:

- **Archivos**: kebab-case (`post-user.use-case.ts`)
- **Clases**: PascalCase (`PostUserUseCase`)
- **Variables**: camelCase (`userService`)
- **Constantes**: SCREAMING_SNAKE_CASE (`DEFAULT_PAGE_SIZE`)

### Ejemplo Completo de Feature: `clusters`

```
src/modules/core/clusters/
├── entities/
│   └── cluster.entity.ts                    # Entidad principal
│
├── use-cases/
│   ├── post-cluster/                        # Crear cluster
│   │   ├── post-cluster.use-case.ts         # Lógica de negocio
│   │   ├── post-cluster.dto.ts              # Validación de entrada
│   │   └── post-cluster.controller.ts       # Endpoint dev/test
│   │
│   ├── get-cluster/                         # Obtener cluster por ID
│   │   ├── get-cluster.use-case.ts
│   │   ├── get-cluster.dto.ts
│   │   └── get-cluster.controller.ts
│   │
│   ├── get-cluster-list/                    # Listar clusters
│   │   ├── get-cluster-list.use-case.ts
│   │   ├── get-cluster-list.dto.ts
│   │   └── get-cluster-list.controller.ts
│   │
│   ├── put-cluster/                         # Actualizar cluster
│   │   ├── put-cluster.use-case.ts
│   │   ├── put-cluster.dto.ts
│   │   └── put-cluster.controller.ts
│   │
│   ├── delete-cluster/                      # Soft delete cluster
│   │   ├── delete-cluster.use-case.ts
│   │   ├── delete-cluster.dto.ts
│   │   └── delete-cluster.controller.ts
│   │
│   └── post-cluster-restore/                # Restaurar cluster eliminado
│       ├── post-cluster-restore.use-case.ts
│       ├── post-cluster-restore.dto.ts
│       └── post-cluster-restore.controller.ts
│
└── clusters.module.ts                       # Módulo NestJS
```

#### Estructura de Archivos por Use Case:

**post-cluster.use-case.ts:**

```typescript
@Injectable()
export class PostClusterUseCase {
  constructor(
    @InjectRepository(Cluster)
    private readonly clusterRepository: Repository<Cluster>,
    private readonly getUserUseCase: GetUserUseCase,
  ) {}

  async execute(postClusterDto: PostClusterDto): Promise<{ data: Cluster }> {
    // Lógica de negocio para crear cluster
    const cluster = this.clusterRepository.create(postClusterDto);
    return { data: await this.clusterRepository.save(cluster) };
  }
}
```

**post-cluster.dto.ts:**

```typescript
export class PostClusterDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsUrl()
  osaccessServiceUrl: string;

  @IsUrl()
  osaccessWebUrl: string;

  @IsUrl()
  omnilockServiceUrl: string;

  @IsUUID()
  createdByUserId: string;
}
```

**post-cluster.controller.ts:**

```typescript
@Controller('dev/v1/clusters')
@ApiTags('Clusters')
export class PostClusterController {
  constructor(private readonly postClusterUseCase: PostClusterUseCase) {}

  @Post()
  @ApiOperation({ summary: 'Create cluster' })
  @ApiBody({ type: PostClusterDto })
  async create(@Body() postClusterDto: PostClusterDto) {
    return this.postClusterUseCase.execute(postClusterDto);
  }
}
```

**clusters.module.ts:**

```typescript
@Module({
  imports: [TypeOrmModule.forFeature([Cluster])],
  controllers: [
    PostClusterController,
    GetClusterController,
    GetClusterListController,
    PutClusterController,
    DeleteClusterController,
    PostClusterRestoreController,
  ],
  providers: [
    PostClusterUseCase,
    GetClusterUseCase,
    GetClusterListUseCase,
    PutClusterUseCase,
    DeleteClusterUseCase,
    PostClusterRestoreUseCase,
  ],
  exports: [
    PostClusterUseCase,
    GetClusterUseCase,
    GetClusterListUseCase,
    PutClusterUseCase,
    DeleteClusterUseCase,
    PostClusterRestoreUseCase,
  ],
})
export class ClustersModule {}
```

## Archivos

### General: kebab-case

| Tipo        | Convención | Ejemplo                                             |
| ----------- | ---------- | --------------------------------------------------- |
| Módulo      | kebab-case | `users.module.ts`                                   |
| Entidad     | kebab-case | `user.entity.ts`                                    |
| Controlador | kebab-case | `users.controller.ts` o `post-user.controller.ts`   |
| DTO         | kebab-case | `create-user.dto.ts`, `get-user-list.dto.ts`        |
| Use case    | kebab-case | `post-user.use-case.ts`, `recover-user.use-case.ts` |

### Otros Archivos

- **Guard/Pipe/Filter/Interceptor**: `roles.guard.ts`, `validation.pipe.ts`, `http-exception.filter.ts`, `transform.interceptor.ts`
- **Config**: `config.module.ts`, `env.validation.ts`, `database.config.ts`
- **Repository**: `users.repository.ts` (+ token)
- **Implementación TypeORM**: `users.typeorm.repository.ts`
- **Swagger helper**: `swagger.decorator.ts`
- **Constantes**: `enum.constant.ts`, `time-zones.constant.ts`
- **Migrations**: `YYYYMMDDHHMMSS-name.migration.ts`
- **Seeds**: `seed.service.ts`, `seed.module.ts`

## Clases, Tipos y Funciones

### Clases (PascalCase)

- `UsersModule`, `User`, `PostUserUseCase`, `UsersController`

### Interfaces (PascalCase)

- `UsersRepository` (mejor sin prefijo I)

### Tipos Utilitarios

- `UserPayload`, `PaginationMeta`

### Enums

```typescript
export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
}
```

### Funciones/Métodos (camelCase)

- `createUser()`, `normalizeEmail()`

## Variables y Propiedades

### camelCase

- `userService`, `passwordHash`, `createdAt`

### Booleans con Prefijos

- `isActive`, `hasPermissions`, `shouldReload`

### Readonly

- `readonly limit: number`

## Constantes y ENV

### Constantes (SCREAMING_SNAKE_CASE)

- `DEFAULT_PAGE_SIZE`, `MAX_PAGE_SIZE`

### Variables de Entorno (SCREAMING_SNAKE_CASE)

- `NODE_ENV`, `PORT`, `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`

### Claves de Config (objeto)

- `databaseUrl`, `jwtSecret` (camelCase)

## DTOs

### Entrada

- `create-user.dto.ts`, `put-user.dto.ts`, `get-user-list.dto.ts`

### Salida

- `user.response.ts` (si usas response DTO)

### Propiedades

- Espejo del contrato externo (camelCase)
- Validadores: `@IsEmail()`, `@MaxLength(120)`, etc.

## Use Cases

### Carpeta por Operación

- `post-user/`, `get-user/`, `get-user-list/`, `put-user/`, `delete-user/`, `post-user-restore/`

### Archivos Dentro

- `post-user.use-case.ts`
- `post-user.dto.ts` (si difiere del DTO compartido)
- `post-user.controller.ts` (dev/test)

## Controllers

### Dev/Test (por use case)

- Prefijo `dev/v1/<resource>` → `post-user.controller.ts`

### API Pública (si centralizas)

- `users.controller.ts` con métodos por operación
- Decoradores: `@Controller('v1/users')`
- Métodos: `@Post()`, `@Put(':id')`, `@Delete(':id')`, `@Get()`, `@Get(':id')`

## Módulos Nest

### Nombre (PascalCase + Module)

- `UsersModule`

### Archivo

- `users.module.ts`

### Exports

- Exporta use-cases y TypeOrmModule si otras capas lo requieren

## Repositorios

### Sin Interfaces (caso actual)

```typescript
@InjectRepository(User)
private repo: Repository<User>
```

### Nombres de Métodos

- Verbo + sustantivo + contexto
- `findByEmail()`, `emailExists()`, `softDelete()`, `restore()`

### Con Interfaces (opcional)

- `users.repository.ts` con token `USERS_REPOSITORY`

## Entidades TypeORM

### Archivo

- `user.entity.ts`

### Nombre de Clase

- `User`

### Tabla (plural snake_case)

```typescript
@Entity({ name: 'users' })
```

### Columnas

- Snake_case en DB (naming strategy)
- Propiedades TS en camelCase: `email`, `passwordHash`, `createdAt`, `deletedAt`

### Índices/Unique

```typescript
@Index(), @Unique(['email'])
```

### Select Sensitivo

```typescript
@Column({ select: false })
```

## Base de Datos

### Tablas (plural snake_case)

- `users`, `companies`, `project_memberships`

### Columnas (snake_case)

- `created_at`, `updated_at`, `deleted_at`

### Foreign Keys (snake_case)

- `user_id`, `project_id`

### Índices

- `idx_<table>_<column>` → `idx_users_email`

### Constraints

- **Unique**: `uq_<table>_<column>` → `uq_users_email`
- **FK**: `fk_<table>_<column>__<ref_table>_<ref_column>` → `fk_projects_owner_id__users_id`

> **Nota**: Configura una naming strategy snake_case para evitar inconsistencias.

## Rutas REST

### Base Plural

- `/v1/users`

### Operaciones Estándar

- `POST /users`
- `GET /users`
- `GET /users/:id`
- `PUT /users/:id`
- `DELETE /users/:id` (soft delete)
- `POST /users/:id/restore`

### Query Params

- `q`, `limit`, `offset`, `sort`, `order`

### Dev/Test

- `/dev/v1/users/...`

## Swagger / OpenAPI

### Tags

- PascalCase o Title Case → `@ApiTags('Users')`

### Operation Summaries

- Verbo claro → `'Create user'`, `'List users'`

### DTOs Vinculados

- Usa los DTOs como `@ApiBody({ type: PostUserDto })`

## Errores y Códigos

### Mensajes/Códigos (SCREAMING_SNAKE_CASE)

- `EMAIL_ALREADY_IN_USE`, `USER_NOT_FOUND`, `USER_NOT_DELETED`

### HTTP Status

- `400`, `401`, `403`, `404`, `409`, `422`, `500`

## Nombres de Pruebas

### Unit

- `users.module.spec.ts`, `post-user.use-case.spec.ts`

### E2E

- `users.e2e-spec.ts`

### Describe/It

- Verbo claro → `describe('PostUserUseCase')`, `it('creates a user')`

## Scripts NPM

### Acciones Claras (kebab-case)

- `"start:dev"`, `"migration:generate"`, `"migration:run"`, `"seed"`, `"test"`, `"test:e2e"`

## Git (Opcional pero Útil)

### Ramas

- `feature/users-post`, `fix/users-restore`, `chore/infra-db`

### Commits

- `feat(users): add post-user use-case`
- `fix(users): ensure email normalized`

## Ejemplos Rápidos

### Archivo de Caso de Uso

```
use-cases/post-user/post-user.use-case.ts ✅
```

### Controlador Dev

```
use-cases/post-user/post-user.controller.ts
→ @Controller('dev/v1/users')
```

### Entidad

```
entities/user.entity.ts
con clase User y @Entity({ name: 'users' })
```

### DTO

```
dto/create-user.dto.ts
con clase CreateUserDto
```

## TL;DR (Tabla Express)

| Cosa             | Convención                    | Ejemplo                         |
| ---------------- | ----------------------------- | ------------------------------- |
| Carpeta recurso  | plural, kebab-case            | `users`                         |
| Archivo módulo   | kebab-case                    | `users.module.ts`               |
| Entidad          | kebab-case / PascalCase class | `user.entity.ts` / `class User` |
| Use case         | kebab-case + .use-case.ts     | `post-user.use-case.ts`         |
| Controller (dev) | kebab-case + .controller.ts   | `post-user.controller.ts`       |
| DTO              | kebab-case + .dto.ts          | `create-user.dto.ts`            |
| Constante        | SCREAMING_SNAKE_CASE          | `DEFAULT_PAGE_SIZE`             |
| ENV              | SCREAMING_SNAKE_CASE          | `JWT_SECRET`                    |
| Ruta REST        | plural                        | `/v1/users/:id`                 |
| Tabla            | snake_case plural             | `users`                         |
| Columna          | snake_case                    | `created_at`                    |

| Tipo de carpeta                    | Ejemplo                                                           | Recomendación          | Razón                                                                          |
| ---------------------------------- | ----------------------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------ |
| **Capa / dominio lógico**          | `core`, `extension`, `integration`, `middleware`, `lib`, `config` | **Singular**           | Representa una “categoría” o “nivel” del sistema, no una colección de recursos |
| **Feature / módulo funcional**     | `users`, `auth`, `companies`, `tenants`, `projects`               | **Plural (si aplica)** | Representa un conjunto de entidades, endpoints o casos de uso                  |
| **Subfeature o módulo utilitario** | `utils`, `guards`, `interceptors`, `dto`, `repositories`          | **Plural**             | Contienen elementos del mismo tipo                                             |

---

## Use Case vs Service

| Concepto     | Qué representa                                                       | Cuándo usarlo                                             | Ejemplo                                                       |
| ------------ | -------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------- |
| **Service**  | Una unidad lógica reutilizable, parte de la aplicación o del dominio | Cuando encapsulas lógica de negocio genérica o compartida | `UsersService`, `EmailService`, `PasswordHasherService`       |
| **Use Case** | Una acción concreta de negocio (un caso de uso del sistema)          | Cuando implementas una operación del dominio o endpoint   | `CreateUserUseCase`, `RecoverUserUseCase`, `LoginUserUseCase` |

---

### 🔍 Ejemplo comparativo

#### ✅ Arquitectura por Use Case

```
modules/
 └── users/
     └── use-cases/
         ├── create-user/
         │   ├── create-user.use-case.ts
         │   ├── create-user.dto.ts
         │   └── create-user.controller.ts
         └── recover-user/
             ├── recover-user.use-case.ts
             ├── recover-user.dto.ts
             └── recover-user.controller.ts
```

Cada use-case es una acción completa, autocontenida, con su DTO, validación y controlador de test.

**Ventajas:**

- Cada endpoint/acción tiene su propio "comando" de aplicación.
- Facilita testing y separación de responsabilidades.
- Escala muy bien: puedes tener decenas de casos sin mezclar código.

---

#### 🧱 Arquitectura tradicional (Service)

```
modules/
 └── users/
     ├── users.controller.ts
     ├── users.service.ts
     ├── dto/
     │   ├── create-user.dto.ts
     │   └── update-user.dto.ts
     └── entities/
         └── user.entity.ts
```

El service concentra toda la lógica: crear, actualizar, borrar, recuperar, etc.

**Ventajas:**

- Menos archivos (más compacto).
- Más rápido de montar en proyectos pequeños.

**Desventajas ⚠️:**

- `UsersService` termina con 1000 líneas ("God Class").
- Testing granular es más difícil.
- No hay clara separación entre casos de uso.

---

### 🎯 Filosofía detrás de “Use Case”

Viene del patrón Clean Architecture (Uncle Bob) y Domain-Driven Design (DDD).

- Un **use case** representa una interacción del usuario con el sistema.
- Un **service** es un componente que ejecuta lógica o colabora con otros.

**En resumen:**

|       | **UseCase**                      | **Service**                                |
| ----- | -------------------------------- | ------------------------------------------ |
| ¿Qué? | _Qué hace el sistema_            | _Cómo lo hace_                             |
| Capa  | Aplicación (_Application Layer_) | Dominio (_Domain Layer_) o Infraestructura |

---

### 📚 Regla práctica

| Proyecto                            | Recomendación                                           |
| ----------------------------------- | ------------------------------------------------------- |
| 🚀 Pequeño / simple                 | Usa **services** (más rápido, menos archivos)           |
| 🏗️ Mediano/grande / multi-equipo    | Usa **use-cases** por endpoint o acción                 |
| 🔄 Escalable / DDD / microservicios | **Use-case** obligatorio (cada operación independiente) |

---

### ✅ Resumen rápido (TL;DR)

|                | Service                                          | UseCase                                  |
| -------------- | ------------------------------------------------ | ---------------------------------------- |
| **Nivel**      | Lógica compartida                                | Acción concreta                          |
| **Alcance**    | Módulo (Users)                                   | Endpoint o interacción                   |
| **Tamaño**     | 100–300 líneas                                   | 50–150 líneas                            |
| **Ejemplo**    | UsersService.create(),<br>UsersService.restore() | CreateUserUseCase,<br>RecoverUserUseCase |
| **Ideal para** | Reutilización, utilidades                        | Arquitectura limpia, escalabilidad       |
| **NestJS**     | `@Injectable()` service                          | `@Injectable()` use-case (misma DI)      |

---

💬 **En resumen:**

- Un **service** es una herramienta que sabe hacer cosas.
- Un **use-case** es una historia que describe una acción completa del negocio.

**Si estás construyendo algo grande (como tu DOSAdminService), use-case es la elección más limpia, mantenible y testable.**
