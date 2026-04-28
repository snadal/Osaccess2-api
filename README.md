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
API_VERSION=0.37.0

# OSAdmin
OSADMIN_SERVICE_ENV=local   # 'local' | 'production'
OSADMIN_SERVICE_URL_PRODUCTION=https://service.osadmin.cloud
OSADMIN_SERVICE_URL_LOCAL=http://localhost:56210

# Base de datos
DB_SYNCRONIZE=false
DB_SQL_LOGGING=false
TENANT_MIGRATIONS_ENABLED=true
TENANT_MIGRATIONS_TIMEOUT_MS=30000
TENANT_MIGRATIONS_CACHE_TTL_MS=300000
TENANT_MIGRATIONS_TABLE_NAME=typeorm_migrations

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
│   ├── FacilitiesModule   buildings, floors, spaces, sub-spaces, space-tags,
│   │                      card-readers, locks, lock-slots, gateways, gateway-slots
│   ├── AuditModule        lock-slot-records
│   ├── ObservabilityModule http-logs
│   ├── NotificationsModule email-templates
│   ├── OrganizationModule  tenant, extension-settings
│   └── SupportModule      incidence-reports
├── ExtensionsModule   ← API features (consume CoreModule)
│   ├── AuthModule
│   ├── StaffManagementModule
│   ├── HotelManagementModule
│   ├── SessionManagementModule
│   ├── FacilitiesManagementModule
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

#### **Core Module** (`src/modules/core/`)

Contiene toda la lógica de negocio organizada en 8 grupos de dominio. Cada grupo expone sus feature modules a través de un barrel module (`iam.module.ts`, `access.module.ts`, etc.). `CoreModule` solo importa los 8 barrel modules, nunca los feature modules individuales.

Ver [CORE.md](./src/modules/core/CORE.md) para la arquitectura detallada del módulo core.

#### **Health Module** (`src/modules/health/`)

Health check de infraestructura registrado directamente en `AppModule`. Usa `@nestjs/terminus`:

- `GET /v1/health` — memoria heap, memoria RSS, espacio en disco
- Público y sin validación de tenant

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

- `POST /v1/extensions/auth/login` - Inicio de sesión
- `POST /v1/extensions/auth/logout` - Cierre de sesión
- `GET /v1/extensions/session-management/session` - Sesión actual
- `POST /v1/extensions/root/tenant/initialize` - Inicialización de tenant
- `POST /v1/extensions/hotel-management/check-in` - Check-in de huésped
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

> Nota: por la amplitud del servicio, toma Swagger como referencia principal para rutas exactas por módulo.

## Configuración de Desarrollo

### Instalación

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
cp env.sample .env

# Ejecutar en desarrollo
npm run start:dev

# Ejecutar tests
npm run test
npm run test:e2e
```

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

## Monitoreo y Logs

### Health Checks

`GET /v1/health` — endpoint público, sin autenticación ni tenant. Devuelve `200 OK` o `503 Service Unavailable`.

| Check | Descripción |
|-------|-------------|
| `memory_heap` | V8 heap usado vs. límite configurado (`HEALTH_MEMORY_PERCENT`) |
| `memory_rss` | Memoria RSS total del proceso vs. mismo límite |
| `disk` | Uso de disco — alerta si supera el 90% |
| `process` | Uptime, versión de Node, PID |

El límite de memoria se calcula en tiempo de arranque: en producción es `HEALTH_MEMORY_PERCENT`% de la RAM total del sistema; en desarrollo es fijo en 512 MB.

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
