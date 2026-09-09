# Guest reservations (public hotel flow)

Endpoints públicos para que un huésped consulte su reserva (código de la `AccessPolicy`) y abra cerraduras de forma remota con la llave móvil asociada.

## Rutas HTTP

| Método | Ruta | Auth | Descripción |
| --- | --- | --- | --- |
| `GET` | `/v1/extensions/hotel/guest-reservations/:code` | `@Public()` | Resuelve la política de acceso por código y devuelve espacios, subespacios y lock slots de la credencial móvil. |
| `POST` | `/v1/extensions/hotel/guest-reservations/remote-opening` | `@Public()` | Ejecuta apertura remota de un lock slot si pertenece a las llaves de la credencial móvil de la reserva. |

Ambos requieren contexto de tenant vía cabecera **`x-tenant-id`** (o resolución equivalente del interceptor de tenant), igual que el resto de la API.

## Código de reserva

- El `:code` de la URL corresponde al **`code` de la `AccessPolicy`** generada en el check-in (`POST /v1/extensions/hotel/check-in`).
- Se normaliza en servidor con `normalizeGuestReservationCode()` (`trim` + `toUpperCase()`).
- Códigos vacíos → `400 Bad Request`.

## Reglas de negocio

1. **`GetAccessPolicyUseCase`** por `code`.
2. **`assertHotelGuestReservationPolicy`**: la política debe tener `extension === HOTEL` e `isReserved === true`. Si no → `404 Reservation not found.` (mensaje genérico al cliente).
3. **Credencial móvil**: primera credencial activa con `type === MOBILE_KEY` (`findMobileAccessCredential`). Legacy DB value `MOBILE_ACCESS_KEY` was renamed by migration `1779400000000-feature_154_access_types_use_queues_singletons`.
4. **Lock slots**: solo si existe credencial móvil con `id`; se listan vía `ListLockSlotsUseCase` filtrando por `subSpaceIds` de la política o, en su defecto, por `spaceIds`.
5. **Llaves**: `ListAccessKeysUseCase` con `accessCredentialIds: [credentialId]` — el filtro usa `innerJoin` sobre la relación (no `@RelationId` en `andWhere`).

### Respuesta `GET` (`GetHotelGuestReservationResponseData`)

```ts
{
  accessPolicy: AccessPolicy;
  timeZone: string;            // IANA tenant zone for UI display (dates stay UTC)
  mobileAccessKey: {
    hasCredential: boolean;
    credentialId: number | null;
    hasKeys: boolean;
    keysCount: number;
    spaces: Space[];           // activos de la política
    subSpaces: SubSpaceWithLockSlots[];  // cada subSpace incluye lockSlots[]
    validFrom: Date | string | null;
    validTo: Date | string | null;
  };
}
```

- `validFrom` / `validTo` se copian desde la política de acceso (UTC en JSON).
- `timeZone`: IANA del tenant (`Europe/Madrid`, etc.) para que la UI pública formatee fechas en hora local del hotel.
- No se expone un array plano top-level `lockSlots`; la UI agrupa por espacio → subespacio → puertas.

### Apertura remota `POST`

Body:

```json
{ "code": "AB3X9K", "lockSlotId": 123 }
```

Flujo:

1. Misma resolución de política y validación hotel/reservada.
2. Credencial móvil obligatoria; si falta → `400`.
3. `ListAccessKeysUseCase` (hasta 500) → conjunto de `lockSlotId` permitidos.
4. Si `lockSlotId` no está en el conjunto → `403 Forbidden`.
5. `ExecuteLockSlotRemoteOpeningUseCase` con `userId: accessPolicy.ownerId`.

## Estructura del módulo

```text
guest-reservations/
  guest-reservation.shared.ts          # normalize, assert, findMobileCredential, buildSubSpacesWithLockSlots
  get-hotel-guest-reservation.types.ts # tipos de respuesta
  hotel-guest-reservations.module.ts
  use-cases/
    get-hotel-guest-reservation/
    post-hotel-guest-reservation-remote-opening/
```

Registrado en `HotelExtensionModule` junto a check-in, usuarios hotel y CRUD de políticas/credenciales/llaves.

## Relación con check-in

El check-in (`generate-hotel-check-in`) crea huésped, política reservada (`isReserved`), credencial móvil y llaves por lock slot. El código impreso o enviado al huésped es el de esa política; el flujo guest-reservations **no autentica al huésped**, solo valida código + pertenencia del lock slot a sus llaves.

## Web (osaccess2-web)

SPA pública: `/reservation` y `/reservation/:code`. El cliente acepta el token Upkey `{tenantRef}-{policyCode}` (`00A-ADKV42A`): llama a estos endpoints con el **código de política** y `x-tenant-id` decimal (`10`). El `webAppUrl` del email abre `/reservation/:code` sin formulario. Enlace de la app (otro host): [`FEATURE_360`](../../../../../docs/features/FEATURE_360_UPKEY_HOTEL_GUEST_LINK.md) (`GET /upkey/hotel/:token`). UI: [`GUEST-RESERVATION.md`](../../../../../../osaccess2-web/src/modules/hotel/GUEST-RESERVATION.md).

## Errores habituales

| Situación | HTTP |
| --- | --- |
| Código inexistente | `404` |
| Política no hotel o no reservada | `404` (mismo mensaje) |
| Sin credencial móvil (remote opening) | `400` |
| Lock slot ajeno a la reserva | `403` |
| Sin `x-tenant-id` | `404` (tenant) |

## Tests y verificación manual

- Probar con tenant correcto (`x-tenant-id` o subdominio).
- Tras check-in: `GET` con el código devuelto; comprobar `subSpaces[].lockSlots`.
- `POST remote-opening` solo con `lockSlotId` presente en las llaves de la credencial móvil.
