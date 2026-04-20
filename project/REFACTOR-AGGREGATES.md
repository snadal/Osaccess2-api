# Refactor: DDD Aggregates + Domain Events

## Contexto

El proyecto actualmente tiene **31 `forwardRef`** distribuidos en 12 módulos del core. Esto es consecuencia de que los módulos NestJS están organizados por entidad (un módulo por tabla), lo que genera dependencias circulares naturales en un dominio con relaciones bidireccionales.

La solución es reorganizar los módulos siguiendo **DDD Aggregates**: agrupar entidades que forman una unidad de consistencia bajo un Aggregate Root, y usar **Domain Events** para la comunicación entre aggregates.

---

## Aggregates propuestos

### 1. `FacilitiesModule`

**Aggregate Root**: `Building`

**Entidades internas**:
- Building
- Floor
- Space
- SubSpace
- LockSlot
- Lock
- Gateway
- GatewaySlot
- CardReader

**Justificación**: Forman la jerarquía física del edificio. Nunca se usan de forma aislada — un LockSlot sin Building no tiene sentido de negocio. Los 11 forwardRef entre ellos desaparecen.

**Regla de acceso**: Para obtener un Floor, siempre se accede a través de Building. Ningún módulo externo importa `FloorsModule` directamente — importa `FacilitiesModule`.

---

### 2. `IAMModule` (Identity & Access Management)

**Aggregate Root**: `User`

**Entidades internas**:
- User
- Role
- Scheduler
- AccessProfile

**Justificación**: Un usuario tiene un rol, un perfil de acceso y schedulers asociados. Son inseparables en el contexto de identidad. Los 5 forwardRef entre ellos desaparecen.

---

### 3. `AccessModule`

**Aggregate Root**: `AccessPolicy`

**Entidades internas**:
- AccessPolicy
- AccessCredential
- AccessKey
- AccessProvisioningTask

**Justificación**: Una AccessPolicy gobierna AccessCredentials, y las AccessCredentials generan AccessKeys. El ciclo AccessCredentials ↔ AccessKeys desaparece al ser el mismo aggregate.

---

## Grafo de dependencias resultante

```
FacilitiesModule ←─── AccessModule ───→ IAMModule
        ↑                   │                ↑
        └───────────────────┘                │
                            ↓                │
                         EventBus ───────────┘

Módulos externos (Extensions) → solo importan los 3 aggregates
Integraciones (Omnilock, AWS)  → sin cambios
```

Sin `forwardRef`. Sin ciclos.

---

## Domain Events

Los aggregates se comunican exclusivamente via eventos. Nunca se importan entre sí.

### Eventos definidos

| Evento | Publicado por | Consumido por | Acción |
|--------|---------------|---------------|--------|
| `AccessCredentialExpiredEvent` | AccessModule | AccessModule (interno) | Invalida AccessKeys asociadas |
| `AccessCredentialCreatedEvent` | AccessModule | AccessModule (interno) | Crea AccessProvisioningTask |
| `UserDeactivatedEvent` | IAMModule | AccessModule | Invalida todas las credentials del usuario |
| `LockSlotDeactivatedEvent` | FacilitiesModule | AccessModule | Invalida credentials vinculadas al slot |
| `TenantInitializedEvent` | Core/Tenant | IAMModule, FacilitiesModule, AccessModule | Seed inicial de cada aggregate |

### Implementación con `@nestjs/event-emitter`

```typescript
// Publicar (dentro del aggregate)
@Injectable({ scope: Scope.REQUEST })
export class DeactivateUserUseCase {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  async execute(dto: DeactivateUserDto): Promise<void> {
    // ... lógica de desactivación
    this.eventEmitter.emit('user.deactivated', new UserDeactivatedEvent(user.id));
  }
}

// Consumir (en otro aggregate)
@Injectable()
export class AccessEventListeners {
  @OnEvent('user.deactivated')
  async handleUserDeactivated(event: UserDeactivatedEvent): Promise<void> {
    await this.invalidateCredentialsByUser.execute({ userId: event.userId });
  }
}
```

---

## Estructura de directorios propuesta

```
src/modules/core/
  facilities/
    facilities.module.ts           ← Aggregate module (exporta todo)
    buildings/
    floors/
    spaces/
    sub-spaces/
    lock-slots/
    locks/
    gateways/
    gateway-slots/
    card-readers/

  iam/
    iam.module.ts
    users/
    roles/
    schedulers/
    access-profiles/

  access/
    access.module.ts
    access-policies/
    access-credentials/
    access-keys/
    access-provisioning-tasks/

  shared/
    events/                        ← Definición de todos los Domain Events
      user-deactivated.event.ts
      access-credential-expired.event.ts
      lock-slot-deactivated.event.ts
      ...
    listeners/                     ← Listeners cross-aggregate
      access.listeners.ts
      facilities.listeners.ts
```

---

## Plan de ejecución (incremental)

Cada paso es deployable de forma independiente.

### Paso 1 — Crear `FacilitiesModule` (mayor impacto, 11 forwardRef)

1. Crear `src/modules/core/facilities/facilities.module.ts`
2. Importar y re-exportar: Buildings, Floors, Spaces, SubSpaces, LockSlots, Locks, Gateways, GatewaySlots, CardReaders
3. Actualizar todas las Extensions que importan módulos individuales → importar `FacilitiesModule`
4. Eliminar los `forwardRef` internos — pasar a imports directos
5. Verificar que no hay ciclos nuevos

### Paso 2 — Crear `IAMModule`

1. Crear `src/modules/core/iam/iam.module.ts`
2. Importar y re-exportar: Users, Roles, Schedulers, AccessProfiles
3. Actualizar consumers
4. Eliminar forwardRef internos

### Paso 3 — Crear `AccessModule`

1. Crear `src/modules/core/access/access.module.ts`
2. Importar y re-exportar: AccessPolicies, AccessCredentials, AccessKeys, AccessProvisioningTasks
3. Actualizar consumers
4. Eliminar forwardRef internos

### Paso 4 — Instalar y configurar `@nestjs/event-emitter`

```bash
npm install @nestjs/event-emitter
```

```typescript
// app.module.ts
EventEmitterModule.forRoot({ wildcard: false, delimiter: '.', global: true })
```

### Paso 5 — Reemplazar llamadas cross-aggregate con Domain Events

Para cada llamada directa entre aggregates:
1. Identificar qué dato necesita el consumer
2. Crear el evento con ese dato en el payload
3. El aggregate producer emite el evento
4. El aggregate consumer implementa el listener
5. Eliminar el import cross-aggregate

### Paso 6 — Auditoría final

- Verificar cero `forwardRef` en toda la codebase
- Verificar cero imports cross-aggregate (solo EventBus)
- Verificar que Extensions solo importan los 3 aggregate modules + integraciones

---

## Riesgos y mitigaciones

| Riesgo | Mitigación |
|--------|------------|
| Big bang — muchos archivos cambian a la vez | Ejecución incremental por pasos |
| Event listeners fallan silenciosamente | Tests de integración por evento |
| Orden de inicialización de listeners | `@nestjs/event-emitter` garantiza registro en bootstrap |
| Performance — eventos síncronos vs asíncronos | Eventos de negocio → síncronos; notificaciones → async |

---

## Criterios de éxito

- [ ] Cero `forwardRef` en `src/modules/core/`
- [ ] Grafo de módulos acíclico
- [ ] Todos los tests existentes pasan
- [ ] Cada aggregate module es importable de forma independiente
- [ ] Domain Events documentados y testeados
