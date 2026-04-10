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
# Configuración básica
API_VERSION=0.19.0
NODE_ENV=development        # 'production' activa reglas de seguridad estrictas
PORT=56220

# Servicios externos
OSADMIN_SERVICE_URL_PRODUCTION=https://service.osadmin.cloud/api
OSADMIN_SERVICE_URL_LOCAL=http://localhost:56210/api
OMNILOCK_SERVICE_URL=https://api.rentandpass.com
OSQUEUE_SERVICE_URL=

# Autenticación
# ⚠️  REQUERIDO en producción: debe ser un secreto fuerte y único.
#     El servicio NO arrancará en producción si este valor está vacío
#     o sigue siendo 'your_jwt_secret'.
#     En desarrollo se permite el valor por defecto pero se emite un warning.
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=30d

# Base de datos
B_DATA_SOURCE_SYNCRONIZE=false
B_DATA_SOURCE_LOGGING=false
B_DATA_SOURCE_SSL=false

# AWS
AWS_ACCESS_KEY_ID=************
AWS_SECRET_ACCESS_KEY=********************************
AWS_REGION=us-east-1
```

## Arquitectura

### Estructura Modular

El servicio está organizado en 4 módulos principales:

#### 1. **Core Module** (`src/modules/core/`)

Módulo principal que contiene todas las entidades y funcionalidades del negocio:

**Entidades Principales:**

### **Tenant** - Configuración Multi-tenant

Tabla principal con la configuración del sistema para cada tenant (hotel/edificio).

Los Tenant se crean y gestionan desde el software paralelo OS Admin 2 Service.

### **Jerarquía de Espacios Físicos:**

```
Zone → Floor → Space → SubSpace → LockSlot → Lock
```

- **Zone** - Zonas del edificio (ej: Ala Norte, Ala Sur)
- **Floor** - Pisos dentro de cada zona
- **Space** - Espacios físicos (habitaciones, áreas comunes)
- **SubSpace** - Sub-espacios dentro de un espacio
- **LockSlot** - Ranuras de cerraduras en cada sub-espacio
- **Lock** - Cerraduras físicas conectadas a las ranuras

### **Jerarquía de Control de Acceso:**

```
User → Permission → Method → Key
```

- **User** - Usuarios del sistema (huéspedes, staff, administradores)
- **Permission** - Permisos de acceso que tiene un usuario
- **Method** - Métodos de acceso (tarjeta, código, llave digital, etc.)
- **Key** - Llaves específicas generadas para cada método

### **Entidad de Auditoría:**

- **LockSlotActivity** - Registro de todas las actividades de acceso
  - Conecta **LockSlot** y **Key** para registrar quién accedió a qué y cuándo

### **Entidades Auxiliares:**

- **Gateway/GatewaySlot** - Gateways de comunicación para cerraduras
- **Encoder** - Codificadores de tarjetas
- **EmailTemplate** - Plantillas de correo para notificaciones

**Funcionalidades:**

- CRUD completo para todas las entidades
- Gestión de permisos granulares
- Sistema de logging y auditoría
- Health checks

#### 2. **Extension Module** (`src/modules/extension/`)

Módulo de extensiones y funcionalidades adicionales:

**Auth Module:**

- Autenticación JWT y API Key
- Guards de autorización por roles
- Estrategias de autenticación múltiples
- Validación de usuarios

**Hotel Management:**

- Funcionalidades específicas para hoteles
- Gestión de check-in/check-out
- Integración con sistemas de reservas

**Passcode Method:**

- Gestión de códigos de acceso
- Generación y validación de códigos

#### 3. **Integration Module** (`src/modules/integration/`)

Módulo de integraciones con servicios externos:

**Omnilock Integration:**

- Gestión de cerraduras Omnilock
- Sincronización de llaves digitales
- Control remoto de cerraduras
- Gestión de passwords y tarjetas
- Comunicación con gateways

**AWS Integration:**

- Envío de emails con SES
- Notificaciones automáticas

**CardOSAccess Integration:**

- Integración con sistema de tarjetas
- Gestión de parámetros de tarjetas

#### 4. **Repository Module** (`src/modules/repository/`)

Módulo de acceso a datos externos y persistencia:

**OSAdmin Integration:**

- Comunicación con servicio OSAdmin
- Unica base de datos por cada tenant
- Sincronización de datos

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

### Autenticación

- `POST /api/auth/login` - Inicio de sesión
- `POST /api/auth/validate` - Validación de usuario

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

- **Swagger UI**: `http://localhost:56220/api/docs`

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

- `GET /api/health` - Estado del servicio
- Verificación de conectividad con servicios externos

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
