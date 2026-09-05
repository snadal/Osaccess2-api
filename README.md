# OS Access 2 Service

## Introducción

OS Access 2 Service es un servicio backend propiedad de Omnitec Systems desarrollado con NestJS que gestiona un sistema completo de control de acceso para hoteles y edificios inteligentes con cerraduras de Omnitec Systems. El servicio proporciona una API RESTful para la gestión de cerraduras, usuarios, permisos, espacios y métodos de acceso, con integraciones a servicios externos como Omnilock, Omnihub, CardOSAccess, entre otros.

## Requisitos

### Dependencias Principales

- **Node.js** (versión 22.17)
- **PostgreSQL** - Base de datos principal (versión 17.6)
- **NestJS 11.x** - Framework principal
- **TypeORM** - ORM para base de datos
- **JWT** - Autenticación
- **Swagger** - Documentación de API

### Variables de Entorno

```bash
# Básico
NODE_ENV=development        # 'production' activa reglas de seguridad estrictas
PORT=56220
# Version comes from package.json (API_VERSION in code). Do not set here.

# OSAdmin
OSADMIN_SERVICE_ENV=local   # 'local' | 'production'
OSADMIN_SERVICE_URL_PRODUCTION=https://service.osadmin.cloud
OSADMIN_SERVICE_URL_LOCAL=http://localhost:56210

# Base de datos
DB_SYNCRONIZE=false
DB_SQL_LOGGING=false
DB_MIGRATIONS_ENABLED=true
DB_MIGRATIONS_TIMEOUT_MS=30000
DB_MIGRATIONS_CACHE_TTL_MS=300000
DB_MIGRATIONS_TABLE_NAME=typeorm_migrations

# Health checks
# Porcentaje de RAM total del sistema usado como límite de memoria (heap y RSS).
# En producción se aplica sobre os.totalmem(). En desarrollo se usa 512 MB fijo.
HEALTH_MEMORY_PERCENT=75    # 1-100, default 75

# Autenticación
# ⚠️  REQUERIDO en producción: debe ser un secreto fuerte y único.
#     El servicio NO arrancará en producción si este valor está vacío
#     o sigue siendo 'your_jwt_secret'.
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=30d

# Auth cookie
AUTH_COOKIE_NAME=osaccess_at
AUTH_COOKIE_DOMAIN=
AUTH_COOKIE_SECURE=
AUTH_COOKIE_SAMESITE=lax    # 'lax' | 'strict' | 'none'
AUTH_COOKIE_MAX_AGE_MS=

# AWS SES
AWS_SES_ACCESS_KEY_ID=************
AWS_SES_SECRET_ACCESS_KEY=********************************
AWS_SES_REGION=us-east-1
```

## Arquitectura

### Estructura Modular

```
AppModule
├── SharedModule       ← global: auth, logging, pipes, interceptors
├── HealthModule       ← GET /health (terminus: memory + disk)
├── CoreModule         ← domain logic
│   ├── IamModule          users, roles
│   ├── AccessModule       access-credentials, access-keys, access-policies,
│   │                      access-profiles, access-provisioning-tasks, access-schedulers
│   ├── FacilitiesModule   devices + infrastructure (`src/modules/core/facilities/`)
│   ├── AuditModule        lock-slot-records
│   ├── ObservabilityModule http-logs
│   ├── NotificationsModule email-templates
│   ├── OrganizationModule  tenant, settings
│   └── SupportModule      incidence-reports
├── ExtensionsModule   ← API features (consume CoreModule)
│   ├── AuthModule
│   ├── StaffExtensionModule
│   ├── HotelExtensionModule
│   ├── SessionManagementModule
│   ├── FacilitiesExtensionModule (routes: /extensions/facilities)
│   ├── ObservabilityModule
│   ├── DebugToolsModule
│   ├── OmnilockExtensionModule
│   └── RootModule
├── IntegrationsModule ← external services
│   ├── aws/ses
│   ├── omnilock
│   └── cardosaccess
└── RepositoryModule   ← multi-tenant DataSource per request (OSAdmin)
```

Ver [ARCHITECTURE.md](./ARCHITECTURE.md) para documentación técnica completa.

Flujo público de reserva huésped (código + apertura remota): [guest-reservations/GUEST-RESERVATIONS.md](./src/modules/extensions/hotel/guest-reservations/GUEST-RESERVATIONS.md). Enlace de la app Upkey: [`FEATURE_360_UPKEY_HOTEL_GUEST_LINK.md`](./docs/features/FEATURE_360_UPKEY_HOTEL_GUEST_LINK.md) (`GET /upkey/hotel/:token`).

#### **Core Module** (`src/modules/core/`)

Contiene toda la lógica de negocio organizada en 8 grupos de dominio. Cada grupo expone sus feature modules a través de un barrel module (`iam.module.ts`, `access.module.ts`, etc.). `CoreModule` solo importa los 8 barrel modules, nunca los feature modules individuales.

Ver [CORE.md](./src/modules/core/CORE.md) para la arquitectura detallada del módulo core.

Tipos de credenciales y llaves (ONLINE/OFFLINE): [access/ACCESS-CREDENTIALS.md](./src/modules/core/access/ACCESS-CREDENTIALS.md).

#### **Health Module** (`src/modules/health/`)

Health check de infraestructura registrado directamente en `AppModule`. Usa `@nestjs/terminus`:

- `GET /health` — sin `/v1`; memoria heap, memoria RSS, espacio en disco
- Público, sin validación de tenant, excluido de rate limit

#### **Extensions Module** (`src/modules/extensions/`)

Features de API que consumen `CoreModule`. Cada extensión encapsula su propia lógica de presentación sin duplicar la lógica de negocio del core.

#### **Integrations Module** (`src/modules/integrations/`)

Clientes de servicios externos: Omnilock (cerraduras), AWS SES (email), CardOSAccess (tarjetas). Aislados — no dependen de Core ni de Extensions.

#### **Repository Module** (`src/modules/repository/`)

`RepositoryService` crea un `DataSource` TypeORM por tenant en cada request, usando la configuración de base de datos obtenida desde OSAdmin.

## Funcionalidades Principales

### Sistema de Control de Acceso

El sistema funciona con dos jerarquías principales que se conectan a través de la auditoría:

#### **Jerarquía Física (¿Dónde se puede acceder?)**

```
Hotel/Edificio (Tenant)
└── Zona (Zone)
    └── Piso (Floor)
        └── Espacio (Space) - ej: Habitación 101
            └── Sub-espacio (SubSpace) - ej: Puerta principal
                └── Ranura de cerradura (LockSlot)
                    └── Cerradura física (Lock)
```

#### **Jerarquía de Permisos (¿Quién puede acceder?)**

```
Usuario (User)
└── Permiso (Permission) - define qué espacios puede acceder
    └── Método de acceso (Method) - cómo puede acceder
        └── Llave específica (Key) - llave generada para ese método
```

#### **Punto de Conexión - Auditoría**

- **LockSlotActivity** registra cada intento de acceso
- Conecta una **Key** (quién) con un **LockSlot** (dónde)
- Registra timestamp, éxito/fallo, y detalles del acceso

### Características del Sistema

- **Gestión de Cerraduras**: Control completo de cerraduras inteligentes
- **Métodos de Acceso**: Soporte para tarjetas, códigos, llaves digitales
- **Permisos Granulares**: Control de acceso por usuario, espacio y tiempo
- **Auditoría Completa**: Registro detallado de todas las actividades de acceso

### Multi-tenancy

- **Aislamiento de Datos**: Cada tenant tiene sus datos separados
- **Configuración Flexible**: Configuraciones específicas por tenant
- **Escalabilidad**: Soporte para múltiples hoteles/edificios

### Autenticación y Autorización

- **JWT Tokens**: Autenticación segura con tokens
- **API Keys**: Autenticación para servicios externos mediante el header `x-api-key` (las API Keys se validan contra la base de datos del tenant, no con claves hardcoded)
- **Roles y Permisos**: Sistema de roles (ROOT, ADMIN, STAFF, GUEST)
- **Guards Globales**: Protección automática de endpoints
- **`@SkipTenantValidation()`**: Decorator para rutas que no requieren tenant (ej: health checks)

### Integraciones Externas

- **Omnilock**: Integración completa con sistema de cerraduras
- **AWS SES**: Envío de notificaciones por email
- **OSAdmin**: Sincronización con servicio de administración

## API Endpoints

La API usa versionado por URI (`/v1`) sin prefijo global adicional.

### Flujos principales (rutas representativas)

- `POST /v1/extensions/iam/auth/login` - Inicio de sesión
- `POST /v1/extensions/iam/auth/logout` - Cierre de sesión
- `GET /v1/extensions/iam/session` - Sesión actual (tenant, usuario, ajustes de extensión)
- `POST /v1/extensions/root/tenant/initialize` - Inicialización de tenant
- `POST /v1/extensions/hotel/check-in` - Check-in de huésped
- `GET /v1/extensions/hotel/guest-reservations/:code` - Consulta pública de reserva por código (política + llave móvil)
- `POST /v1/extensions/hotel/guest-reservations/remote-opening` - Apertura remota pública por código y lock slot
- `POST /v1/extensions/omnilock/webhook` - Ingesta de eventos Omnilock

### Gestión de Entidades

#### **Jerarquía Física:**

- **Zones**: `/api/zones/*`
- **Floors**: `/api/floors/*`
- **Spaces**: `/api/spaces/*`
- **SubSpaces**: `/api/sub-spaces/*`
- **LockSlots**: `/api/lock-slots/*`
- **Locks**: `/api/locks/*`

#### **Jerarquía de Permisos:**

- **Users**: `/api/users/*`
- **Permissions**: `/api/permissions/*`
- **Methods**: `/api/methods/*`
- **Keys**: `/api/keys/*`

#### **Auditoría:**

- **LockSlotActivity**: `/api/lock-slot-activities/*`

#### **Configuración:**

- **Tenants**: `/api/tenants/*`
- **EmailTemplates**: `/api/email-templates/*`
- **Encoders**: `/api/encoders/*`
- **Gateways**: `/api/gateways/*`

### Integraciones

- **Omnilock**: `/api/omnilock/*`
- **AWS**: `/api/aws/*`
- **CardOSAccess**: `/api/cardosaccess/*`

### Documentación

- **Swagger UI**: `http://localhost:56220/docs`
- **Fuente de verdad funcional/técnica**: revisar `ARCHITECTURE.md` y `src/modules/core/CORE.md`
- **RBAC / permisos de rol**: `src/modules/core/iam/rights/README.md`

> Nota: por la amplitud del servicio, toma Swagger como referencia principal para rutas exactas por módulo.

## Configuración de Desarrollo

### Instalación

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env

# Ejecutar en desarrollo
npm run start:dev

# Ejecutar tests
npm run test
npm run test:e2e              # E2E live (API debe estar corriendo)
npm run test:rbac:unit        # Unitarios RBAC (rights, interceptor)
npm run test:rbac:e2e          # E2E rbac-rights.test.js
```

Guías: [`test/README.md`](test/README.md) · [`test/RBAC-E2E.md`](test/RBAC-E2E.md) (hallazgos E2E) · [`src/modules/core/iam/rights/README.md`](src/modules/core/iam/rights/README.md)

Suite completa live (`npm run test:e2e`): 28 archivos, ~651 tests — requiere API en marcha; ver troubleshooting en `test/README.md`.

### Base de Datos

```bash
# Sincronizar esquema (desarrollo)
B_DATA_SOURCE_SYNCRONIZE=true npm run start:dev

# Ver logs de base de datos
B_DATA_SOURCE_LOGGING=true npm run start:dev
```

### CORS y Seguridad

- CORS configurado para dominios específicos
- Validación global de DTOs
- Filtros de excepción globales
- Interceptores de logging

## Despliegue

### Producción

```bash
# Build del proyecto
npm run build

# Ejecutar en producción
npm run start:prod
```

### Docker (Recomendado)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 56220
CMD ["npm", "run", "start:prod"]
```

## Migraciones de base de datos (tenant)

Cada BD de tenant usa migraciones TypeORM (`DB_SYNCRONIZE=false`). Al conectar un DataSource se ejecutan las pendientes (`MigrationService`).

### Scripts

- `npm run migration:generate-init` — genera `init_tenant_schema` desde entidades (BD vacía en `DB_*`)
- `npm run migration:generate --name=<nombre>`
- `npm run migration:run` — CLI manual contra BD en `DB_*` del `.env`
- Registrar siempre la clase en `src/migrations/migrations.ts`

## Monitoreo y Logs

Endpoints de observabilidad **sin prefijo `/v1`** (`VERSION_NEUTRAL`), convención estándar para probes y Prometheus. La API de negocio sigue en `/v1/*`.

### Health Checks

`GET /health` — público, sin autenticación ni tenant. Devuelve `200 OK` o `503 Service Unavailable`.

| Check | Descripción |
|-------|-------------|
| `memory_heap` | V8 heap usado vs. límite configurado (`HEALTH_MEMORY_PERCENT`) |
| `memory_rss` | Memoria RSS total del proceso vs. mismo límite |
| `disk` | Uso de disco — alerta si supera el 90% |
| `process` | Uptime, versión de Node, PID |

El límite de memoria se calcula en tiempo de arranque: en producción es `HEALTH_MEMORY_PERCENT`% de la RAM total del sistema; en desarrollo es fijo en 512 MB.

### Métricas Prometheus

`GET /metrics` — endpoint sin tenant ni versión (convención Prometheus). Expone métricas en formato `prom-client`.

| Métrica | Descripción |
|---------|-------------|
| `osaccess2_http_requests_total` | Contador de peticiones HTTP (`method`, `route`, `status_code`) |
| `osaccess2_http_request_duration_seconds` | Histograma de latencia por ruta |
| `osaccess2_process_*` / `osaccess2_nodejs_*` | Métricas default de proceso y runtime Node.js |

Variables: `METRICS_ENABLED=true` (default), `METRICS_API_KEY` (opcional).

- **`METRICS_API_KEY` vacío:** `/metrics` es público, sin autenticación.
- **`METRICS_API_KEY` definido:** exige header `x-metrics-api-key` o `Authorization: Bearer <key>`.

Sin clave en development es habitual; en producción conviene definir `METRICS_API_KEY` y restringir acceso por red.

**Ejemplo scrape (con clave):**

```yaml
metrics_path: /metrics
authorization:
  credentials: your-metrics-api-key
```

### Logging

- Logs HTTP automáticos
- Filtros de excepción globales
- Interceptores de request/response
- Integración con servicios de logging externos

## Seguridad

### Autenticación

- JWT con expiración configurable
- JWT_SECRET validado al arranque: fallo inmediato (`process.exit`) en producción si falta o es el valor por defecto inseguro
- API Keys validadas contra la base de datos del tenant (campo `user.apiKey`, `select: false`). Solo se aceptan desde el header `x-api-key`
- Validación de credenciales con bcrypt

### Autorización

- Guards de roles globales
- Permisos granulares por recurso
- Middleware de tenant isolation

### Validación

- DTOs con class-validator
- Sanitización automática de inputs
- Whitelist de campos permitidos

## Troubleshooting

### Problemas Comunes

1. **Error de conexión a Omnilock**: Verificar credenciales y URL
2. **Problemas de CORS**: Revisar configuración de dominios permitidos
3. **Errores de base de datos**: Verificar conexión y esquema
4. **Tokens JWT expirados**: Verificar configuración de expiración

### Logs de Debug

```bash
# Habilitar logs detallados
B_HANDLE_EXCEPTION_LOGGING=true npm run start:dev
```

## Tabla de servicios y puertos asignados

| Grupo       | Servicio        | Puerto sugerido |
| ----------- | --------------- | --------------- |
| **Grupo 1** | OSAdminService  | `56210`         |
|             | OSAdminWeb      | `56211`         |
| **Grupo 2** | OSAccessService | `56220`         |
|             | OSAccessWeb     | `56221`         |
