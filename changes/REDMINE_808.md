# Redmine 808 — UID del usuario Omnilock para Upkey

Este archivo guarda las decisiones de este endpoint. El historial corto está en [`../CHANGELOG.md`](../CHANGELOG.md).

Upkey necesita el `uid` numérico de la cuenta maestra Omnilock del tenant. RentAndPass lo devuelve en `GET /api/user/uid`. La query lleva `clientId`, `clientSecret` y `token`. El cuerpo es `{ "uid": 15175773 }`.

El caso de uso de Omnilock ya existía y no estaba publicado. Sigue así. Quien llama es Upkey.

## Qué queda visible

| Método y camino | Quién lo llama |
| --- | --- |
| `GET /v1/extensions/upkey/omnilock/user/uid` | Upkey. Misma auth que el resto de esa extensión: `x-tenant-id`, JWT o `x-api-key`, y `x-upkey-api-key` |
| `GET /v1/integrations/omnilock/user/uid` | Nadie. El controlador existe y el módulo lo deja comentado, igual que el alta y el borrado de usuario |

Upkey no manda query. El login del tenant aporta `clientId`, `clientSecret` y `token`.

## Cómo sale la llamada

`UpkeyGetOmnilockUserUidUseCase` pide credenciales con login y se las pasa a `OmnilockUserUidUseCase`. El cliente HTTP de Omnilock añade `clientId` y `token` a la query de un GET. No añade `clientSecret`, y este endpoint lo exige, así que el caso de uso lo pone en `queryParams`. Si no se lo pasan, lo saca de las credenciales del tenant. Sin secreto, la llamada no sale.

OSAccess envuelve el cuerpo de RentAndPass. `uid` es número.

```json
{ "data": { "uid": 15175773 } }
```

## Qué no debe pasar

| Acción | Efecto |
| --- | --- |
| Registrar el controlador de `integrations/omnilock/user/uid` | Publica el proxy fuera de Upkey. El módulo lo deja comentado a propósito |
| Pedir `clientId`, `clientSecret` o `token` a Upkey | Esas tres salen del tenant. Upkey no las conoce |
| Tratar `uid` como texto | RentAndPass lo manda como número |
