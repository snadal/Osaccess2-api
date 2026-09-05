# Arquitectura - DOSAccessService

## 📋 Índice

1. [Introducción](#introducción)
2. [Stack Tecnológico](#stack-tecnológico)
3. [Arquitectura General](#arquitectura-general)
4. [Estructura de Directorios](#estructura-de-directorios)
5. [Patrones de Diseño](#patrones-de-diseño)
6. [Módulos Principales](#módulos-principales)
7. [Flujo de Peticiones](#flujo-de-peticiones)
8. [Modelo de Datos](#modelo-de-datos)
9. [Autenticación y Autorización](#autenticación-y-autorización)
10. [Integraciones Externas](#integraciones-externas)
11. [Configuración y Despliegue](#configuración-y-despliegue)
12. [Sistema de Permisos (Permission)](#12-sistema-de-permisos-permission)

---

## Introducción

**DOSAccessService** es un servicio backend desarrollado con **NestJS** que gestiona un sistema completo de control de acceso para hoteles y edificios inteligentes con cerraduras de Omnitec Systems. El servicio proporciona una API RESTful para la gestión de cerraduras, usuarios, permisos, espacios y métodos de acceso, con integraciones a servicios externos como Omnilock, AWS SES, CardOSAccess, entre otros.

### Características Principales

- ✅ Sistema multi-tenant con aislamiento de datos
- ✅ API RESTful con versionado (v1)
- ✅ Documentación automática con Swagger
- ✅ Autenticación JWT y API Keys
- ✅ Sistema de auditoría completo
- ✅ Integraciones con servicios externos
- ✅ Logging y monitoreo integrado

---

## Stack Tecnológico

### Framework y Runtime

- **Node.js** - Runtime de JavaScript
- **NestJS 11.x** - Framework principal basado en Express
- **TypeScript 5.9** - Lenguaje de programación
- **Express 5.x** - Framework HTTP subyacente

### Base de Datos

- **PostgreSQL 17.6** - Base de datos principal
- **TypeORM 0.3.27** - ORM para gestión de entidades

### Autenticación y Seguridad

- **@nestjs/jwt** - Manejo de tokens JWT
- **@nestjs/passport** - Estrategias de autenticación
- **passport-jwt** - Estrategia JWT
- **passport-local** - Estrategia local
- **bcrypt** - Hash de contraseñas
- **class-validator** - Validación de DTOs

### Integraciones

- **@aws-sdk/client-ses** - Servicio de email AWS SES
- **@nestjs/axios** - Cliente HTTP para servicios externos
- **@nestjs/terminus** - Health checks estructurados
- **handlebars** - Plantillas de email

### Documentación

- **@nestjs/swagger** - Documentación automática de API
- **swagger-ui-express** - Interfaz de Swagger

### Testing

- **Jest** - Framework de testing
- **supertest** - Testing de endpoints HTTP
- **@nestjs/testing** - Utilidades de testing para NestJS

### Desarrollo

- **ESLint** - Linter de código
- **Prettier** - Formateador de código
- **ts-jest** - Compilador TypeScript para Jest

---

## Arquitectura General

### Arquitectura Modular

El servicio está organizado siguiendo los principios de **Clean Architecture** y **Domain-Driven Design (DDD)**, con una estructura modular que separa claramente las responsabilidades:

```
┌─────────────────────────────────────────────────────────┐
│                    App Module                            │
│              (Punto de entrada principal)                │
└─────────────────────────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
        ▼                ▼                ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ SharedModule │  │ CoreModule   │  │ Extensions   │
│  (Global)    │  │              │  │   Module     │
└──────────────┘  └──────────────┘  └──────────────┘
        │                │                │
        │                ▼                │
        │         ┌──────────────┐        │
        │         │ Integrations │        │
        │         │   Module     │        │
        │         └──────────────┘        │
        │                │                │
        └────────────────┼────────────────┘
                         │
                         ▼
                ┌──────────────┐
                │ Repository   │
                │   Module     │
                └──────────────┘
```

### Principios de Diseño

1. **Separación de Responsabilidades**: Cada módulo tiene una responsabilidad específica
2. **Inversión de Dependencias**: Los módulos dependen de abstracciones, no de implementaciones
3. **Patrón CQRS**: Separación entre comandos (escritura) y queries (lectura) en algunos módulos
4. **Use Case Pattern**: Cada operación está encapsulada en un caso de uso específico
5. **Repository Pattern**: Abstracción del acceso a datos

---

## Estructura de Directorios

```
DOSAccessService/
├── src/
│   ├── main.ts                    # Punto de entrada de la aplicación
│   ├── app.module.ts              # Módulo raíz de la aplicación
│   │
│   ├── config/                    # Configuración de la aplicación
│   │   └── index.ts              # Variables de entorno y configuración
│   │
│   ├── modules/                   # Módulos de la aplicación
│   │   ├── health/                # Health checks (infraestructura)
│   │   │   ├── health.module.ts
│   │   │   └── health.controller.ts
│   │   │
│   │   ├── core/                  # Módulo de dominio (business logic)
│   │   │   ├── core.module.ts
│   │   │   ├── iam/               # Identity & Access Management
│   │   │   │   ├── iam.module.ts
│   │   │   │   ├── users/
│   │   │   │   └── roles/
│   │   │   ├── access/            # Control de acceso
│   │   │   │   ├── access.module.ts
│   │   │   │   ├── access-credentials/
│   │   │   │   ├── access-keys/
│   │   │   │   ├── access-policies/
│   │   │   │   ├── access-profiles/
│   │   │   │   ├── access-provisioning-tasks/
│   │   │   │   └── access-schedulers/
│   │   │   ├── facilities/        # Physical site (layout + installed equipment)
│   │   │   │   ├── facilities.module.ts
│   │   │   │   ├── FACILITIES.md    # Glossary: devices vs infrastructure
│   │   │   │   ├── devices/         # Gateways, locks, card readers
│   │   │   │   └── infrastructure/ # Building/spaces hierarchy (not platform infra)
│   │   │   ├── audit/             # Trazabilidad
│   │   │   │   ├── audit.module.ts
│   │   │   │   └── lock-slot-records/
│   │   │   ├── observability/     # Observabilidad interna
│   │   │   │   ├── observability.module.ts
│   │   │   │   └── http-logs/
│   │   │   ├── notifications/     # Comunicaciones
│   │   │   │   ├── notifications.module.ts
│   │   │   │   └── email-templates/
│   │   │   ├── organization/      # Multi-tenancy
│   │   │   │   ├── organization.module.ts
│   │   │   │   ├── tenant/
│   │   │   │   └── settings/
│   │   │   └── support/           # Soporte e incidencias
│   │   │       ├── support.module.ts
│   │   │       └── incidence-reports/
│   │   │
│   │   ├── extensions/            # Extensiones de API (features)
│   │   │   ├── extensions.module.ts
│   │   │   ├── auth/              # Autenticación extendida
│   │   │   ├── debug-tools/       # Herramientas de debug
│   │   │   ├── facilities/          # Extension: list devices / infrastructure (core: pull gateways)
│   │   │   ├── hotel/  # Extensión hotelera (`/extensions/hotel/*`)
│   │   │   ├── observability/     # Observabilidad de colas
│   │   │   ├── omnilock/          # Extensión Omnilock
│   │   │   ├── root/              # Funcionalidades administrativas
│   │   │   ├── session-management/# Gestión de sesión
│   │   │   ├── staff/  # Extensión de personal (rutas bajo `/extensions/staff/`)
│   │   │   │   ├── users/
│   │   │   │   ├── roles/
│   │   │   │   ├── access-credentials/
│   │   │   │   ├── access-keys/
│   │   │   │   ├── access-policies/
│   │   │   │   ├── access-profiles/
│   │   │   │   └── access-schedulers/
│   │   │   └── upkey/  # Extensión Upkey (`/extensions/upkey/*` + `/.well-known`)
│   │   │       └── well-known/    # GET /.well-known/assetlinks.json + apple-app-site-association + GET /upkey/hotel/:token
│   │   │
│   │   ├── integrations/         # Integraciones con servicios externos
│   │   │   ├── integrations.module.ts
│   │   │   ├── aws/               # Integración AWS (SES)
│   │   │   ├── cardosaccess/      # Integración CardOSAccess
│   │   │   └── omnilock/          # Integración Omnilock
│   │   │       ├── card/
│   │   │       ├── client/
│   │   │       ├── gateway/
│   │   │       ├── key/
│   │   │       ├── lock/
│   │   │       ├── manager/
│   │   │       ├── password/
│   │   │       ├── signin/
│   │   │       └── user/
│   │   │
│   │   └── repository/            # Acceso a datos y repositorios
│   │       ├── repository.module.ts
│   │       ├── repository.service.ts
│   │       ├── osadmin/
│   │       └── types/
│   │
│   ├── shared/                    # Módulos compartidos (Global)
│   │   ├── shared.module.ts
│   │   ├── auth/                  # Autenticación y autorización
│   │   │   ├── decorators/        # Decoradores (@Public, @Roles, @ApiKey)
│   │   │   ├── guards/            # Guards de autenticación
│   │   │   ├── interceptors/      # Interceptores de validación
│   │   │   └── strategies/        # Estrategias Passport
│   │   ├── common/                # Utilidades comunes
│   │   │   ├── decorators/        # Decoradores genéricos
│   │   │   ├── dto/               # DTOs compartidos
│   │   │   └── utils/             # Utilidades
│   │   ├── logging/               # Sistema de logging
│   │   │   ├── console-logger/    # Logger de consola
│   │   │   ├── filters/           # Filtros de excepciones
│   │   │   ├── interceptors/      # Interceptores de logging
│   │   │   └── middleware/        # Middleware de logging
│   │   ├── monitoring/            # Monitoreo y métricas
│   │   │   └── interceptors/      # Interceptores de monitoreo
│   │   └── pipes/                 # Pipes de validación
│   │       └── validation.pipe.ts
│   │
│   ├── lib/                       # Librerías y utilidades
│   │   ├── constants/             # Constantes del sistema
│   │   ├── omnitec/               # Utilidades Omnitec
│   │   │   └── cryptography/     # Criptografía
│   │   ├── sciener/               # Utilidades Sciener
│   │   └── utils/                 # Utilidades generales
│   │
│   └── types/                     # Tipos TypeScript globales
│       └── express.d.ts
│
├── test/                          # Tests end-to-end
├── dist/                          # Código compilado
├── node_modules/                  # Dependencias
├── package.json                   # Configuración del proyecto
├── tsconfig.json                  # Configuración TypeScript
├── nest-cli.json                  # Configuración NestJS CLI
├── .eslintrc.js                   # Configuración ESLint
├── .prettierrc                    # Configuración Prettier
└── README.md                      # Documentación principal
```

### Estructura de un Módulo Core

Cada módulo dentro de `core/` sigue una estructura consistente:

```
module-name/
├── module-name.module.ts          # Definición del módulo NestJS
├── entities/                      # Entidades TypeORM
│   └── module-name.entity.ts
└── use-cases/                     # Casos de uso
    ├── create-module-name/
    │   ├── create-module-name.controller.ts
    │   ├── create-module-name.use-case.ts
    │   └── create-module-name.dto.ts
    ├── get-module-name/
    ├── list-module-names/
    ├── update-module-name/
    └── delete-module-name/
```

---

## Patrones de Diseño

### 1. Use Case Pattern

Cada operación está encapsulada en un caso de uso que contiene:
- **Controller**: Maneja la petición HTTP y valida el DTO
- **Use Case**: Contiene la lógica de negocio
- **DTO**: Define la estructura de datos de entrada/salida

**Ejemplo:**
```typescript
// Controller
@Controller('users')
export class CreateUserController {
  constructor(private readonly useCase: CreateUserUseCase) {}
  
  @Post()
  async execute(@Body() dto: CreateUserDto) {
    return this.useCase.execute(dto);
  }
}

// Use Case
@Injectable()
export class CreateUserUseCase {
  constructor(private readonly repository: RepositoryService) {}
  
  async execute(dto: CreateUserDto): Promise<User> {
    // Lógica de negocio
  }
}
```

### 2. Repository Pattern

El `RepositoryService` centraliza el acceso a datos, proporcionando métodos genéricos para todas las entidades:

```typescript
@Injectable()
export class RepositoryService {
  // Métodos genéricos para CRUD
  async create<T>(entity: T): Promise<T> { }
  async findOne<T>(id: string): Promise<T> { }
  async findAll<T>(): Promise<T[]> { }
  async update<T>(id: string, data: Partial<T>): Promise<T> { }
  async delete<T>(id: string): Promise<void> { }
}
```

### 3. Dependency Injection

NestJS utiliza inyección de dependencias para gestionar las dependencias entre módulos y servicios:

```typescript
@Module({
  imports: [RepositoryModule, OtherModule],
  controllers: [MyController],
  providers: [MyService],
  exports: [MyService], // Exportado para uso en otros módulos
})
export class MyModule {}
```

### 4. Decorator Pattern

Uso extensivo de decoradores para:
- **Autenticación**: `@Public()`, `@Roles()`, `@ApiKey()`
- **Validación**: `@IsString()`, `@IsEmail()`, etc.
- **Swagger**: `@ApiOperation()`, `@ApiResponse()`

### 5. Strategy Pattern

Para autenticación múltiple:
- `JwtStrategy` - Autenticación con tokens JWT
- `LocalStrategy` - Autenticación con usuario/contraseña
- `ApiKeyStrategy` - Autenticación con API keys

---

## Módulos Principales

### 1. SharedModule (Global)

Módulo global que proporciona funcionalidades compartidas en toda la aplicación:

- **AuthModule**: Sistema de autenticación y autorización
  - Guards: `JwtAuthGuard`, `RolesGuard`, `ApiKeyGuard`
  - Decoradores: `@Public()`, `@Roles()`, `@ApiKey()`
  - Estrategias: JWT, Local, API Key
  
- **PipesModule**: Validación de datos
  - `ValidationPipe` global para validar DTOs
  
- **LoggingModule**: Sistema de logging
  - Console logger
  - Filtros de excepciones
  - Interceptores de request/response
  - Middleware de trace ID
  
- **MonitoringModule** (`shared/monitoring`): Observabilidad de runtime
  - Timeout global de peticiones (30 s)
  - **`GET /metrics`** — Prometheus (`MetricsController`, `HttpMetricsInterceptor`)
  - Protección opcional vía `METRICS_API_KEY`
  
- **CommonModule**: Utilidades comunes
  - DTOs compartidos
  - Decoradores genéricos
  - Utilidades

### 2. HealthModule

Módulo de infraestructura registrado directamente en `AppModule`. Usa `@nestjs/terminus`.

**Endpoint:** `GET /health` — `VERSION_NEUTRAL` (sin `/v1`), público, sin autenticación ni validación de tenant.  
**Respuesta:** `200 OK` si todo está bien, `503 Service Unavailable` si algún check falla.

**Checks:**

| Key | Implementación | Descripción |
|-----|---------------|-------------|
| `memory_heap` | `process.memoryUsage().heapUsed` | V8 heap vs. `HEALTH_MEMORY_LIMIT_BYTES` |
| `memory_rss` | `process.memoryUsage().rss` | Memoria total del proceso vs. mismo límite |
| `disk` | `DiskHealthIndicator` (terminus) | Uso de disco — alerta al 90% |
| `process` | `process.uptime() / version / pid` | Info de runtime del proceso Node.js |

**Límite de memoria (`HEALTH_MEMORY_LIMIT_BYTES`):**
- `production`: `HEALTH_MEMORY_PERCENT`% de `os.totalmem()` (se adapta al contenedor)
- `development`: 512 MB fijo (evita falsos positivos en máquinas de desarrollo con mucha RAM)

`HEALTH_MEMORY_PERCENT` es una variable de entorno validada al arranque (default: 75).

### 2.1 Métricas Prometheus (`shared/monitoring/metrics`)

Expuesto por `ObservabilityModule` (shared), no versionado.

**Endpoint:** `GET /metrics` — `VERSION_NEUTRAL`, sin tenant, `@SkipThrottle()`.

| Variable | Default | Comportamiento |
|----------|---------|----------------|
| `METRICS_ENABLED` | `true` | `false` → endpoint responde `404` |
| `METRICS_API_KEY` | vacío | Vacío → público; con valor → exige `x-metrics-api-key` o `Authorization: Bearer` |

**Métricas custom:** `osaccess2_http_requests_total`, `osaccess2_http_request_duration_seconds` (labels: `method`, `route`, `status_code`).  
**Métricas default:** `osaccess2_process_*`, `osaccess2_nodejs_*` (via `collectDefaultMetrics`).

El interceptor HTTP **no** registra peticiones a `/health`, `/metrics`, `/.well-known` ni rutas que empiezan por `/upkey/` (evita ruido en scrapes, probes y crawlers de App Links; no salta `/v1/extensions/upkey/...`).

### 2.2 Upkey well-known (App Links / Universal Links)

Vive en `UpkeyExtensionModule` (`src/modules/extensions/upkey/well-known/`). `VERSION_NEUTRAL` (sin `/v1`). Público, sin autenticación ni tenant. JSON crudo (sin envelope `{ data, meta, traceId }`). `GET /upkey/hotel/:token` es 302 a tienda (sin envelope). El segmento `hotel` es el canal; un token staff futuro iría en `/upkey/staff/:token`. Docs: [`FEATURE_360_UPKEY_HOTEL_GUEST_LINK.md`](docs/features/FEATURE_360_UPKEY_HOTEL_GUEST_LINK.md).

| Endpoint | Plataforma |
|----------|------------|
| `GET /.well-known/assetlinks.json` | Android App Links (`com.omnitecsystems.upkey2`) |
| `GET /.well-known/apple-app-site-association` | iOS Universal Links (`DG4T69Q983.com.omnitecsystems.upkey2`, paths `/upkey/hotel/*`) |
| `GET /upkey/hotel/:token` | Fallback 302 a las URLs de tienda del tenant (`settings.ekeyAccessCredentialMovileAppIOSURL` / `AndroidURL`) |

**Scrape Prometheus (con clave):**

```yaml
scrape_configs:
  - job_name: osaccess2-api
    metrics_path: /metrics
    authorization:
      credentials: ${METRICS_API_KEY}
    static_configs:
      - targets: ['localhost:56220']
```

### 3. CoreModule

Módulo de dominio organizado en 8 grupos. `CoreModule` solo importa los 8 módulos de grupo — no los feature modules individuales:

| Grupo | Módulo | Feature modules |
|-------|--------|-----------------|
| **iam** | `IamModule` | users, roles |
| **access** | `AccessModule` | access-credentials, access-keys, access-policies, access-profiles, access-provisioning-tasks, access-schedulers |
| **facilities** | `FacilitiesModule` | Submodules `devices` (gateways, locks, card-readers) and `infrastructure` (buildings, floors, spaces, sub-spaces, space-tags, space-groups, lock-slots). Details: `src/modules/core/facilities/FACILITIES.md`. |
| **audit** | `AuditModule` | lock-slot-records |
| **observability** | `ObservabilityModule` | http-logs |
| **notifications** | `NotificationsModule` | email-templates |
| **organization** | `OrganizationModule` | tenant, settings |
| **support** | `SupportModule` | incidence-reports |

Cada feature module sigue el patrón CRUD completo: `Create`, `Get`, `List`, `Update`, `Delete`.

### 4. ExtensionsModule

Extensiones de API que consumen `CoreModule`. Cada extensión es independiente:

- **Auth**: Login y validación de usuario (JWT / API Key)
- **StaffExtension** (`StaffExtensionModule`): CRUD de usuarios, roles, credentials, keys, policies, profiles y schedulers para personal (`/extensions/staff/*`)
- **HotelExtension** (`HotelExtensionModule`): CRUD de credentials, keys, policies y usuarios para huéspedes (`/extensions/hotel/*`; check-in `POST .../hotel/check-in`)
- **SessionManagement**: Obtención de sesión activa del usuario autenticado
- **FacilitiesExtension** (`FacilitiesExtensionModule`): aggregated device/infrastructure listings under `/extensions/facilities/`; Omnilock gateway sync is **`POST /gateways/pull-omnilock`** on core.
- **Observability**: Estadísticas de colas de acceso
- **DebugTools**: Herramientas internas (logs HTTP, stats diarios)
- **Omnilock**: Webhook de eventos Omnilock
- **Root**: Inicialización de tenant

### 4. IntegrationsModule

Módulo de integraciones con servicios externos:

- **AWS Integration**: 
  - Envío de emails con SES
  - Notificaciones automáticas
  
- **Omnilock Integration**:
  - Gestión de cerraduras Omnilock
  - Sincronización de llaves digitales
  - Control remoto de cerraduras
  - Gestión de passwords y tarjetas
  - Comunicación con gateways
  
- **CardOSAccess Integration**:
  - Integración con sistema de tarjetas
  - Gestión de parámetros de tarjetas

### 5. RepositoryModule

Módulo de acceso a datos:

- **RepositoryService**: Servicio genérico de acceso a datos
- **OSAdmin Integration**: Comunicación con servicio OSAdmin
  - Sincronización de datos
  - Gestión de tenants

---

## Flujo de Peticiones

### Flujo General

```
Request
  ↓
Middleware (TraceIdMiddleware)           ← asigna traceId al request
  ↓
Guards (ApiKeyOrJwtGuard → JwtStrategy / ApiKeyStrategy)
  ↓                                      ← JWT validado por Passport; API Key validada contra DB
Interceptors
  ├─ TenantValidationInterceptor         ← carga el tenant desde DB y lo asigna a request.tenant
  │                                         (se salta si el handler tiene @SkipTenantValidation())
  ├─ UserValidationInterceptor           ← enriquece request.user con datos completos desde DB
  │                                         (cache TTL 30 s con clave tenantId:userId)
  └─ HttpResponseInterceptor             ← añade traceId y metadata a la respuesta; registra HttpLog
  ↓
Pipes (ValidationPipe)                  ← valida DTOs + normaliza x-tenant-id
  ↓
Controller
  ↓
Use Case  (Scope.REQUEST — inyecta RequestContextService)
  ↓
Repository Service
  ↓
Database (PostgreSQL)
  ↓
Response
  ↓
Exception Filter (si hay errores)
```

### RequestContextService

`RequestContextService` (`Scope.REQUEST`, `src/shared/auth/request-context/`) es el punto centralizado para acceder al contexto HTTP dentro de un use-case:

```typescript
@Injectable({ scope: Scope.REQUEST })
export class RequestContextService {
  get currentUser(): User | undefined  // usuario autenticado
  get tenant(): Tenant | undefined     // tenant del request
  get tenantId(): string               // id del tenant (del header x-tenant-id)
  get traceId(): string                // traceId del request
  get path(): string                   // ruta del request
}
```

**Regla**: Los use-cases de negocio **nunca** usan `@Inject(REQUEST)`. Toda lectura del contexto HTTP se hace a través de `RequestContextService`. El `@Inject(REQUEST)` legítimo solo existe en:
- `RequestContextService` (lo origina)
- `ValidationPipe` (infraestructura que escribe en `request.headers`)

### Ejemplo de Flujo Completo

**Petición: `POST /v1/users`**

1. **Middleware**: Agrega `traceId` al request
2. **Guards**: 
   - `ApiKeyOrJwtGuard` determina estrategia según headers disponibles
   - `JwtStrategy` valida el token JWT; `ApiKeyStrategy` consulta `user.apiKey` en la DB del tenant
   - `RolesGuard` verifica que el usuario tenga rol `ADMIN`
3. **Interceptors**: 
   - `TenantValidationInterceptor`: carga el tenant y lo asigna a `request.tenant`
   - `UserValidationInterceptor`: enriquece `request.user` con datos completos (con cache)
   - `HttpResponseInterceptor`: inicia medición de tiempo
4. **Pipes**: 
   - `ValidationPipe` valida el DTO `CreateUserDto`
5. **Controller**: 
   - `CreateUserController.execute()` recibe el DTO validado
6. **Use Case**: 
   - `CreateUserUseCase.execute()` accede al usuario actual vía `this.requestContext.currentUser`
7. **Repository**: 
   - `RepositoryService.getRepository(User)` obtiene el repositorio del tenant correcto
8. **Response**: 
   - `HttpResponseInterceptor`: agrega `traceId` y `meta` a la respuesta; persiste `HttpLog`

---

## Modelo de Datos

### Jerarquía Física

Representa la estructura física del edificio/hotel:

```typescript
Tenant {
  id: string
  name: string
  // Configuración del tenant
}

Zone {
  id: string
  tenantId: string
  name: string
  // Zona del edificio (Ala Norte, Ala Sur, etc.)
}

Floor {
  id: string
  zoneId: string
  number: number
  name: string
  // Piso dentro de una zona
}

Space {
  id: string
  floorId: string
  name: string
  // Espacio físico (Habitación 101, Área común, etc.)
}

SubSpace {
  id: string
  spaceId: string
  name: string
  // Sub-espacio dentro de un espacio (Puerta principal, Puerta secundaria)
}

LockSlot {
  id: string
  subSpaceId: string
  lockId?: string
  // Ranura de cerradura en un sub-espacio
}

Lock {
  id: string
  name: string
  serialNumber: string
  // Cerradura física
}
```

### Jerarquía de Control de Acceso

Representa quién puede acceder y cómo:

```typescript
User {
  id: string
  tenantId: string
  email: string
  password: string (hasheado)
  role: 'ROOT' | 'ADMIN' | 'STAFF' | 'GUEST'
  // Usuario del sistema
}

Permission {
  id: string
  userId: string
  // Define qué espacios puede acceder el usuario
  // Relación many-to-many con LockSlots
}

Method {
  id: string
  permissionId: string
  type: 'CARD' | 'PASSCODE' | 'DIGITAL_KEY' | 'MIFARE_CLASSIC'
  // Método de acceso (cómo puede acceder)
}

Key {
  id: string
  methodId: string
  lockSlotId: string
  // Llave específica generada para un método y un lock slot
  // Conecta el método de acceso con el lugar físico
}
```

### Auditoría

Registra todas las actividades de acceso:

```typescript
LockSlotRecord {
  id: string
  lockSlotId: string
  keyId: string
  timestamp: Date
  success: boolean
  // Registro de cada intento de acceso
  // Conecta una Key (quién) con un LockSlot (dónde)
}
```

### Relaciones Clave

- **User → Permission**: Un usuario puede tener múltiples permisos
- **Permission → Method**: Un permiso puede tener múltiples métodos
- **Method → Key**: Un método puede generar múltiples llaves
- **Key → LockSlot**: Una llave está asociada a un lock slot específico
- **LockSlotRecord**: Conecta Key y LockSlot para auditoría

---

## Autenticación y Autorización

### Estrategias de Autenticación

1. **JWT Strategy** (`passport-jwt`)
   - Tokens JWT con expiración configurable
   - Validación automática en cada petición
   - Payload contiene: `userId`, `tenantId`, `role`

2. **Local Strategy** (`passport-local`)
   - Autenticación con email/contraseña
   - Usado en endpoint `/api/auth/login`

3. **API Key Strategy** (`passport-custom`)
   - Autenticación para servicios externos mediante header `x-api-key`
   - Consulta `User.apiKey` (`select: false`) desde la DB del tenant en cada petición
   - Usa `ContextIdFactory.getByRequest()` + `ModuleRef.resolve()` para obtener `RepositoryService` (request-scoped) desde el singleton de estrategia
   - Nunca acepta API Key desde query string

### Seguridad de Arranque

Al iniciar la aplicación, `main.ts` valida `JWT_SECRET`:

| Entorno | Condición | Comportamiento |
|---------|-----------|----------------|
| `production` | `JWT_SECRET` ausente o igual a `'your_jwt_secret'` | `logger.error` + `process.exit(1)` |
| `development` | `JWT_SECRET` igual a `'your_jwt_secret'` | `logger.warn` — continúa |

### Roles y permisos (RBAC)

**Roles de sistema (nombre):** Root, Admin, Operator, Guest — ver seeds en `roles.constants.ts`.

**Permisos granulares:** columna `role.rights` (JSONB), catálogo cerrado en `src/modules/core/iam/rights/rights-catalog.ts`. Documentación: [`src/modules/core/iam/rights/README.md`](src/modules/core/iam/rights/README.md).

**Enforcement HTTP:**
- `RightsEnforcementInterceptor` (después de cargar `req.user.role` desde BD)
- `@RequireRights('staff.users.create')` en controladores de mutación
- Bypass: roles **Root** y **Admin** (`iam-privileged-role.ts`), salvo rights root-only (p. ej. HTTP logs → solo Root)
- Protección inmutabilidad: `iam-root-protection.ts`

**Guards / estrategias:**
- `ApiKeyOrJwtGuard`: JWT o API key según headers
- `RightsGuard`: deprecado; no usar como provider

**Decoradores relevantes:**
```typescript
@Public()                  // Sin autenticación
@RequireRights('staff.users.list')  // RBAC por clave de catálogo
@ApiKey()                  // API key
@SkipTenantValidation()    // Sin tenant (health, etc.)
```

**Tests:** `npm run test:rbac:unit`, `npm run test:rbac:e2e`, `npm run test:e2e` (28 suites live, ~651 casos) — ver [`test/RBAC-E2E.md`](test/RBAC-E2E.md) (incluye hallazgos: DTOs Staff sin `extension`, settings field names, includes TypeORM, space-groups `id`, password en core, cleanup cascada facilities).

### Flujo de Autenticación

```
1. Cliente → POST /api/auth/login
   Body: { email, password }
   
2. AuthController → LocalStrategy
   
3. LocalStrategy → ValidateUserUseCase
   - Busca usuario por email
   - Valida contraseña con bcrypt
   
4. Si válido → Genera JWT token
   Payload: { userId, tenantId, role }
   
5. Retorna token al cliente
   
6. Cliente incluye token en header:
   Authorization: Bearer <token>
   
7. JwtAuthGuard valida token en cada petición
```

---

## Integraciones Externas

### 1. Omnilock Integration

Integración completa con el sistema de cerraduras Omnilock:

**Funcionalidades:**
- Gestión de cerraduras remotas
- Sincronización de llaves digitales
- Control de gateways
- Gestión de passwords y tarjetas
- Autenticación con servicio Omnilock

**Estructura:**
```
integrations/omnilock/
├── client/          # Cliente HTTP
├── lock/           # Gestión de cerraduras
├── key/            # Gestión de llaves
├── gateway/        # Gestión de gateways
├── password/       # Gestión de contraseñas
├── card/           # Gestión de tarjetas
├── user/           # Gestión de usuarios
└── signin/         # Autenticación
```

### 2. AWS SES Integration

Envío de emails mediante AWS Simple Email Service:

**Funcionalidades:**
- Envío de emails transaccionales
- Plantillas de email con Handlebars
- Notificaciones automáticas
- Envío de credenciales

**Configuración:**
- Requiere: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`

### 3. CardOSAccess Integration

Integración con sistema de tarjetas CardOSAccess:

**Funcionalidades:**
- Gestión de parámetros de tarjetas
- Codificación de tarjetas
- Validación de tarjetas

### 4. OSAdmin Integration

Comunicación con servicio OSAdmin para gestión de tenants:

**Funcionalidades:**
- Sincronización de datos de tenants
- Gestión de configuración multi-tenant
- Una base de datos por tenant

---

## Configuración y Despliegue

### Variables de Entorno

```bash
# Configuración básica
API_VERSION=0.28.0
NODE_ENV=development|production
PORT=56220

# Servicios externos
OSADMIN_SERVICE_URL_PRODUCTION=https://service.osadmin.cloud/api
OSADMIN_SERVICE_URL_LOCAL=http://localhost:56210/api
OMNILOCK_SERVICE_URL=https://api.rentandpass.com

# Autenticación
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=30d

# Base de datos
B_DATA_SOURCE_HOST=localhost
B_DATA_SOURCE_PORT=5432
B_DATA_SOURCE_USERNAME=postgres
B_DATA_SOURCE_PASSWORD=password
B_DATA_SOURCE_DATABASE=osaccess
B_DATA_SOURCE_SYNCRONIZE=false
B_DATA_SOURCE_LOGGING=false
B_DATA_SOURCE_SSL=false

# AWS
AWS_ACCESS_KEY_ID=************
AWS_SECRET_ACCESS_KEY=********************************
AWS_REGION=us-east-1

# CORS
CORS_ORIGIN=http://localhost:56221
```

### Scripts Disponibles

```bash
# Desarrollo
npm run start:dev        # Inicia en modo desarrollo con watch
npm run start:debug      # Inicia en modo debug

# Producción
npm run build            # Compila el proyecto
npm run start:prod       # Inicia en modo producción

# Testing
npm run test             # Ejecuta tests unitarios
npm run test:watch       # Ejecuta tests en modo watch
npm run test:cov         # Ejecuta tests con cobertura
npm run test:e2e         # E2E live (ver test/README.md)
npm run test:rbac:unit   # Unitarios RBAC
npm run test:rbac:e2e    # E2E rbac-rights.test.js

# Calidad de código
npm run lint             # Verifica código con ESLint
npm run lint:fix         # Corrige problemas de ESLint
npm run format           # Formatea código con Prettier
```

### Despliegue

**Desarrollo Local:**
```bash
npm install
cp .env.example .env
# Configurar variables de entorno
npm run start:dev
```

**Producción:**
```bash
npm install --production
npm run build
npm run start:prod
```

**Docker (Recomendado):**
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 56220
CMD ["npm", "run", "start:prod"]
```

### Documentación API

Una vez iniciado el servicio, la documentación Swagger está disponible en:
- **URL**: `http://localhost:56220/docs`
- Incluye todos los endpoints con ejemplos
- Permite probar endpoints directamente desde la interfaz

---

## Características Adicionales

### Multi-tenancy

- **Aislamiento de Datos**: Cada tenant tiene sus datos completamente separados
- **Configuración Flexible**: Configuraciones específicas por tenant
- **Escalabilidad**: Soporte para múltiples hoteles/edificios en una sola instancia

### Logging y Monitoreo

- **HTTP Logs**: Registro automático de todas las peticiones HTTP
- **Trace ID**: Cada petición tiene un ID único para rastreo
- **Exception Filtering**: Captura y formatea todas las excepciones
- **Performance Monitoring**: Medición de tiempos de respuesta
- **Health:** `GET /health` (Terminus, sin `/v1`)
- **Well-Known:** `GET /.well-known/assetlinks.json`, `GET /.well-known/apple-app-site-association` y `GET /upkey/hotel/:token` (Upkey App Links / Universal Links, sin `/v1`)
- **Prometheus:** `GET /metrics` (`prom-client`, auth opcional con `METRICS_API_KEY`)
- **Rate Limiting:** `RateLimitModule` global por tenant+usuario/IP

### Validación

- **DTOs con class-validator**: Validación automática de datos de entrada
- **Sanitización**: Limpieza automática de inputs
- **Whitelist**: Solo campos permitidos son procesados

### Seguridad

- **CORS**: Configuración de dominios permitidos
- **Rate Limiting**: Por tenant+usuario/IP (`RATE_LIMIT_*`)
- **Input Validation**: Validación estricta de todos los inputs

---

## 12. Sistema de Permisos (Permission)

### 12.1 Tipos de Permiso

El sistema de permisos implementa dos tipos claramente diferenciados:

```typescript
export enum PERMISSION_TYPE_ENUM {
  INDIVIDUAL = 'INDIVIDUAL',    // Permiso personalizado
  PROFILE_BASED = 'PROFILE_BASED' // Permiso basado en perfil
}
```

#### INDIVIDUAL

- El permiso es completamente independiente del perfil del usuario.
- Puede contener entidades (buildings, floors, spaces, subSpaces) propias.
- Puede estar vacío (sin entidades ni fechas) para ser editado después.
- Fechas (`validFrom`, `validTo`) son opcionales.

#### PROFILE_BASED

- El permiso hereda TODA la información del perfil del usuario.
- **Obligatorio**: El usuario debe tener un perfil asignado.
- No permite overrides desde el DTO - usa exclusivamente las entidades del perfil.
- Las fechas pueden definirse en el DTO o heredarse del perfil.

### 12.2 Reglas de Negocio

| Escenario | Tipo Recomendado | Entidades Requeridas | Fechas Requeridas |
|----------|------------------|---------------------|-------------------|
| Usuario con perfil | PROFILE_BASED | No (del perfil) | Opcional |
| Usuario sin perfil | INDIVIDUAL | Opcional | Opcional |
| Staff | INDIVIDUAL (inicial) | Opcional | 1 año por defecto |

### 12.3 Staff y políticas de acceso (`AccessPolicy`)

Los usuarios staff tienen reglas especiales (entidad `AccessPolicy`, no confundir con nomenclatura legacy “permission” en algunos comentarios):

- **Una sola política activa** por usuario staff (`ownedAccessPolicies`).
- Al crear usuario staff (`StaffCreateUserUseCase`), se crea automáticamente una política con validez **1 año**:
  - **INDIVIDUAL** vacía si no hay perfil o el perfil no tiene entidades.
  - **ACCESS_PROFILE_BASED** si el usuario tiene `accessProfileId` y el perfil tiene buildings/floors/spaces/subSpaces.
- Usuarios legacy (p. ej. admin) pueden existir **sin** política ni perfil; la web y `StaffGenerateUserAccessCredentialsUseCase` pueden crear una INDIVIDUAL vacía bajo demanda.

**Modos:**

| Modo | Perfil obligatorio | Infraestructura |
|------|-------------------|-----------------|
| `INDIVIDUAL` | No | En la política (editable en web) |
| `ACCESS_PROFILE_BASED` | Sí (`accessProfileId`) | Sincronizada desde el perfil al generar credenciales / actualizar |

**Generación de credenciales** (`StaffGenerateUserAccessCredentialsUseCase`):

1. Carga usuario staff con `ownedAccessPolicies` y opcionalmente `accessProfile`.
2. Si existe política **INDIVIDUAL** → se usa tal cual (no exige perfil).
3. Si existe política **ACCESS_PROFILE_BASED** y hay perfil → actualiza infra desde el perfil.
4. Si no hay política y hay perfil → crea política con entidades del perfil.
5. Si no hay política ni perfil → crea **INDIVIDUAL** vacía (1 año).
6. Crea credenciales sobre esa política. Tipos soportados: `MOBILE_KEY`, `PIN_CODE_ONLINE`, `PIN_CODE_OFFLINE`, `KEYCARD_OFFLINE`, `KEYCARD_ONLINE` (convención ONLINE/OFFLINE). Ver [`src/modules/core/access/ACCESS-CREDENTIALS.md`](src/modules/core/access/ACCESS-CREDENTIALS.md).

**Controllers staff GET por id:** usar siempre el DTO completo en `@Query()` (p. ej. `StaffGetUserDto`, `StaffGetAccessPolicyDto`), **no** `Omit<Dto, 'id'>`, para que `ValidationPipe` transforme arrays (`includeRelations`, `ownerIds`, etc.).

### 12.4 Validación para Métodos

Para crear un método de acceso (tarjeta, PIN, llave móvil), el permiso debe ser válido:

```typescript
validateForMethod(permission: Permission): ValidatePermissionResponse {
  // 1. Debe tener fechas válidas
  const hasValidDates = !!permission.validFrom && !!permission.validTo;

  // 2. Debe tener al menos una entidad
  const hasEntities =
    (permission.buildings?.length > 0) ||
    (permission.floors?.length > 0) ||
    (permission.spaces?.length > 0) ||
    (permission.subSpaces?.length > 0);

  return { isValid: hasValidDates && hasEntities };
}
```

### 12.5 Manejo de Fechas (UTC)

**Todas las fechas en Permission y Method se manejan en UTC.**

```typescript
// Ejemplo de creación de permiso
{
  "validFrom": "2026-01-01T00:00:00.000Z",  // UTC
  "validTo": "2027-01-01T00:00:00.000Z"     // UTC
}
```

**Reasons:**
- Los sistemas de cerraduras (Omnilock) operan en UTC.
- Evita problemas de zonas horarias entre cliente y servidor.
- Consistencia en logs y auditoría.

### 12.6 Cambio de Tipo

Un permiso puede cambiar de INDIVIDUAL a PROFILE_BASED (y viceversa):

**INDIVIDUAL → PROFILE_BASED:**
- El usuario debe tener un perfil asignado.
- Las entidades del DTO son ignoradas - se usan las del perfil.

**PROFILE_BASED → INDIVIDUAL:**
- Se usan las entidades proporcionadas en el DTO.
- El perfil del usuario ya no se considera.

---

## 13. Estado Arquitectónico Actual (2026-04-28)

Esta sección resume el estado real del servicio para onboarding técnico rápido.

### 13.1 Pipeline real de request (end-to-end)

```text
HTTP Request
  -> TraceIdMiddleware
  -> ApiKeyOrJwtGuard
  -> RolesGuard
  -> TenantValidationInterceptor
  -> UserValidationInterceptor
  -> ValidationPipe
  -> Controller
  -> UseCase (request-scoped)
  -> RepositoryService (tenant-aware)
  -> TypeORM Repository / Integraciones externas
  -> HttpResponseInterceptor
  -> HTTP Response
```

Notas:
- `@Public()` evita autenticación.
- `@SkipTenantValidation()` evita validación de tenant (ejemplo: health checks).
- `UserValidationInterceptor` usa cache por `tenantId:userId` (TTL corto) para reducir carga.

### 13.2 Flujos de negocio principales

1. **Autenticación y sesión**
   - Login/logout con JWT y cookie HttpOnly.
   - Session management compone `tenant + user + settings`.

2. **Inicialización de tenant**
   - Alta/actualización de tenant.
   - Resolución de credenciales de Omnilock.
   - Seed inicial (usuarios y estructura base).

3. **Provisionamiento de credenciales de acceso**
   - Crea `AccessCredential`.
   - Crea `AccessKey` por lock-slot y tipo (card/mobile/pin).
   - Dispara notificación por plantilla/email.

4. **Staff extension**
   - CRUD de usuarios staff, roles, perfiles, políticas y credenciales (`/extensions/staff/*`).
   - Política individual o por perfil; una política activa por usuario.
   - Generación de credenciales: soporta staff **sin** perfil (política INDIVIDUAL); sincroniza desde perfil solo en modo ACCESS_PROFILE_BASED.

5. **Hotel extension**
   - Check-in E2E (guest + policy + credenciales): cinco métodos ONLINE/OFFLINE en UI y API.
   - Reuso de guest por email cuando aplica.
   - **Guest reservations (público)**: `GET/POST` bajo `/extensions/hotel/guest-reservations/*` — consulta por código de política reservada y apertura remota validada contra llaves de la credencial móvil. Ver [`src/modules/extensions/hotel/guest-reservations/GUEST-RESERVATIONS.md`](src/modules/extensions/hotel/guest-reservations/GUEST-RESERVATIONS.md).

6. **Facilities extension**
   - Pull/sync de gateways Omnilock hacia Core (`POST /v1/gateways/pull-omnilock`).

7. **Webhook Omnilock**
   - Ingesta de eventos por lote.
   - Persistencia de registros de auditoría con tolerancia a errores parciales.

### 13.3 Integraciones externas clave

- **OSAdmin**: resolución de tenant por subdominio y datos de conexión.
- **Omnilock**: cerraduras, llaves, tarjetas, gateways y credenciales remotas.
- **AWS SES**: envío de correos transaccionales.
- **CardOSAccess**: cálculo de parámetros UPSM para tarjetas.

### 13.4 Riesgos y deuda técnica observables

- Dependencia alta de Omnilock en caminos críticos de credenciales.
- Comportamiento de errores no homogéneo entre extensiones.
- TODOs funcionales en algunos flujos de provisioning (ej. invalidaciones/notificaciones adicionales).
- Ventana de cache de usuario (TTL) que puede retrasar revocaciones.
- Superficie API grande (muchos controllers), con riesgo de duplicidad entre módulos.

### 13.5 Archivos de referencia recomendados

- `src/main.ts`
- `src/app.module.ts`
- `src/shared/auth/auth.module.ts`
- `src/shared/auth/guards/api-key-or-jwt.guard.ts`
- `src/shared/auth/interceptors/tenant-validation.interceptor.ts`
- `src/shared/auth/interceptors/user-validation.interceptor.ts`
- `src/modules/repository/repository.service.ts`
- `src/modules/repository/tenant-datasource-registry.service.ts`
- `src/modules/core/access/access-credentials/use-cases/create-access-credential/create-access-credential.use-case.ts`
- `src/modules/core/access/ACCESS-CREDENTIALS.md` — tipos, modelos, migraciones, generate DTOs, tests
- `src/modules/extensions/root/use-cases/root-initialize-tenant/root-initialize-tenant.use-case.ts`
- `src/modules/extensions/hotel/use-cases/generate-hotel-check-in/generate-hotel-check-in.use-case.ts`
- `src/modules/extensions/staff/users/use-cases/staff-generate-user-access-credentials/staff-generate-user-access-credentials.use-case.ts`
- `src/modules/extensions/staff/users/use-cases/staff-create-user/staff-create-user.use-case.ts`
- `src/modules/core/access/access-policies/use-cases/list-access-policy/list-access-policy.use-case.ts` (filtro `ownerIds` vía join)
- `src/modules/extensions/omnilock/use-cases/webhook/omnilock-extension-webhook.use-case.ts`

**Web (staff UI):** [`osaccess2-web/src/modules/staff/README.md`](../osaccess2-web/src/modules/staff/README.md) — flujo formulario, bloques de detalle, credenciales reutilizables, i18n y tests.

**Web (hotel check-in):** [`osaccess2-web/src/modules/hotel/README.md`](../osaccess2-web/src/modules/hotel/README.md).

---

## Conclusión

DOSAccessService es un servicio backend robusto y escalable que implementa las mejores prácticas de desarrollo con NestJS. Su arquitectura modular permite un mantenimiento sencillo y una extensibilidad clara, mientras que su sistema de autenticación y autorización garantiza la seguridad de los datos.

La separación clara entre módulos core, extensiones e integraciones permite que el sistema sea fácilmente extensible sin afectar la funcionalidad principal, siguiendo los principios SOLID y Clean Architecture.

