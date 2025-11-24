# Vista general de módulos principales

```mermaid
graph LR
  Client[Clientes Web y Servicios] --> API[AppModule NestJS]

  API --> Core[CoreModule]
  API --> Ext[ExtensionsModule]
  API --> Repo[RepositoryModule]
  API --> Int[IntegrationsModule]

  Core --> Repo
  Ext --> Core
  Ext --> Repo
  Int --> Repo
```

## CoreModule – Visión simple

```mermaid
graph LR
  Core[CoreModule]

  Core --> Building[Gestion de edificio]
  Core --> Security[Seguridad]
  Core --> Infra[Infraestructura y soporte]
```

### CoreModule – Flujo básico

```mermaid
sequenceDiagram
  participant C as Cliente
  participant API as AppModule
  participant CORE as CoreModule
  participant MOD as Modulo de dominio
  participant REPO as RepositoryModule
  participant DB as Base de datos

  C->>API: HTTP /core/...
  API->>CORE: Delegar peticion
  CORE->>MOD: Controller y caso de uso
  MOD->>REPO: Operaciones de datos
  REPO->>DB: CRUD
  DB-->>REPO: Resultado
  REPO-->>MOD: Entidades o DTO
  MOD-->>CORE: Respuesta de dominio
  CORE-->>API: DTO de salida
  API-->>C: HTTP Response
```

## ExtensionsModule – Funcionalidades externas (auth, health, hotel, etc.)

```mermaid
flowchart TB
  Ext[ExtensionsModule] --> Auth[AuthModule]
  Ext --> Health[HealthModule]
  Ext --> Hotel[HotelManagementModule]
  Ext --> Passcode[PasscodeMethodModule]
  Ext --> Root[RootModule]

  Auth --> Core[Usa UsersModule]
  Auth --> Repo[Usa RepositoryModule]
```

### ExtensionsModule – Flujo básico

```mermaid
sequenceDiagram
  participant C as Cliente
  participant API as AppModule
  participant EXT as ExtensionsModule
  participant MOD as Modulo de extension
  participant CORE as CoreModule
  participant REPO as RepositoryModule

  C->>API: HTTP /ext/...
  API->>EXT: Delegar peticion
  EXT->>MOD: Controller y caso de uso
  MOD->>CORE: Logica de dominio (si aplica)
  MOD->>REPO: Lectura o escritura de datos
  REPO-->>MOD: Resultado
  MOD-->>EXT: DTO de salida
  EXT-->>API: Respuesta
  API-->>C: HTTP Response
```

---

## RepositoryModule – Acceso a datos

```mermaid
flowchart LR
  Core[CoreModule] --> Repo[RepositoryModule]
  Ext[ExtensionsModule] --> Repo
  Int[IntegrationsModule] --> Repo

  Repo --> OSAdmin[OSAdminTenantModule]
  Repo --> DB[(Base de Datos)]
```

### RepositoryModule – Flujo básico

```mermaid
sequenceDiagram
  participant MOD as Modulo llamante
  participant REPO as RepositoryModule
  participant DB as Base de datos

  MOD->>REPO: Solicitar datos o guardar entidad
  REPO->>DB: Ejecutar consulta o comando
  DB-->>REPO: Resultado (filas afectadas o registros)
  REPO-->>MOD: Entidades de dominio o DTO
```

---

## IntegrationsModule – Integración con Omnilock

```mermaid
flowchart LR
  Core[Locks / Gateways / CardReaders] --> Int[IntegrationsModule]
  Int --> Omnilock[OmnilockModule]
  Omnilock --> ExtSys[Dispositivos / API Omnilock]
```

### IntegrationsModule – Flujo básico

```mermaid
sequenceDiagram
  participant CORE as Modulo Core (ej Locks)
  participant INT as IntegrationsModule
  participant OMNI as OmnilockModule
  participant EXT as Sistema externo Omnilock

  CORE->>INT: Solicitud de integracion
  INT->>OMNI: Adaptar y construir peticion
  OMNI->>EXT: Llamar a API Omnilock
  EXT-->>OMNI: Respuesta de Omnilock
  OMNI-->>INT: Resultado adaptado
  INT-->>CORE: DTO o estado sincronizado
```

---

## AuthModule – Flujo básico de login

```mermaid
sequenceDiagram
  participant C as Cliente
  participant EXT as ExtensionsModule
  participant AUTH as AuthModule
  participant USERS as UsersModule

  C->>EXT: POST /auth/login
  EXT->>AUTH: PostLoginController
  AUTH->>USERS: Buscar y validar usuario
  USERS-->>AUTH: Usuario válido / inválido
  AUTH-->>C: JWT o error 401
```

---

## Flujo general WEB + SERVICE

```mermaid
graph TD
  AdminWeb[DOSAdminWeb] -->|REST| AdminAPI[DOSAdminService]
  AccessWeb[DOSAccessWeb] -->|REST| AccessAPI[DOSAccessService]
  FormWeb[DOSAccessFormWeb] -->|REST| AccessAPI

  AdminAPI --> AdminCore[Admin CoreModule]
  AdminAPI --> AdminExt[Admin ExtensionsModule]
  AdminAPI --> AdminInt[Admin IntegrationsModule]
  AdminCore --> AdminDB[(Admin DB)]

  AccessAPI --> AccessCore[Access CoreModule]
  AccessAPI --> AccessExt[Access ExtensionsModule]
  AccessAPI --> AccessRepo[RepositoryModule]
  AccessAPI --> AccessInt[Access IntegrationsModule]

  AccessCore --> AccessRepo
  AccessRepo --> AccessDB[(Access DB)]
  AccessRepo --> AdminDB

  AccessInt --> Omnilock[OmnilockModule]
  Omnilock --> Devices[Omnilock dispositivos]
```
