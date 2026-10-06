# Edge en OSAccess 2

Auth de sync y reconciliación: `x-api-key` o Bearer, más `x-tenant-id`. Igual que el parte de incidencia.

## `POST /v1/extensions/edge/offline-sync`

Precarga lo que el cliente Edge necesita para grabar tarjetas sin cloud. La respuesta va en la raíz del JSON (`hotelBase`, `spaces`, `infrastructure`, `tenant`, `accessByDate`). El interceptor HTTP añade `meta` y `traceId`; el cliente ignora esas claves.

Cada fecha pedida es un checkout. La ventana firmada va de las 00:00 locales del día anterior a las 12:00 locales de ese día. Las horas se calculan en `tenant.timeZone`, no como `T12:00:00.000Z`.

La firma sale de `generateCardUpsmParams`, el mismo encoder del check-in de hotel:

- Cabecera y sectores: una vez por respuesta.
- Cada cerradura: `hotelInfo`, `buildNo`, `floorNo`, `mac`, `endDate`, `allowLockOut`, `timezoneRawOffset`. `startDate` solo si el ajuste `useCardOSAccess3GenerateSectorDataV2` está en true (el mismo flag que OSAccess 1, por defecto false). Con el flag apagado CardOSAccess3 no usa GenerateSectorData_V2.
- `uidBase`: `useACR` + `hotelInfo` + `upkeySectors`. Sirve para `POST /card/uid`.

`hotelInfo` lleva el minuto UTC en que se genera. El cliente pega un solo `hotelInfo` en todas las cerraduras de una fecha, así que las llamadas siguientes reutilizan el de la primera. Las cerraduras se firman en lotes de 40, separadas por `allowLockOut` (habitación privada = 0).

`tenant.timezoneRawOffset` es un solo valor en milisegundos. El cliente lo copia encima de cada firma, así que todas las cerraduras se firman con ese mismo número. Si las cerraduras no coinciden, se usa el más frecuente (si empatan, el primero) y se deja aviso en el log. No se responde 422.

`passcode` sale `null`. El PIN numérico no se calcula aquí.

422 también si falta `omnilockHotelData`, `cardEncoderSectors` o no hay cerraduras con MAC, edificio, planta y offset. Si todas las fechas ya pasaron de las 12:00, 422. Si alguna sigue abierta, las cerradas van con `locks` vacío.

## `POST /v1/extensions/edge/offline-reconciliation`

Sube estancias hechas sin cloud. El lote no es atómico: un 422 corta el resto y reenviar omite lo ya aplicado. `processed` solo cuenta altas nuevas.

Idempotencia: `edge:<tipo>:<habitación>:<fecha>:<recordedAt>`. Una tarjeta cuyo UID ya está guardado no cuenta como alta. Una tarjeta sin UID se omite.

La tarjeta se guarda como `KEYCARD_OFFLINE` ya grabada. No se vuelven a firmar sectores: el marcador `edge-recorded-offline` solo cumple la forma del credencial y no debe reenviarse al encoder.

El cliente manda `passcode` cuando entregó un PIN. El campo se acepta para que la validación no rechace el body. No se guarda como credencial: crear `PIN_CODE_OFFLINE` generaría otro PIN y, con email, lo enviaría.

## Por estudiar

- Guardar el PIN que Edge ya entregó, sin generar otro en Sciener y sin enviarlo por email.
- Offset distinto entre cerraduras. Hoy se firma con el más frecuente para no tumbar el hotel. Falta confirmar si el firmware usa ese valor, el de cada cerradura o el de `tenant.timeZone`. Un cambio de horario de verano tampoco cabe en un solo milisegundo.

## Lo que este módulo no hace

OSAccess 2 no recibe el tipo de tarjeta. Classic, Ultralight AES y DESFire comparten este camino. La reducción del UID de 7 a 4 bytes no está en estos endpoints: va en `feature/648`. Hasta que esa rama esté desplegada, la reconciliación casa el UID tal como llega.

El cliente `osaccess-edge` publicado responde `EDGE_NOT_YET_AVAILABLE_OSACCESS2` tras un login de OSAccess 2. Cuando se conecte, pedirá `GET /v1/extensions/edge/api-key` y llamará a estos endpoints.
