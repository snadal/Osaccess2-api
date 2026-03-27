# OSAccess 2 - Arquitectura Objetivo

## Nota

Este documento conserva parte del recorrido historico del redisenio.

Para el modelo canonico actual de dominio y naming, prevalecen estos documentos:

- `osaccess2-target-schema.md`
- `osaccess2-access-scope-rules.md`
- `osaccess2-state-machines.md`
- `osaccess2-access-schedules-model.md`
- `osaccess2-authorization-and-capabilities.md`
- `osaccess2-permissions-and-capabilities-catalog.md`
- `osaccess2-use-cases-map.md`

Nota adicional:

- donde este documento historico diga `schedulers`, el modelo canonico actual es
  `AccessSchedule` / `access-schedules`

## Contexto

El producto aun no ha salido a mercado y queda margen para hacer una ruptura grande.

Por tanto, esta propuesta **no es una estructura de transicion conservadora**, sino la **arquitectura objetivo recomendada** para llegar a lanzamiento con:

- dominio mas limpio
- reglas de negocio centralizadas
- integraciones reemplazables
- API publica clara
- testing unitario, integracion y e2e bien separados
- menor acoplamiento a NestJS y TypeORM

La idea es rediseñar el backend como un **modular monolith con arquitectura hexagonal**, manteniendo NestJS como framework de composicion, no como centro del diseño.

---

## Objetivos Tecnicos

1. Que el Core no dependa de HTTP.
2. Que el Core no dependa de TypeORM.
3. Que Omnilock, OSAdmin y AWS sean adaptadores reemplazables.
4. Que las extensiones sean la unica puerta de entrada HTTP publica real.
5. Que el testing del dominio no requiera ni DB ni Nest.
6. Que los casos de uso criticos soporten evolucion futura a jobs y asincronia.
7. Que el arbol de carpetas escale sin volverse inmanejable cuando haya decenas de features.

---

## Decision de Diseño

La mejor estructura para este proyecto es:

- **por bounded context** en el primer nivel
- **por feature** dentro de cada contexto
- **por capas hexagonales** dentro de cada feature
- **extensiones separadas** como entrypoints publicos
- **integraciones separadas** como adaptadores de salida
- **shared muy pequeño** como kernel tecnico

No recomiendo:

- un `src/domain`, `src/application`, `src/infrastructure` global para todo el sistema
- un `shared` enorme lleno de logica de negocio
- controllers por todas partes
- entidades TypeORM como modelo de dominio

---

## Estructura Final Recomendada

```text
src/
  main.ts

  app/
    app.module.ts
    bootstrap/
      bootstrap-http.ts
      bootstrap-swagger.ts
    config/
      env/
        env.module.ts
        env.schema.ts
        env.service.ts
      http/
        cors.config.ts
        swagger.config.ts
        versioning.config.ts
      observability/
        logging.config.ts
        monitoring.config.ts

  shared/
    kernel/
      domain/
        aggregate-root.ts
        entity.ts
        value-object.ts
        domain-event.ts
        domain-error.ts
      application/
        use-case.ts
        result.ts
        page.ts
      ports/
        clock.port.ts
        uuid.port.ts
        transaction-manager.port.ts
      testing/
        builder.ts
        fake.ts
    infrastructure/
      nest/
        decorators/
        filters/
        guards/
        interceptors/
        pipes/
      logging/
        logger.port.ts
        nest-logger.adapter.ts
      tracing/
      monitoring/
      testing/
        test-app.factory.ts

  contexts/
    tenant-management/
      tenant/
        domain/
          entities/
            tenant.ts
          value-objects/
            tenant-id.vo.ts
            tenant-subdomain.vo.ts
          services/
            tenant-initialization-policy.service.ts
          ports/
            tenant-repository.port.ts
            tenant-credentials-provider.port.ts
        application/
          dto/
          use-cases/
            get-tenant/
            initialize-tenant/
            update-tenant/
            validate-tenant-access/
          services/
            tenant-context.service.ts
        infrastructure/
          persistence/
            typeorm/
              entities/
                tenant.orm-entity.ts
              repositories/
                tenant-typeorm.repository.ts
              mappers/
                tenant-orm.mapper.ts
          internal-http/
            controllers/
              tenant-test.controller.ts
          modules/
            tenant.context.module.ts

    identity-and-access/
      users/
        domain/
          entities/
            user.ts
          value-objects/
            user-id.vo.ts
            user-email.vo.ts
            user-api-key.vo.ts
          services/
            user-account-policy.service.ts
          ports/
            user-repository.port.ts
            password-hasher.port.ts
            api-key-generator.port.ts
        application/
          dto/
          use-cases/
            create-user/
            update-user/
            get-user/
            list-users/
            deactivate-user/
            change-user-password/
          services/
            user-access-evaluator.service.ts
        infrastructure/
          persistence/
            typeorm/
              entities/
                user.orm-entity.ts
              repositories/
                user-typeorm.repository.ts
              mappers/
                user-orm.mapper.ts
          providers/
            bcrypt/
              bcrypt-password-hasher.adapter.ts
          internal-http/
            controllers/
              users-test.controller.ts
          modules/
            users.context.module.ts

      roles/
        domain/
        application/
        infrastructure/

      profiles/
        domain/
        application/
        infrastructure/

      permissions/
        domain/
          entities/
            permission.ts
          value-objects/
            permission-id.vo.ts
            permission-validity.vo.ts
            permission-scope.vo.ts
          services/
            permission-conflict-policy.service.ts
            permission-method-eligibility.service.ts
            permission-profile-inheritance.service.ts
          ports/
            permission-repository.port.ts
            permission-conflict-reader.port.ts
            permission-scope-reader.port.ts
        application/
          dto/
          use-cases/
            create-permission/
            update-permission/
            get-permission/
            list-permissions/
            invalidate-conflicting-permissions/
            validate-permission-for-method/
          services/
            permission-orchestrator.service.ts
        infrastructure/
          persistence/
            typeorm/
              entities/
                permission.orm-entity.ts
              repositories/
                permission-typeorm.repository.ts
              mappers/
                permission-orm.mapper.ts
          internal-http/
            controllers/
              permissions-test.controller.ts
          modules/
            permissions.context.module.ts

      methods/
        domain/
          entities/
            method.ts
          value-objects/
            method-id.vo.ts
            method-validity.vo.ts
          services/
            method-creation-policy.service.ts
            method-invalidation-policy.service.ts
          ports/
            method-repository.port.ts
            method-key-planner.port.ts
            method-notification-policy.port.ts
        application/
          dto/
          use-cases/
            create-method/
            get-method/
            list-methods/
            invalidate-method/
          services/
            method-issuance.service.ts
        infrastructure/
          persistence/
            typeorm/
              entities/
                method.orm-entity.ts
              repositories/
                method-typeorm.repository.ts
              mappers/
                method-orm.mapper.ts
          internal-http/
            controllers/
              methods-test.controller.ts
          modules/
            methods.context.module.ts

      keys/
        domain/
          entities/
            key.ts
          value-objects/
            key-id.vo.ts
            key-status.vo.ts
          services/
            key-recording-policy.service.ts
            key-invalidation-policy.service.ts
          ports/
            key-repository.port.ts
            credential-recorder.port.ts
            key-job-dispatcher.port.ts
        application/
          dto/
          use-cases/
            create-key/
            record-key/
            get-key/
            list-keys/
            invalidate-key/
            mark-key-as-failed/
          services/
            key-recording-orchestrator.service.ts
        infrastructure/
          persistence/
            typeorm/
              entities/
                key.orm-entity.ts
              repositories/
                key-typeorm.repository.ts
              mappers/
                key-orm.mapper.ts
          internal-http/
            controllers/
              keys-test.controller.ts
          modules/
            keys.context.module.ts

      auth/
        domain/
        application/
        infrastructure/

    physical-access/
      buildings/
        domain/
        application/
        infrastructure/
      floors/
        domain/
        application/
        infrastructure/
      spaces/
        domain/
        application/
        infrastructure/
      sub-spaces/
        domain/
        application/
        infrastructure/
      locks/
        domain/
        application/
        infrastructure/
      lock-slots/
        domain/
        application/
        infrastructure/
      gateways/
        domain/
        application/
        infrastructure/
      gateway-slots/
        domain/
        application/
        infrastructure/
      card-readers/
        domain/
        application/
        infrastructure/
      space-tags/
        domain/
        application/
        infrastructure/

    operations/
      jobs/
        domain/
          entities/
            job.ts
          ports/
            job-repository.port.ts
            job-runner.port.ts
        application/
          use-cases/
            create-job/
            list-jobs/
            mark-job-as-processing/
            mark-job-as-failed/
            mark-job-as-completed/
        infrastructure/
          persistence/
            typeorm/
          modules/
            jobs.context.module.ts

      schedulers/
        domain/
        application/
        infrastructure/

      incidence-reports/
        domain/
        application/
        infrastructure/

      email-templates/
        domain/
        application/
        infrastructure/

      http-logs/
        domain/
        application/
        infrastructure/

      extension-settings/
        domain/
        application/
        infrastructure/

  extensions/
    auth/
      entrypoints/
        http/
          controllers/
            auth.controller.ts
          dto/
            login.request.ts
            validate-session.request.ts
          presenters/
            auth.presenter.ts
      application/
        use-cases/
          login/
          validate-session/
      modules/
        auth.extension.module.ts

    hotel-management/
      entrypoints/
        http/
          controllers/
            hotel-management-users.controller.ts
            hotel-management-permissions.controller.ts
            hotel-management-methods.controller.ts
          dto/
          presenters/
      application/
        use-cases/
          hotel-check-in/
          hotel-check-out/
          hotel-create-guest-access/
          hotel-send-access-credentials/
      modules/
        hotel-management.extension.module.ts

    staff-management/
      entrypoints/
        http/
          controllers/
            staff-management-users.controller.ts
            staff-management-permissions.controller.ts
            staff-management-methods.controller.ts
          dto/
          presenters/
      application/
        use-cases/
          create-staff-user/
          assign-staff-permission/
          issue-staff-credential/
      modules/
        staff-management.extension.module.ts

    root/
      entrypoints/
        http/
          controllers/
      application/
        use-cases/
      modules/
        root.extension.module.ts

    monitoring/
      entrypoints/
        http/
          controllers/
      application/
        use-cases/
      modules/
        monitoring.extension.module.ts

    facilities-management/
      entrypoints/
        http/
          controllers/
      application/
        use-cases/
      modules/
        facilities-management.extension.module.ts

    session-management/
      entrypoints/
        http/
          controllers/
      application/
        use-cases/
      modules/
        session-management.extension.module.ts

    debug-tools/
      entrypoints/
        http/
          controllers/
      application/
        use-cases/
      modules/
        debug-tools.extension.module.ts

  integration-modules/
    osadmin/
      outbound/
        http/
          osadmin-http.client.ts
        adapters/
          osadmin-tenant-credentials.adapter.ts
      modules/
        osadmin-integration.module.ts

    omnilock/
      outbound/
        http/
          omnilock-http.client.ts
        credentials/
          omnilock-credentials.provider.ts
        adapters/
          omnilock-mobile-key-recorder.adapter.ts
          omnilock-pin-code-recorder.adapter.ts
          omnilock-keycard-on-lock-recorder.adapter.ts
          omnilock-user-provisioning.adapter.ts
          omnilock-lock-reader.adapter.ts
      modules/
        omnilock-integration.module.ts

    aws-ses/
      outbound/
        adapters/
          aws-ses-mailer.adapter.ts
      modules/
        aws-ses-integration.module.ts

    cardosaccess/
      outbound/
        adapters/
          cardosaccess-keycard-recorder.adapter.ts
      modules/
        cardosaccess-integration.module.ts
```

---

## Regla de Dependencias

Las dependencias permitidas deben ser estas:

```text
extensions -> contexts
extensions -> integration-modules

contexts/application -> contexts/domain
contexts/infrastructure -> contexts/application
contexts/infrastructure -> contexts/domain

integration-modules -> shared
integration-modules -> contexts/domain (solo puertos/contratos)

shared -> nadie de negocio
```

Reglas estrictas:

- `domain` no importa nada de `infrastructure`
- `domain` no importa nada de `extensions`
- `application` no importa Nest controllers ni TypeORM
- `extensions` no acceden directamente a TypeORM
- `integration-modules` no conocen casos de uso concretos del negocio

---

## Regla de API Publica

### Publico real

Solo vive en:

```text
src/extensions/*/entrypoints/http/*
```

### Interno o test

Si se quieren mantener endpoints del core o integraciones para pruebas manuales:

```text
contexts/*/*/infrastructure/internal-http/*
integration-modules/*/internal-http/*
```

Pero esos endpoints:

- no forman parte del producto publico
- no deben aparecer como API estable
- deberian poder desactivarse por entorno

---

## Papel de las Extensions

Las `extensions` no deben modelarse como un dominio distinto del core.

Deben modelarse como:

- variantes de casos de uso
- lenguaje de producto
- puertas de entrada HTTP publicas
- composicion de flujos sobre el mismo dominio nuclear

### Interpretacion correcta

Ejemplos:

- `hotel-management` muestra `Reservations`
- `staff-management` muestra `Members`
- futuras verticales podran mostrar otros conceptos de producto

Pero por debajo, todas esas variantes deben apoyarse en el mismo core:

- `User`
- `AccessProfile`
- `Access`
- `Credential`
- `CredentialGrant`

### Ejemplos de traduccion de lenguaje

#### Hotel

- `Reservation` = normalmente un `Access` individual
- `Guest` = normalmente un `User` del contexto hotel
- `Guest credential issuance` = emision de `Credential`

#### Staff

- `Member` = `User`
- `Member access` = `Access` individual o basado en `AccessProfile`
- `Member credential issuance` = emision de `Credential`

### Regla recomendada

Las `extensions` pueden:

- renombrar conceptos para la UX
- aplicar validaciones especificas del vertical
- componer varios casos de uso del core
- imponer politicas especificas

Las `extensions` no deben:

- redefinir las entidades nucleares
- duplicar logica de negocio central
- introducir otro modelo paralelo de autorizacion fisica

---

## Regla de Dominio

### Dominio puro

En `domain/` solo puede haber:

- entidades
- value objects
- servicios de dominio
- eventos
- puertos

No puede haber:

- DTOs HTTP
- `@Controller`
- `@Injectable` de Nest si no es estrictamente necesario
- `Repository` de TypeORM
- `Request`
- `axios`

### Entidades ORM separadas

En esta arquitectura, las entidades ORM y las entidades de dominio deben separarse.

Ejemplo:

- `domain/entities/user.ts`
- `infrastructure/persistence/typeorm/entities/user.orm-entity.ts`

Esto evita que el modelo de negocio quede cautivo del ORM.

---

## Diseño por Feature

La unidad principal de crecimiento es la feature.

Cada feature debe tener este patron:

```text
feature/
  domain/
  application/
  infrastructure/
```

### `domain/`

- reglas invariantes
- comportamiento de negocio
- puertos

### `application/`

- orquestacion de casos de uso
- coordinacion entre repositorios y puertos
- transformacion entre entrada de extensiones y dominio

### `infrastructure/`

- repositorios TypeORM
- mappers ORM
- wiring Nest
- controllers internos de soporte si hacen falta

---

## Diseño Especial para Este Proyecto

Hay cuatro zonas donde el diseño debe ser especialmente fuerte.

### 1. Tenant Resolution

La resolucion del tenant no debe estar repartida entre guard, interceptor y repositorio.

Debe existir un servicio de aplicacion o infraestructura central:

```text
tenant-context.service.ts
```

Responsabilidades:

- leer `x-tenant-id`
- resolver credenciales
- obtener o crear conexion tenant-aware
- exponer contexto al request

### 2. Permission / Method / Key

Este es el corazon del producto y debe modelarse como pipeline:

```text
Permission -> Method -> Key
```

Con reglas claras:

- `Permission` decide si el acceso puede existir
- `Method` decide como se materializa
- `Key` representa la credencial emitida

Las integraciones externas no deben decidir las reglas. Solo ejecutarlas.

### 3. Omnilock Integration

Omnilock no debe estar mezclado en `CreateKeyUseCase`.

Debe entrar por puertos tipo:

- `CredentialRecorderPort`
- `LockReaderPort`
- `RemoteUserProvisioningPort`

Y salir por adapters concretos.

### 4. Jobs

Aunque hoy no metamos colas reales, el diseño debe dejar preparado el camino.

Los procesos que deberian poder pasar a jobs mas adelante son:

- grabacion de claves
- invalidacion de claves
- envio de emails
- sincronizacion de cerraduras
- inicializacion tenant

Por eso `operations/jobs` debe existir desde el inicio.

### 5. Provisionado asincrono por `CredentialGrant`

En este dominio, la ejecucion real contra cerraduras no siempre ocurre de forma inmediata ni fiable.

Puede fallar por:

- falta de cobertura
- bloqueo de la cerradura o gateway
- concurrencia de peticiones
- indisponibilidad temporal del servicio remoto

Por ello, el tracking operacional no debe vivir solo en `Credential` ni solo en logs.

Debe existir una entidad de trabajo operacional:

- `Job`

Y debe colgar principalmente de:

- `CredentialGrant`

Porque el trabajo real que se encola es normalmente:

- agregar grant
- actualizar grant
- eliminar / invalidar grant

No se encola solo “una credencial” abstracta, sino operaciones concretas sobre grants.

---

## Modelo de Dominio Canonico

Como decision de negocio y lenguaje ubicuo, el modelo principal debe expresarse con estos nombres:

- `Role`
- `AccessProfile`
- `Access`
- `AccessScope`
- `Credential`
- `CredentialGrant`
- `ProvisioningTask`

Estos nombres sustituyen conceptualmente a parte del naming actual:

- `Role` se mantiene
- `Profile` debe evolucionar a `AccessProfile`
- `Permission` debe evolucionar a `Access`
- las relaciones de alcance fisico deben evolucionar a `AccessScope`
- `Method` debe evolucionar a `Credential`
- `Key` debe evolucionar a `CredentialGrant`
- `Job` debe evolucionar a `ProvisioningTask`

### Significado de cada entidad

#### `Role`

Permisos de acceso al software.

Ejemplos:

- administrador
- recepcionista
- mantenimiento
- root

No representa acceso fisico.

#### `AccessProfile`

Plantilla reusable de acceso fisico.

Representa una definicion reutilizable del alcance fisico y, opcionalmente, de la temporalidad por defecto.

Ejemplos:

- personal de limpieza planta 2
- mantenimiento edificio A
- recepcion nocturna

No es una credencial ni una autorizacion emitida a una persona concreta.

#### `Access`

Autorizacion fisica temporal asignada a un usuario.

Representa:

- a donde puede acceder una persona
- durante que ventana temporal
- si esa autorizacion es individual o deriva de un `AccessProfile`

Es la entidad central de autorizacion fisica.

#### `AccessScope`

Unidad declarativa de alcance autorizado.

Representa cada target de negocio que forma parte de un `Access` o de un `AccessProfile`.

Puede apuntar a:

- edificio
- piso
- espacio
- subespacio
- lock slot

Su objetivo es representar el **alcance de negocio autorizado**, no la unidad tecnica materializada.

#### `Credential`

Credencial emitida para ejercer un `Access`.

Representa la instancia emitida al usuario:

- tarjeta
- pin
- mobile key
- futuras credenciales

Incluye el tipo de credencial, su estado operativo y su ventana de validez efectiva.

#### `CredentialGrant`

Unidad tecnica concreta derivada de una `Credential`.

Representa cada objetivo final materializado de acceso.

En el modelo canonico recomendado, un `CredentialGrant` siempre apunta a **un solo `LockSlot`**.

Eso significa:

- una credencial puede generar muchos grants
- cada grant representa una puerta o ranura concreta
- incluso si el proveedor materializa por edificio o por piso, internamente el dominio sigue sabiendo que la credencial cubre un conjunto concreto de `LockSlot`

Es la unidad mas cercana a la ejecucion real sobre cerraduras y dispositivos.

#### `ProvisioningTask`

Trabajo operacional asociado al provisionado real de un `CredentialGrant`.

Representa cada intento de:

- agregar grant
- actualizar grant
- eliminar grant
- invalidar grant

contra servicios remotos, gateways o cerraduras.

Este nombre es preferible a `Job` porque expresa mejor su papel de negocio tecnico dentro del dominio operacional.

---

## Cadena de Negocio Principal

La cadena principal del sistema debe leerse asi:

```text
User
  -> Role
  -> AccessProfile (opcional)
  -> Access
  -> AccessScope
  -> Credential
  -> CredentialGrant
  -> ProvisioningTask
  -> LockSlotRecord
```

### Lectura semantica

- `Role`: que puede hacer en el software
- `AccessProfile`: plantilla reusable de acceso fisico
- `Access`: que acceso fisico tiene autorizado y durante cuanto tiempo
- `AccessScope`: sobre que targets del mundo fisico recae la autorizacion
- `Credential`: con que credencial se ejerce el acceso
- `CredentialGrant`: que objetivos concretos cubre esa credencial
- `ProvisioningTask`: que trabajos operacionales se han intentado ejecutar sobre cada grant
- `LockSlotRecord`: que ocurrio realmente en la puerta o cerradura

---

## Reglas de Negocio Derivadas

### 1. Separacion entre software y fisico

`Role` y `Access` no deben mezclarse:

- `Role` gobierna permisos del sistema
- `Access` gobierna autorizacion fisica

### 2. `AccessProfile` no es un perfil de usuario generico

`AccessProfile` debe modelarse como una plantilla de acceso fisico, no como un "perfil" ambiguo de usuario.

### 3. `Access` es la autorizacion, no la credencial

Un `Access` puede existir sin `Credential`.

Ejemplo:

- un staff tiene acceso autorizado
- pero aun no se le ha emitido tarjeta, pin o mobile key

### 4. `Credential` es la emision

Una `Credential` siempre cuelga de un `Access`.

Puede haber varias `Credential` para un mismo `Access`.

Ejemplos:

- tarjeta + pin
- mobile key + tarjeta
- reemision por perdida

### 5. `CredentialGrant` es la materializacion tecnica

Una `Credential` puede dar lugar a uno o muchos `CredentialGrant`.

Ejemplos:

- un huesped de hotel: varios grants por cerradura concreta
- un staff con tarjeta MIFARE: una sola credencial que termina cubriendo muchos `LockSlot`

### 6. `CredentialGrant` siempre es 1 a 1 con `LockSlot`

Esta es una decision canonica importante.

Aunque algunos proveedores o modos de grabacion permitan:

- grabar por edificio
- grabar por piso
- grabar de forma agregada

el dominio interno debe expandir el alcance efectivo hasta la unidad final fisica:

- `LockSlot`

Por tanto:

- un `CredentialGrant` referencia un unico `LockSlot`
- una `Credential` puede tener tantos `CredentialGrant` como `LockSlot` cubiertos

Esto se recomienda porque:

- simplifica auditoria
- simplifica invalidacion
- simplifica reporting
- unifica hotel, staff, pin, mobile key y tarjetas
- evita que el modelo quede atado al detalle tecnico de cada proveedor

### 7. El alcance de negocio y la materializacion tecnica no son lo mismo

- `Access` expresa el alcance autorizado
- `AccessScope` expresa los targets autorizados
- `CredentialGrant` expresa el alcance materializado

Esto es especialmente importante en vuestro dominio porque:

- algunas credenciales se emiten cerradura a cerradura
- otras se pueden grabar por edificio o piso

### 8. La expansion a `LockSlot` ocurre en la emision

Flujo recomendado:

1. `AccessProfile` define un conjunto de `AccessScope`
2. `Access` hereda o define su propio conjunto de `AccessScope`
3. al emitir una `Credential`, el sistema resuelve esos scopes hasta `LockSlot`
4. se crean tantos `CredentialGrant` como `LockSlot` efectivos

Si el proveedor materializa tecnicamente de forma agrupada, eso se modela como detalle de infraestructura o de provisionado, no como cambio del modelo de dominio.

### 9. Los `Job` modelan el estado de provisionado real

`CredentialGrant` representa el grant deseado y su estado de negocio/tecnico resumido.

`ProvisioningTask` representa cada intento operativo concreto contra la infraestructura externa.

Eso permite:

- reintentos
- trazabilidad
- control de concurrencia
- diagnostico de fallos
- colas por grant

---

## Implicacion para la Arquitectura

Toda la nueva arquitectura debe girar en torno a este lenguaje ubicuo:

- los contexts
- los casos de uso
- los puertos
- los tests
- los nombres de carpetas
- la documentacion

deben usar preferentemente:

- `Role`
- `AccessProfile`
- `Access`
- `Credential`
- `CredentialGrant`

Este cambio de lenguaje es importante porque reduce confusion respecto a los nombres actuales:

- `Permission` es ambiguo frente a permisos del software
- `Method` suena a tipo, no a credencial emitida
- `Key` suena demasiado generico para la unidad tecnica real

---

## Naming de Carpetas Futuras

Las features principales del nuevo core deberian quedar asi:

```text
contexts/
  identity-and-access/
    roles/
    access-profiles/
    accesses/
    access-scopes/
    credentials/
    credential-grants/
  operations/
    provisioning-tasks/
```

---

## Nota de Migracion

Durante la refactorizacion, puede mantenerse compatibilidad temporal con el naming antiguo, pero el naming objetivo del dominio debe ser el indicado arriba.

---

## Modelo Relacional Recomendado

## `AccessProfile`

Entidad plantilla reusable.

Campos recomendados:

- `id`
- `name`
- `description`
- `isActive`
- `defaultValidFrom` nullable
- `defaultValidTo` nullable

Relaciones:

- `AccessProfile` 1..N `AccessScope`
- `AccessProfile` 1..N `User` opcional
- `AccessProfile` 1..N `Access`

## `Access`

Entidad de autorizacion fisica temporal.

Campos recomendados:

- `id`
- `userId`
- `accessProfileId` nullable
- `sourceType`
  - `INDIVIDUAL`
  - `PROFILE_BASED`
- `status`
  - `ACTIVE`
  - `EXPIRED`
  - `INVALIDATED`
  - `PENDING`
- `validFrom`
- `validTo`
- `isReserved`
- `confirmedAt`
- `checkInAt`
- `checkOutAt`
- `createdByUserId`

Relaciones:

- `Access` N..1 `User`
- `Access` N..1 `AccessProfile` opcional
- `Access` 1..N `AccessScope`
- `Access` 1..N `Credential`

## `AccessScope`

Entidad de alcance autorizado.

Campos recomendados:

- `id`
- `accessId` nullable
- `accessProfileId` nullable
- `scopeType`
  - `BUILDING`
  - `FLOOR`
  - `SPACE`
  - `SUB_SPACE`
  - `LOCK_SLOT`
- `targetId`

Reglas:

- un scope pertenece o a un `Access` o a un `AccessProfile`
- nunca a ambos al mismo tiempo

## `Credential`

Entidad de credencial emitida.

Campos recomendados:

- `id`
- `accessId`
- `type`
  - `MIFARE_ON_CARD`
  - `CARD_ON_LOCK`
  - `PIN`
  - `MOBILE_KEY`
- `status`
  - `PENDING`
  - `ISSUED`
  - `PARTIAL`
  - `FAILED`
  - `INVALIDATED`
- `validFrom`
- `validTo`
- `externalId`
- `value`
- `issuedAt`
- `failedAt`
- `invalidatedAt`
- `metadata`

Relaciones:

- `Credential` N..1 `Access`
- `Credential` 1..N `CredentialGrant`

## `CredentialGrant`

Entidad de grant tecnico concreto.

Campos recomendados:

- `id`
- `credentialId`
- `lockSlotId`
- `status`
  - `PENDING`
  - `RECORDED`
  - `FAILED`
  - `INVALIDATED`
- `externalId`
- `value`
- `attempts`
- `error`
- `recordedAt`
- `invalidatedAt`
- `metadata`

Relaciones:

- `CredentialGrant` N..1 `Credential`
- `CredentialGrant` N..1 `LockSlot`

Regla canonica:

- un `CredentialGrant` referencia exactamente un `LockSlot`
- una `Credential` puede tener muchos `CredentialGrant`

## `ProvisioningTask`

Entidad de trabajo operacional asociado al provisionado de un `CredentialGrant`.

Campos recomendados:

- `id`
- `credentialGrantId`
- `type`
  - `ADD_GRANT`
  - `UPDATE_GRANT`
  - `DELETE_GRANT`
  - `INVALIDATE_GRANT`
- `status`
  - `PENDING`
  - `PROCESSING`
  - `FAILED`
  - `COMPLETED`
  - `CANCELLED`
- `queueName`
- `attempt`
- `maxAttempts`
- `payload`
- `error`
- `createdAt`
- `startedAt`
- `finishedAt`
- `nextRetryAt`

Relaciones:

- `ProvisioningTask` N..1 `CredentialGrant`

Regla recomendada:

- los trabajos se generan por grant, no por credencial completa
- una misma `Credential` puede producir multiples grants y multiples jobs
- el estado agregado de una `Credential` se calcula a partir del estado de sus grants

---

## Frontera entre Core y Extensions

La barrera correcta para este producto es:

- `core` contiene entidades y capacidades nucleares reutilizables
- `extensions` no tienen entidades propias de base de datos
- `extensions` usan `core` e `integration-modules` para acotar el sistema a un vertical concreto

Esto significa que:

- hotel
- staff
- office
- hospital
- apartamentos turisticos

no deben crear modelos paralelos del dominio principal.

Deben construir variantes de flujo sobre:

- `User`
- `Role`
- `AccessProfile`
- `Access`
- `AccessScope`
- `Credential`
- `CredentialGrant`
- `ProvisioningTask`

### Regla maestra

Si algo responde a:

- "que sabe hacer el sistema en cualquier vertical"

va al `core`.

Si algo responde a:

- "como usa este vertical esas capacidades"

va a `extensions`.

---

## Casos de Uso del Core

El `core` debe exponer casos de uso atomicos y reutilizables.

No deben llamarse:

- `check-in`
- `member-editor`
- `reservation-flow`

porque eso es lenguaje de producto.

Deben llamarse en terminos nucleares del dominio.

### `roles`

- `create-role`
- `update-role`
- `get-role`
- `list-roles`
- `deactivate-role`

### `users`

- `create-user`
- `update-user`
- `get-user`
- `list-users`
- `deactivate-user`
- `change-user-password`
- `assign-role-to-user`
- `assign-access-profile-to-user`

### `access-profiles`

- `create-access-profile`
- `update-access-profile`
- `get-access-profile`
- `list-access-profiles`
- `deactivate-access-profile`
- `replace-access-profile-scopes`

### `accesses`

- `create-access`
- `update-access`
- `get-access`
- `list-accesses`
- `deactivate-access`
- `invalidate-access`
- `validate-access`
- `assign-access-profile-to-access`

### `access-scopes`

- `replace-access-scopes`
- `resolve-access-scopes-to-lock-slots`
- `validate-access-scopes`

### `credentials`

- `create-credential`
- `issue-credential`
- `get-credential`
- `list-credentials`
- `invalidate-credential`
- `reissue-credential`

### `credential-grants`

- `create-credential-grant`
- `create-credential-grants-from-access`
- `get-credential-grant`
- `list-credential-grants`
- `invalidate-credential-grant`
- `mark-credential-grant-recorded`
- `mark-credential-grant-failed`

### `provisioning-tasks`

- `schedule-provisioning-task`
- `get-provisioning-task`
- `list-provisioning-tasks`
- `mark-provisioning-task-processing`
- `mark-provisioning-task-failed`
- `mark-provisioning-task-completed`
- `retry-provisioning-task`

### `lock-slot-records`

- `register-lock-slot-record`
- `list-lock-slot-records`
- `get-lock-slot-record`

---

## Casos de Uso de Extensions

Las `extensions` deben componer varios casos del core y aplicar lenguaje de producto, restricciones y validaciones especificas del vertical.

## `extensions/hotel-management`

Representa el vertical hotelero y similares orientados a estancia.

Lenguaje de producto:

- `Guest`
- `Reservation`
- `Check-in`
- `Check-out`

Pero por debajo usa `User`, `Access`, `Credential`.

### Casos de uso recomendados

- `hotel-create-reservation`
- `hotel-confirm-reservation`
- `hotel-check-in`
- `hotel-check-out`
- `hotel-issue-guest-credentials`
- `hotel-regenerate-guest-credential`
- `hotel-list-reservations`
- `hotel-list-guests`

### Ejemplo de composicion

`hotel-check-in` puede componer:

- `create-user`
- `create-access`
- `replace-access-scopes`
- `create-credential`
- `create-credential-grants-from-access`
- `schedule-provisioning-task`

### Restricciones tipicas de hotel

- un guest no deberia tener acceso abierto por edificio
- normalmente el acceso se limita a cerraduras concretas
- puede incluir areas comunes controladas
- el flujo esta orientado a estancia temporal

## `extensions/staff-management`

Representa el vertical de personal interno o miembros operativos.

Lenguaje de producto:

- `Member`
- `Member access`
- `Member credential`

### Casos de uso recomendados

- `staff-create-member`
- `staff-update-member`
- `staff-assign-access-profile`
- `staff-create-member-access`
- `staff-edit-member-access`
- `staff-issue-member-credential`
- `staff-reissue-member-credential`
- `staff-revoke-member-credential`
- `staff-list-members`

### Ejemplo de composicion

`staff-create-member` puede componer:

- `create-user`
- `assign-role-to-user`
- `assign-access-profile-to-user`
- opcionalmente `create-access`

### Restricciones tipicas de staff

- puede tener accesos amplios por piso o edificio
- puede heredar de `AccessProfile`
- no existe el concepto de `check-in`

## `extensions/office-management`

Representa verticales orientados a oficina, coworking o espacios recurrentes.

No comparte el flujo hotelero.

### Casos de uso recomendados

- `office-register-person`
- `office-assign-area-access`
- `office-issue-access-credential`
- `office-revoke-access`
- `office-list-access-holders`

### Restricciones tipicas de office

- no hay `Reservation` ni `Check-in`
- el acceso puede ser recurrente o permanente
- puede combinar areas comunes y privadas de forma distinta al hotel

---

## Validaciones Universales vs Validaciones de Extension

## Validaciones universales del Core

Deben vivir en `core`:

- validez temporal de `Access`
- coherencia de `AccessScope`
- expansion de scopes a `LockSlot`
- compatibilidad entre `Credential.type` y su emision
- estados de `Credential`, `CredentialGrant` y `ProvisioningTask`
- invalidacion y expiracion
- consistencia entre grants y lock slots

## Validaciones de `extensions`

Deben vivir en cada extension:

- hotel: un guest no tiene `check-in` por edificio completo
- hotel: una reserva implica cierto tipo de temporalidad
- staff: puede nacer con acceso vacio o basado en perfil
- staff: un member puede tener acceso por piso
- office: no existe `check-in`

---

## Mapa de Carpetas para Core y Extensions

### Core

```text
contexts/
  identity-and-access/
    roles/
      application/
        use-cases/
    users/
      application/
        use-cases/
    access-profiles/
      application/
        use-cases/
    accesses/
      application/
        use-cases/
    access-scopes/
      application/
        use-cases/
    credentials/
      application/
        use-cases/
    credential-grants/
      application/
        use-cases/
  operations/
    provisioning-tasks/
      application/
        use-cases/
    lock-slot-records/
      application/
        use-cases/
```

### Extensions

```text
extensions/
  hotel-management/
    application/
      use-cases/
        hotel-create-reservation/
        hotel-confirm-reservation/
        hotel-check-in/
        hotel-check-out/
        hotel-issue-guest-credentials/

  staff-management/
    application/
      use-cases/
        staff-create-member/
        staff-update-member/
        staff-assign-access-profile/
        staff-create-member-access/
        staff-issue-member-credential/

  office-management/
    application/
      use-cases/
        office-register-person/
        office-assign-area-access/
        office-issue-access-credential/
```

---

## Estructura de Tests Recomendada

Ahora mismo este punto es importante de verdad. Si vais a romper arquitectura, hay que rehacer testing a la vez.

## Estructura Final de Tests

```text
test/
  unit/
    contexts/
      tenant-management/
        tenant/
      identity-and-access/
        users/
        permissions/
        methods/
        keys/
      physical-access/
      operations/
    extensions/
      auth/
      hotel-management/
      staff-management/

  integration/
    contexts/
      tenant-management/
      identity-and-access/
      physical-access/
      operations/
    integration-modules/
      osadmin/
      omnilock/
      aws-ses/
      cardosaccess/

  e2e/
    public-api/
      auth/
      hotel-management/
      staff-management/
      root/
    internal-api/
      debug-tools/
      monitoring/

  fixtures/
    tenants/
    users/
    permissions/
    methods/
    keys/

  factories/
    tenant.factory.ts
    user.factory.ts
    permission.factory.ts
    method.factory.ts
    key.factory.ts

  fakes/
    fake-clock.ts
    fake-uuid-generator.ts
    fake-user-repository.ts
    fake-permission-repository.ts
    fake-credential-recorder.ts
    fake-mailer.ts

  helpers/
    build-test-app.ts
    seed-test-tenant.ts
    create-auth-token.ts
```

---

## Estrategia de Testing

### Unit

Prueban:

- entidades de dominio
- value objects
- servicios de dominio
- use cases con fakes

No usan:

- Nest app
- DB real
- HTTP
- Omnilock

### Integration

Prueban:

- repositorios TypeORM
- adapters externos mockeados o stub
- wiring por modulo/contexto

Pueden usar:

- Postgres real de test o contenedor
- Nest testing module

### E2E

Prueban solo:

- extensiones publicas
- autenticacion
- flujos completos de negocio

No deben basarse en datos manuales preexistentes.

Cada suite debe crear y limpiar su propio estado.

---

## Convencion de Naming para Tests

### Unit

```text
create-permission.use-case.spec.ts
permission-conflict-policy.service.spec.ts
user-email.vo.spec.ts
```

### Integration

```text
permission-typeorm.repository.int-spec.ts
omnilock-mobile-key-recorder.adapter.int-spec.ts
```

### E2E

```text
hotel-check-in.e2e-spec.ts
staff-create-method.e2e-spec.ts
auth-login.e2e-spec.ts
```

---

## Que Romperia Ahora Sin Miedo

Si vais a rehacer en serio, yo romperia estas cosas ya:

1. `src/modules/core`, `src/modules/extensions`, `src/modules/integrations` como eje principal.
   Mantendria compatibilidad solo el tiempo minimo.

2. Entidades TypeORM usadas como modelo de negocio.

3. `RepositoryService` request-scoped como acceso generico universal.

4. Controllers dentro de cada use-case del core.

5. Integraciones invocadas directamente desde casos de uso de negocio sin puertos.

6. E2E basados en datos manuales existentes.

7. Falta total de tests unitarios.

---

## Primera Ola de Migracion Recomendada

Si se va a hacer de verdad bien, el primer corte deberia ser:

### Core critico

- `tenant`
- `permissions`
- `methods`
- `keys`

### API publica

- `extensions/auth`
- `extensions/hotel-management`
- `extensions/staff-management`

### Integraciones minimas

- `integration-modules/osadmin`
- `integration-modules/omnilock`
- `integration-modules/aws-ses`

### Testing

- factories
- fakes
- unit tests del dominio de `permissions`, `methods`, `keys`
- e2e nuevos de auth + hotel/staff flows

---

## Recomendacion Final

La mejor arquitectura posible para este proyecto, dado el momento en el que estais, es:

- **modular monolith**
- **hexagonal**
- **boundaries por context**
- **API publica solo en extensions**
- **dominio puro**
- **ORM separado del dominio**
- **integraciones como adapters**
- **testing en tres niveles desde el inicio**

No intentaria una solucion a medias. Con mes y medio y sin salida aun, compensa mucho mas construir un nucleo correcto que seguir creciendo encima de una base que ya os esta mostrando limites.

---

## Siguiente Paso Recomendado

El siguiente paso con mas valor ya no es discutir mas teoria, sino definir la **estructura exacta de carpetas y modulos** para:

1. `tenant`
2. `permissions`
3. `methods`
4. `keys`
5. `extensions/auth`
6. `extensions/hotel-management`
7. `extensions/staff-management`

Si quieres, en el siguiente mensaje te dejo esos 7 arboles exactos, listos para empezar a crear carpetas y mover codigo.  
