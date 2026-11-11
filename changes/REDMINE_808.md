# Redmine 808 — UID y contraseña Upkey

Este archivo guarda las decisiones de estos endpoints. El historial corto está en [`../CHANGELOG.md`](../CHANGELOG.md).

Upkey necesita el `uid` numérico de la cuenta maestra Omnilock del tenant. RentAndPass lo devuelve en `GET /api/user/uid`. La query lleva `clientId`, `clientSecret` y `token`. El cuerpo es `{ "uid": 15175773 }`.

El caso de uso de Omnilock ya existía y no estaba publicado. Sigue así. Quien llama es Upkey.

## Qué queda visible

| Método y camino | Quién lo llama |
| --- | --- |
| `GET /v1/extensions/upkey/omnilock/user/uid` | Upkey. `x-tenant-id` y `x-upkey-api-key`. Sin JWT ni `x-api-key` de usuario |
| `GET /v1/extensions/upkey/omnilock/user/password` | Upkey. La misma auth. MD5 de la contraseña maestra del tenant |
| `GET /v1/integrations/omnilock/user/uid` | Nadie. El controlador existe y el módulo lo deja comentado, igual que el alta y el borrado de usuario |

Upkey no manda query ni token de usuario. Las dos respuestas son las de la cuenta maestra de esa instancia: el mismo `uid` y el mismo MD5 para cualquier llamada de ese tenant.

## Cómo sale la llamada

`UpkeyGetOmnilockUserUidUseCase` pide credenciales con login y se las pasa a `OmnilockUserUidUseCase`. El cliente HTTP de Omnilock añade `clientId` y `token` a la query de un GET. No añade `clientSecret`, y este endpoint lo exige, así que el caso de uso lo pone en `queryParams`. Si no se lo pasan, lo saca de las credenciales del tenant. Sin secreto, la llamada no sale.

OSAccess envuelve el cuerpo de RentAndPass. `uid` es número.

```json
{ "data": { "uid": 15175773 } }
```

## Contraseña maestra

`GET /v1/extensions/upkey/omnilock/user/password` no llama a RentAndPass. Lee `omnilockPassword` del tenant (la cuenta maestra) y devuelve su MD5 en hex. No usa la contraseña del usuario del token ni el hash bcrypt de OSAccess.

Sin contraseña maestra en el tenant, la respuesta es 400. El texto plano no sale. `GET /v1/extensions/upkey/users/me/password` ya no existe.

```json
{ "data": { "password": "e10adc3949ba59abbe56e057f20f883e" } }
```

Ese valor es el MD5 de `123456`.

## Qué no debe pasar

| Acción | Efecto |
| --- | --- |
| Registrar el controlador de `integrations/omnilock/user/uid` | Publica el proxy fuera de Upkey. El módulo lo deja comentado a propósito |
| Pedir `clientId`, `clientSecret` o `token` a Upkey | Esas tres salen del tenant. Upkey no las conoce |
| Tratar `uid` como texto | RentAndPass lo manda como número |
| Devolver la contraseña del usuario del token, o el hash bcrypt de OSAccess | Las dos rutas usan la cuenta maestra del tenant |
| Pedir JWT o `x-api-key` de usuario | Basta `x-tenant-id` y `x-upkey-api-key` |
| Devolver la contraseña maestra en claro | Solo sale el MD5 hex |
| Publicar la contraseña en `integrations/omnilock` | No hay controlador ahí. Solo Upkey |
