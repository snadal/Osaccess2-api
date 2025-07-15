# Arquitectura DOSAccessService

## Descripción General

DOSAccessService es un microservicio desarrollado con NestJS que proporciona funcionalidades de control de acceso para espacios físicos, incluyendo gestión de usuarios, cerraduras, zonas, permisos y autenticación.

## Estructura del Proyecto

### 📁 CARPETAS PRINCIPALES

#### `/dist/`

- **Propósito**: Carpeta de distribución que contiene el código compilado de TypeScript a JavaScript
- **Contenido**: Archivos `.js` y `.map` generados durante el proceso de build
- **Uso**: Esta carpeta se genera automáticamente al ejecutar `npm run build`

#### `/node_modules/`

- **Propósito**: Carpeta que contiene todas las dependencias del proyecto
- **Contenido**: Librerías y paquetes instalados via npm/yarn
- **Uso**: Se genera automáticamente al ejecutar `npm install`
- **Nota**: No se versiona en git (incluida en .gitignore)

#### `/project/`

- **Propósito**: Carpeta de documentación y notas del proyecto
- **Contenido**:
  - `lino-notes/`: Notas personales del desarrollador
  - `danielbarreto-notes.txt`: Notas de Daniel Barreto
  - `env.txt`: Variables de entorno
  - `osaccess-2-aws-ec2-guide.md`: Guía de despliegue en AWS EC2

#### `/src/`

- **Propósito**: Código fuente principal de la aplicación
- **Estructura**:
  - `main.ts`: Punto de entrada de la aplicación
  - `app.module.ts`: Módulo raíz de NestJS
  - `config/`: Configuraciones de la aplicación
  - `lib/`: Librerías y utilidades
  - `types/`: Definiciones de tipos TypeScript
  - `modules/`: Módulos de la aplicación

#### `/test/`

- **Propósito**: Archivos de testing end-to-end
- **Contenido**:
  - `app.e2e-spec.ts`: Tests end-to-end de la aplicación
  - `jest-e2e.json`: Configuración de Jest para tests e2e

### 📄 Archivos de Configuración

#### `package.json`

- **Propósito**: Configuración del proyecto Node.js
- **Contenido**:
  - **Scripts**: Comandos para build, test, lint, etc.
  - **Dependencies**: Librerías de producción
  - **DevDependencies**: Librerías de desarrollo
  - **Jest**: Configuración del framework de testing

**Scripts principales**:

- `npm run build`: Compila el proyecto
- `npm run start:dev`: Ejecuta en modo desarrollo con hot reload
- `npm run test`: Ejecuta tests unitarios
- `npm run test:e2e`: Ejecuta tests end-to-end
- `npm run lint`: Verifica y corrige el estilo del código

#### `tsconfig.json`

- **Propósito**: Configuración del compilador de TypeScript
- **Configuraciones importantes**:
  - `target`: ES2021 (versión de JavaScript objetivo)
  - `outDir`: `./dist` (carpeta de salida)
  - `experimentalDecorators`: true (habilita decoradores)
  - `emitDecoratorMetadata`: true (necesario para NestJS)

#### `tsconfig.build.json`

- **Propósito**: Configuración específica para el proceso de build
- **Uso**: Referenciado durante la compilación

#### `nest-cli.json`

- **Propósito**: Configuración del CLI de NestJS
- **Contenido**:
  - `sourceRoot`: `src` (carpeta raíz del código fuente)
  - `deleteOutDir`: true (elimina la carpeta dist antes de compilar)

#### `.eslintrc.js`

- **Propósito**: Configuración de ESLint para linting del código
- **Uso**: Verifica la calidad y estilo del código TypeScript

#### `.prettierrc`

- **Propósito**: Configuración de Prettier para formateo automático
- **Uso**: Mantiene consistencia en el estilo del código

#### `.gitignore`

- **Propósito**: Define qué archivos ignorar en el control de versiones
- **Incluye**: node_modules, dist, logs, archivos temporales

### 📁 ESTRUCUTRA DE MODULOS (`/src/modules/`)

#### `/CORE/`

Módulos principales del sistema:

- **`auth/`**: Autenticación y autorización
- **`user/`**: Gestión de usuarios
- **`tenant/`**: Gestión de inquilinos/organizaciones
- **`space/`**: Gestión de espacios físicos
- **`zone/`**: Gestión de zonas
- **`floor/`**: Gestión de pisos
- **`lock/`**: Gestión de cerraduras
- **`lock-slot/`**: Gestión de ranuras de cerraduras
- **`lock-slot-activity/`**: Actividad de ranuras de cerraduras
- **`gateway/`**: Gestión de gateways
- **`gateway-slot/`**: Gestión de ranuras de gateways
- **`key/`**: Gestión de llaves
- **`permission/`**: Gestión de permisos
- **`method/`**: Métodos de acceso
- **`log/`**: Sistema de logging
- **`email-template/`**: Plantillas de email
- **`space-tag/`**: Etiquetas de espacios
- **`sub-space/`**: Subespacios
- **`repository/`**: Repositorios de datos
- **`common/`**: Componentes comunes
- **`health/`**: Health checks del sistema

### 📁 SERVICIOS EXTERNOS (`/src/modules/services/`)

#### `/omnilock/`

**Propósito**: Integración completa con el sistema Omnilock para gestión de cerraduras inteligentes

**Submódulos**:

- **`lock/`**: Gestión de cerraduras Omnilock
  - `queries/`: Consultas para obtener información de cerraduras
  - `commands/`: Comandos para controlar cerraduras
- **`signin/`**: Autenticación y sesiones con Omnilock
- **`password/`**: Gestión de contraseñas para cerraduras Omnilock
- **`card/`**: Gestión de tarjetas de acceso Omnilock
- **`gateway/`**: Gestión de gateways Omnilock
- **`manager/`**: Gestión de administradores del sistema Omnilock

#### `/aws/`

**Propósito**: Integración con servicios de Amazon Web Services

**Submódulos**:

- **`ses/`**: Amazon Simple Email Service
  - `post-ses-send-email/`: Endpoint para envío de emails transaccionales
  - Configuración de templates de email
  - Gestión de listas de distribución

#### `/cardosaccess/`

**Propósito**: Servicio especializado para gestión de acceso por tarjetas

**Funcionalidades**:

- **`get-cardupsm-params/`: Parámetros específicos para tarjetas UPSM
  - Configuración de parámetros de tarjetas
  - Validación de formatos de tarjetas
  - Integración con lectores de tarjetas

#### `/osadmin/`

**Propósito**: Servicio de administración centralizada del sistema

**Submódulos**:

- **`tenant/`**: Gestión de inquilinos desde OSAdmin
  - `queries/`: Consultas para gestión de inquilinos
  - Configuración de multi-tenancy
  - Gestión de permisos por inquilino

#### `/SERVICES/`

Servicios externos e integraciones del sistema:

- **`omnilock/`**: Integración con el sistema Omnilock - rentandpass
  - `lock/`: Gestión de cerraduras Omnilock (queries, commands)
  - `signin/`: Autenticación con Omnilock
  - `password/`: Gestión de contraseñas Omnilock
  - `card/`: Gestión de tarjetas Omnilock
  - `gateway/`: Gestión de gateways Omnilock
  - `manager/`: Gestión de administradores Omnilock

- **`aws/`**: Servicios de Amazon Web Services
  - `ses/`: Amazon Simple Email Service para envío de emails
    - `post-ses-send-email/`: Endpoint para envío de emails

- **`cardosaccess/`**: Servicio de acceso por tarjetas
  - `get-cardupsm-params/`: Parámetros para tarjetas UPSM

- **`osadmin/`**: Servicio de administración del sistema
  - `tenant/`: Gestión de inquilinos desde OSAdmin
    - `queries/`: Consultas para inquilinos

#### `/extension/`

Extensiones y funcionalidades adicionales

### 🧪 Testing

#### `app.e2e-spec.ts`

- **Propósito**: Tests end-to-end de la aplicación
- **Contenido**: Prueba que el endpoint raíz (`/`) responde correctamente
- **Framework**: Jest + Supertest
- **Uso**: `npm run test:e2e`

#### `jest-e2e.json`

- **Propósito**: Configuración específica para tests e2e
- **Configuraciones**:
  - `testRegex`: `.e2e-spec.ts$` (archivos de test e2e)
  - `rootDir`: `.` (directorio raíz)
  - `testEnvironment`: `node`

### 🔧 Dependencias Principales

#### Dependencias de Producción

- **@nestjs/***: Framework NestJS y sus módulos
- **@aws-sdk/client-ses**: Cliente AWS SES para emails
- **typeorm**: ORM para base de datos
- **pg**: Driver de PostgreSQL
- **passport**: Autenticación
- **bcrypt**: Encriptación de contraseñas
- **class-validator**: Validación de datos
- **swagger-ui-express**: Documentación de API

#### Dependencias de Desarrollo

- **@nestjs/cli**: CLI de NestJS
- **jest**: Framework de testing
- **eslint**: Linting de código
- **prettier**: Formateo de código
- **typescript**: Compilador de TypeScript

### 🚀 Comandos de Desarrollo

```bash

# Ejecutar en modo desarrollo
npm run start:dev

# formatear código
npm run format

# Compilar para producción
npm run build

# Ejecutar tests
npm run test

# Ejecutar tests e2e
npm run test:e2e

# Verificar estilo de código
npm run lint

# Formatear código
npm run format
```

### 📊 Arquitectura del Sistema

El sistema sigue una arquitectura modular basada en NestJS:

1. **Módulos**: Cada funcionalidad está encapsulada en su propio módulo
2. **Servicios**: Lógica de negocio implementada en servicios
3. **Controladores**: Manejo de requests HTTP
4. **Entidades**: Modelos de datos para TypeORM
5. **DTOs**: Objetos de transferencia de datos
6. **Guards**: Protección de rutas
7. **Interceptors**: Modificación de requests/responses

### 🔐 Seguridad

- **JWT**: Autenticación basada en tokens
- **Passport**: Estrategias de autenticación
- **bcrypt**: Encriptación de contraseñas
- **Guards**: Protección de endpoints
- **Validación**: Validación de datos de entrada

### 📝 Documentación

- **Swagger**: Documentación automática de la API
- **README.md**: Documentación básica del proyecto
- **CHANGELOG.md**: Historial de cambios
- **Notas en /project/**: Documentación adicional del equipo

### 🔌 Arquitectura de Servicios Externos

Los servicios externos siguen un patrón de diseño específico:

#### **Patrón CQRS (Command Query Responsibility Segregation)**

- **Queries**: Operaciones de solo lectura para obtener datos
- **Commands**: Operaciones de escritura para modificar datos
- **Use Cases**: Lógica de negocio específica para cada operación

#### **Integración con Sistemas Externos**

- **Omnilock**: API REST para gestión de cerraduras inteligentes
- **AWS SES**: SDK de AWS para envío de emails
- **CardOSAccess**: Integración con lectores de tarjetas
- **OSAdmin**: Sistema de administración centralizada

#### **Patrones de Comunicación**

- **HTTP/REST**: Para APIs externas
- **SDK**: Para servicios AWS
- **Webhooks**: Para notificaciones en tiempo real
- **Event-Driven**: Para comunicación asíncrona

### 🛡️ Seguridad en Servicios Externos

- **API Keys**: Autenticación con servicios externos
- **JWT Tokens**: Para sesiones con Omnilock
- **AWS IAM**: Permisos para servicios AWS
- **Rate Limiting**: Control de velocidad de requests
- **Encryption**: Encriptación de datos sensibles

Esta arquitectura permite un desarrollo escalable y mantenible, con una clara separación de responsabilidades y un sistema de testing robusto.

## TERMINOS EXTRAS DE DOS ACCESS SERVICE

- **AllowLockOut**: ignora el doble seguro de la cerradura si es true y si es false no abre si hay doble seguro.

## 📚 REFERENCIA DE MARKDOWN

| Propósito           | Sintaxis           | Ejemplo               | Resultado         |
|---------------------|--------------------|-----------------------|-------------------|
| **Negrita**         | `**texto**`        | `**Importante**`      | **Importante**    |
|---------------------|--------------------|-----------------------|-------------------|
| *Cursiva*           | `*texto*`          | `*Nota*`              | *Nota*            |
|---------------------|--------------------|-----------------------|-------------------|
| ~~Tachado~~         | `~~texto~~`        | `~~Obsoleto~~`        | ~~Obsoleto~~      |
|---------------------|--------------------|-----------------------|-------------------|
| `Código en línea`   | `` `código` ``     | `` `npm install` ``   | `npm install`     |
|---------------------|--------------------|-----------------------|-------------------|

## 📊 CODIGOS DE ESTADOS

| Código | Descripción | Estado |
|--------|-------------|--------|
| `-1`   | Tarjetas no compatibles con el hotel | ❌ Error |
| `0`    | Operación exitosa | ✅ Éxito |
| `99`   | Error genérico | ❌ Error |
| `100`  | Firma no válida | ❌ Error |
| `304`  | Espacio insuficiente en el sector | ❌ Error |
| `305`  | Error de cifrado o clave no configurada | ❌ Error |
| `404`  | Grabador no conectado | ❌ Error |
| `9999` | Valor inicial (sin procesar) | ⏳ Pendiente |
