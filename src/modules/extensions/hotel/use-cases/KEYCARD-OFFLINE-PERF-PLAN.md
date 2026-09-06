# KEYCARD_OFFLINE — plan de rendimiento (grabación física)

Objetivo: bajar el **reloj del usuario** — desde **Send credentials** (abre dialog) hasta chip grabado **y** UI confirmada — hacia **1–2 s de espera máquina tras Accept** (más el tiempo humano eligiendo tipo). Prioridad: **tarjeta física** (`KEYCARD_OFFLINE`).

Estado: **implementado (MVP stateless)** — setting `hotelFastKeycardRecording`, PREPARE/COMMIT, encode-first web, batch UPSM/keys. Draft server (§7.4) fuera de esta entrega.

Relacionados:

- [`HOTEL-CHECK-IN.md`](./HOTEL-CHECK-IN.md)
- [`src/lib/cardosaccess/README.md`](../../../lib/cardosaccess/README.md)
- Web: `osaccess2-web/src/modules/hotel/README.md`
- Asistente: `osaccess2-web/src/shared/presentation/_reorder/card-recording-assistant.tsx`

---

## 1. Métrica y alcance

**Reloj del usuario (oficial):** desde que pulsa el botón **Send credentials** (abre el dialog) hasta que el chip está grabado **y** la UI confirma el éxito.

Eso incluye tiempo humano eligiendo tipo/email. El prepare en background **no acorta** ese wall-clock si el humano tarda 8 s, pero sí evita que tras “Accept” quede otro waterfall de 5–7 s. Por eso medimos dos cosas:

| Métrica              | Qué mide                                                        | Rol                                                      |
| -------------------- | --------------------------------------------------------------- | -------------------------------------------------------- |
| **`user.clock`**     | Send credentials (open) → UI “tarjeta OK / check-in confirmado” | Contrato producto                                        |
| **`user.blocking`**  | Accept en dialog → UI confirmada                                | Sensación de espera tras decidir                         |
| `uid.read`           | Plugin UID                                                      | Idealmente ya resuelto antes del Accept                  |
| `precheckin.prepare` | Blacklist + lock slots + UPSM                                   | Corre **durante** elección de tipo (solapado con humano) |
| `encode.hw`          | `cardupsm`                                                      | Floor hardware dentro de `user.blocking`                 |
| `precheckin.commit`  | Persistencia + mark recorded + UI success                       | Parte de `user.blocking` tras el chip                    |

Éxito: con setting ON y KEYCARD_OFFLINE, **`user.blocking` ≈ cardupsm + commit ligero + UI (≈ 1–2 s + red)** porque el prepare ya terminó mientras elegía el tipo. `user.clock` ≈ tiempo humano en el dialog + ese blocking.

N = lock slots con lock en el scope.

---

## 2. Flujo actual (sin fast path)

```
Check-in page → fechas/habitación → open “Send credentials”
  → al confirmar: Plugin.uid (bloqueante)
  → POST /hotel/check-in completo (policy + credential + UPSM + keys)
  → cardupsm → N× updateAccessKey → COMPLETION_DELAY 1500 ms
```

El operador espera **UID + check-in SQL O(N) + cardupsm** en serie. Diagramas detallados: §6.

---

## 3. Setting — Grabación rápida de tarjetas

| Campo                    | Propuesta                                                                                                                  |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| Nombre UI                | Grabación rápida de tarjetas / Fast card recording                                                                         |
| Key settings (tentativo) | `hotelFastKeycardRecording` (bool)                                                                                         |
| Default                  | `false` (comportamiento actual)                                                                                            |
| Dónde                    | Extensions / Hotel settings (junto a `hotelCheckInShowPasscodesAfterGenerate`, `useQueues`)                                |
| Gate                     | Web: soft UID en page + PREPARE al open dialog + encode-first. API: prepare/commit gated por setting o por uso del cliente |

Con `false`: flujo actual intacto. Con `true`: §4.

Pendiente implementación: entity + DTO create/update + web form + i18n + migración default.

---

## 4. ¿Qué es más viable? (decisión)

Tres variantes comparadas:

| Variante                                                             | UID                                | PREPARE                                | Tras Accept KEYCARD_OFFLINE         | Viabilidad                                       |
| -------------------------------------------------------------------- | ---------------------------------- | -------------------------------------- | ----------------------------------- | ------------------------------------------------ |
| **A** Solo al Accept (hoy)                                           | En confirm                         | Dentro del check-in                    | UID + SQL O(N) + cardupsm + persist | Ya existe; ~7 s blocking                         |
| **B** UID + prepare solo al abrir dialog                             | Al open modal                      | Al open modal                          | cardupsm + commit                   | Buena; UID puede llegar tarde si tarda el lector |
| **C (recomendada)** UID en page + prepare al pulsar Send credentials | Soft en check-in page (setting ON) | Al pulsar botón que **abre** el dialog | cardupsm + commit + UI              | **Más viable** para el reloj definido            |

### Por qué C gana

1. **Ventana humana útil:** entre abrir dialog y Accept suele haber varios segundos eligiendo tipo/email. Ahí cabe el PREPARE (blacklist + UPSM). Si el UID ya vino de la page, el prepare arranca completo en el click del botón.
2. **UID en page es barato si es soft:** poll silencioso (sin toasts), gated por setting, pausar si no hay fechas/rooms o si el modal de grabación/read-card está abierto. No bloquea elegir habitación.
3. **Prepare en el botón Send credentials:** momento con snapshot estable (fechas + rooms ya elegidos) e intención clara. No hace falta prepare en cada cambio de habitación.
4. **Accept → cardupsm inmediato:** `user.blocking` deja de incluir el waterfall SQL. `user.clock` sigue incluyendo el tiempo eligiendo tipo (correcto por definición), pero la espera “máquina” post-Accept es la que baja a 1–2 s + commit/UI.
5. **Menos frágil que prepare en mount de page:** no recalcular UPSM en cada toggle de room.

**MVP viable (C reducido):** sin draft BD — al open: PREPARE = generar UPSM + assert blacklist (stateless o cache corto); al Accept: `cardupsm` → `POST /check-in` (o COMMIT) con UID + mark recorded. Luego endurecer con draft server si hace falta idempotencia.

Riesgo principal de C: prepare termina **después** de un Accept muy rápido → UI “Preparando…” breve y luego `cardupsm` (sigue mejor que hoy). Mitigar: no habilitar Accept de KEYCARD_OFFLINE hasta `upsmReady` **o** Accept espera el prepare en curso (mismo spinner).

### 4.1 Principio (variante C — objetivo)

1. Setting `hotelFastKeycardRecording` ON.
2. **UID:** poll soft desde la **page** de check-in (cuando hay fechas+rooms, o desde mount con setting; silencioso).
3. Al pulsar **Send credentials** (abre dialog): lanzar **PREPARE** con spaces + dates + UID si ya existe (si UID llega después, completar/re-prepare).
4. Mientras elige tipo de credencial / email: PREPARE termina → `upsmPayload` listo.
5. Accept con KEYCARD_OFFLINE → **`cardupsm` inmediato** → COMMIT (persist + mark recorded) → UI confirma éxito.
6. Reloj usuario = paso 3 → paso 5 UI OK.

```
[Check-in page]  setting ON
  └─ soft poll UID ──────────────────────────────┐
[Click Send credentials]                         │
  └─ open dialog + PREPARE(spaces, dates, uid) ◄─┘
        │
        │  (usuario elige KEYCARD_OFFLINE / email)
        ▼
  upsm listo
[Accept]
  └─ cardupsm → COMMIT → UI success
       ▲
       └── user.blocking (objetivo 1–2 s + red)
user.clock = desde Click Send credentials → UI success
```

### 4.2 UID en page vs solo en modal

|                                   | Page (C)                        | Solo modal (B)              |
| --------------------------------- | ------------------------------- | --------------------------- |
| Probabilidad UID listo al PREPARE | Alta                            | Media (carrera con prepare) |
| Carga del lector en check-in      | Baja si soft + setting + pausas | Nula fuera del modal        |
| Complejidad                       | +poll lifecycle page            | Más simple                  |
| Encaje con reloj open→done        | Mejor (prepare completo antes)  | Prepare puede esperar UID   |

Decisión plan: **UID en page + PREPARE en botón Send credentials**.

### 4.2b Tarjeta tarde o ausente en la page (sí contemplado)

Caso habitual: el operador **no** deja la tarjeta en el lector mientras elige habitación; la acerca **justo antes** de Send credentials, o **ya con el dialog abierto**.

| Momento en que aparece la tarjeta                    | Qué hace el fast path                                                                                                                                                                    |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| En page (antes del botón)                            | Soft poll captura UID → **aviso verde** “MIFARE card detected” (una vez) → PREPARE al open sale completo (`ready` + `upsm`)                                                              |
| Justo al pulsar Send credentials                     | Open dialog: UID aún vacío → PREPARE parcial (`awaiting_uid`) **o** un readUid al open en paralelo; al capturar UID → segundo PREPARE / complete UPSM mientras elige tipo                |
| Durante el dialog (elige tipo con tarjeta ya puesta) | Poll UID **también con dialog abierto** (no solo en page); al tener UID → completar prepare → `ready` antes del Accept                                                                   |
| Solo al Accept (nunca antes)                         | Fallback: readUid síncrono en Accept → prepare+upsm si faltaba → luego `cardupsm` (pierde parte del win; sigue mejor que check-in legacy completo delante si prepare de locks ya corrió) |
| Nunca pone tarjeta y elige KEYCARD_OFFLINE           | Bloquear Accept / toast “Acerque la tarjeta”; no inventar UID                                                                                                                            |

Reglas:

1. Soft poll en **page y mientras el dialog de Send credentials esté abierto** (pausar solo con ReadCard / CardRecordingAssistant u otro uso del ACR).
2. PREPARE **no exige** UID en el primer call: puede validar spaces/fechas/conflictos/lock slots ya; UPSM final cuando haya UID.
3. `status: awaiting_uid` no es error: UI “Acerque la tarjeta para preparar la grabación”.
4. Accept KEYCARD_OFFLINE con `ready` → `cardupsm` inmediato.
5. Accept con `awaiting_uid` / sin UID: un intento de lectura; si OK, complete prepare (o wait in-flight) y encode; si KO, no cerrar éxito.
6. Sin KEYCARD en la selección: UID opcional irrelevante; no bloquear PIN/mobile.

Así “no capturó en page porque no puso la tarjeta” **está contemplado**; el win máximo requiere UID **antes del Accept**, no necesariamente antes de abrir el dialog.

### 4.3 Precheck-in — qué es

El precheck-in **no** es un check-in a medias visible en reservas. Es un **borrador de emisión** que adelanta el trabajo caro (validar UID/blacklist, resolver locks, generar trama UPSM) **antes** de grabar el chip y **antes** de confirmar la reserva en UI.

Hoy ese trabajo vive dentro de `POST /hotel/check-in` → `CreateAccessCredential(KEYCARD_OFFLINE)`. El fast path lo parte en dos:

| Fase | Nombre      | Cuándo                               | ¿Reserva visible?    | ¿Chip escrito?                    |
| ---- | ----------- | ------------------------------------ | -------------------- | --------------------------------- |
| 1    | **PREPARE** | Click Send credentials (abre dialog) | No (o draft interno) | No                                |
| 2    | Hardware    | Accept + KEYCARD_OFFLINE             | No                   | **Sí** (`cardupsm`)               |
| 3    | **COMMIT**  | Tras `errCode=0`                     | **Sí**               | Ya escrito; se marca `isRecorded` |

#### Dos formas de implementarlo

**MVP (stateless) — más rápido de construir**

```
PREPARE  = “calcula UPSM + blacklist (+ opcional conflictos)” → devuelve JSON
COMMIT   = POST /hotel/check-in actual + mark recorded
           (ideal: aceptar precomputedUpsm / blackList para no recalcular)
```

- Sin tabla nueva.
- El cliente guarda `upsm` + `inputHash` en memoria del dialog.
- COMMIT puede repetir algo de SQL; P0 batch lo mitiga.
- Si el usuario cierra el dialog: no hay basura en BD.

**Draft server (recomendado si el flujo madura)**

```
PREPARE  = crea fila hotel_precheckin (o access_policy isDraft)
COMMIT   = materializa guest + policy + credentials + keys ya recorded
CANCEL   = expire / soft-delete del draft al cerrar dialog o TTL
```

- Commit idempotente por `precheckinId`.
- Audit: quién preparó / cuándo / qué spaces.
- Hay que GC drafts abandonados (TTL 10–15 min).

Para la primera entrega del setting: **MVP stateless** basta; el contrato API puede ser el mismo (`prepare` / `commit`) y el draft ser un detalle interno después.

#### Contrato API tentativo

```http
POST /v1/extensions/hotel/check-in/prepare
```

Body (subset del check-in actual):

```json
{
  "validFrom": "...",
  "validTo": "...",
  "spaceIds": [12],
  "keycardUid": "1234567890",
  "skipWarningForConflictingAccessPolicies": false,
  "invalidateConflictingAccessPolicies": false
}
```

`keycardUid` opcional en el primer prepare; si falta, prepare puede devolver `status: "awaiting_uid"` + lockSlotIds/conflict check, y un segundo prepare (o PATCH) completa el UPSM.

Respuesta OK:

```json
{
  "precheckinId": "optional-uuid-or-null-in-mvp",
  "inputHash": "sha256(spaces|dates|uid|…)",
  "status": "ready",
  "upsm": { "useACR": "1", "hotelInfo": "…", "upkeyList": […], "…": "…" },
  "lockSlotIds": [1, 2, 3],
  "conflicts": null
}
```

Errores iguales que hoy: `KEYCARD_UID_BLACKLISTED`, `CONFLICTING_RESERVATIONS` (422), lock slots inválidos, etc.

```http
POST /v1/extensions/hotel/check-in/commit
```

Body:

```json
{
  "precheckinId": "…",
  "inputHash": "…",
  "upsm": {},
  "keycardUid": "…",
  "cardEncoded": true,
  "accessCredentialTypes": ["KEYCARD_OFFLINE"],
  "email": "…",
  "emailLanguage": "ES",
  "invalidateConflictingAccessPolicies": true
}
```

- Si `cardEncoded: true`: crea todo y deja keys KEYCARD_OFFLINE con `isRecorded=true`, `value=UID`, `keyResult=upsm` (sin exigir otro encode).
- Si el prepare fue draft: materializa y borra/expira el draft.
- Si el prepare fue stateless: equivale a check-in + mark recorded; validar `inputHash` / re-assert blacklist por seguridad.

#### Qué hace PREPARE por dentro (reuso de código actual)

Orden sugerido (sin crear huésped ni policy definitiva):

1. Validar spaces / fechas (como check-in).
2. Detectar conflictos de reserva (mismo util que `CreateAccessPolicy`) → 422 o lista para el dialog de conflicto.
3. `assertCardUidNotBlacklisted` (si hay UID) — **una vez**.
4. `listLockSlots` del scope (+ nested parents en batch — P0).
5. `generateCardUpsmParams` / `GetCardOsAccessCardUpsmParams` → JSON `upsm`.
6. Devolver payload; **no** `CreateUser`, **no** `CreateAccessPolicy` persistido, **no** `CreateAccessKey` (en MVP). En draft: guardar el JSON y metadatos.

#### Qué hace COMMIT por dentro

1. Revalidar input (hash / draft vigente / UID no blacklist si política lo exige).
2. Ejecutar el camino actual de check-in (user + policy + credentials) **pasando** el UPSM ya calculado a KEYCARD_OFFLINE (como hoy el `keycardUpsmValue` reutilizado en cada key).
3. Crear keys con `isRecorded=true`, `value=UID decimal`, `recordedAt=now` (batch).
4. `checkInAt` en policy si aplica.
5. Responder igual que `POST /hotel/check-in` para que la UI reutilice toasts / passcodes / etc.

#### Estado en el cliente (dialog)

```
idle → preparing → ready
                 ↘ awaiting_uid → preparing → ready
                 ↘ conflict (dialog invalidar/keep) → preparing
                 ↘ error (blacklist, etc.)
ready + Accept KEYCARD_OFFLINE → encoding → committing → success
                              ↘ encode_error / commit_error (retry commit sin re-encode)
```

Cerrar dialog: abort fetch prepare; olvidar `upsm` en memoria; (draft) `DELETE/expire prepare`.

#### Ejemplo temporal

| t         | Qué pasa                                                         |
| --------- | ---------------------------------------------------------------- |
| 0,0 s     | Click Send credentials; dialog abre                              |
| 0,0 s     | PREPARE en vuelo (UID ya en page)                                |
| 0,0–4 s   | Usuario marca KEYCARD_OFFLINE / email                            |
| ~1–2 s    | PREPARE OK → `upsm` en estado `ready` (invisible o chip “Listo”) |
| 4,0 s     | Accept                                                           |
| 4,0–5,5 s | `cardupsm`                                                       |
| 5,5–6,2 s | COMMIT + UI success                                              |

`user.blocking` ≈ 1,5–2,2 s. `user.clock` ≈ 6 s (incluye pensar en el dialog).

#### Qué no es el precheck-in

- No sustituye occupancy / listado de habitaciones libres.
- No escribe la tarjeta.
- No debería aparecer como reserva “ocupando” habitación en el calendar (si hay draft, o no es `isReserved` visible, o TTL corto + filtro).
- No aplica a PIN/mobile salvo que más adelante se quiera “precompute PIN offline” (fuera de alcance).

### 4.3b Precheck-in — prepare (contrato resumido)

**Entrada (al open Send credentials / cuando llega UID):**

- `spaceIds`, `subSpaceIds`
- `validFrom`, `validTo`
- `keycardUid` (opcional al primer prepare; obligatorio para UPSM final KEYCARD_OFFLINE)
- flags conflicto (`skipWarning…` / `invalidate…`) si ya se resolvieron

**Salida:**

- `precheckinId` (draft) o `null` (MVP)
- `upsm` / `keyResult`
- `inputHash`, `lockSlotIds`, `status`
- errores blacklist / conflictos

**Efectos en BD:**

| Opción                         | Pros                               | Contras                  |
| ------------------------------ | ---------------------------------- | ------------------------ |
| **A. Draft server**            | Idempotencia, audit, commit simple | GC / TTL                 |
| **B. Solo compute UPSM** (MVP) | Sin basura BD                      | Commit puede repetir SQL |
| **C. Hybrid**                  | UPSM + draft ligero                | Más piezas               |

Recomendación entrega 1: **B**. Evolución: **A** si hace falta idempotencia post-chip.

### 4.4 Commit tras `cardupsm`

Tras `errCode === 0`:

1. `COMMIT` con `precheckinId` + `keycardUid` (+ tipos de credencial elegidos, email, etc.).
2. Persistencia: guest, access-policy, credentials, keys, `keyResult`, `isRecorded=true`, `value=UID`.
3. Si COMMIT falla pero el chip ya tiene datos: UX de “tarjeta grabada; reintentar guardar reserva” (no re-encode ciego; ofrecer re-commit).
4. Marcar grabada en **un** round-trip (batch), no N× `updateAccessKey`.

### 4.5 UX

- **CheckinPage — UID capturado (setting ON):** aviso **solo informativo en verde**, una vez por detección (no spam en cada poll). Texto i18n tentativo: “MIFARE card detected” / “Tarjeta MIFARE detectada” (opcional: últimos caracteres del UID). No bloquea ni pide acción. Si retira la tarjeta y acerca otra (o la misma de nuevo tras “ausente”), nuevo aviso verde.
- Page sin tarjeta: **sin** toast rojo/error por soft poll fallido.
- Al pulsar Send credentials: dialog abre al instante; prepare en background (no bloquear apertura).
- Si Accept KEYCARD_OFFLINE y UPSM aún no listo: “Preparando…” hasta ready, luego `cardupsm` (sin check-in legacy en serie delante).
- Si UPSM listo: Accept → “Grabando…” (`cardupsm`) → “Confirmando…” (commit) → success UI.
- `COMPLETION_DELAY` 1500 ms: eliminar en fast path.
- Cerrar dialog: abort prepare in-flight; page puede seguir con UID cacheado.
- El aviso verde de page **no** sustituye el dialog; solo confirma que ya hay UID para el PREPARE.

### 4.6 Criterios de aceptación (fast path)

- [ ] Setting on/off; off = flujo legacy.
- [ ] Con setting ON: soft UID permitido en **page** check-in; al capturar → aviso **verde** “MIFARE card detected” (una vez, sin errores de poll).
- [ ] PREPARE se lanza al pulsar el botón que **abre** Send credentials (no antes, no solo al Accept).
- [ ] Mientras elige tipo, prepare puede completar; Accept con data-on-card → `cardupsm` sin regenerar UPSM.
- [ ] `user.clock` medido: open Send credentials → UI success.
- [ ] `user.blocking` medido: Accept → UI success ≈ cardupsm + commit (sin SQL O(N) delante).
- [ ] Commit **después** de encode OK; UI no confirma éxito de chip hasta commit OK **o** política explícita “chip OK, reintentar guardado”.
- [ ] Blacklist en prepare, antes de `cardupsm`.
- [ ] Cambiar fechas/rooms con dialog cerrado invalida prepare al próximo open; con dialog abierto, re-prepare o cerrar.
- [ ] Paridad reservations generate credentials (misma flag).

---

## 5. Backlog priorizado (actualizado)

### Feature flag / settings

| ID  | Ítem                                         | Estado  | Notas                                               |
| --- | -------------------------------------------- | ------- | --------------------------------------------------- |
| S-1 | Bool settings “Grabación rápida de tarjetas” | pending | Entity, DTOs, web Extensions, i18n, default `false` |

### Fast path (variante C) — prioridad producto

| ID      | Ítem                                                          | Estado  | Notas            |
| ------- | ------------------------------------------------------------- | ------- | ---------------- |
| **F-1** | Soft UID poll en **page** check-in (setting ON)               | planned | §4.2             |
| **F-2** | PREPARE al pulsar **Send credentials** (open dialog)          | planned | spaces+dates+uid |
| **F-3** | Accept KEYCARD_OFFLINE → `cardupsm` inmediato si UPSM ready   | planned | `user.blocking`  |
| **F-4** | COMMIT post-encode + UI success (cierra `user.clock`)         | planned | §4.4             |
| F-5     | Re-prepare si UID llega tarde o cambia; Accept espera prepare | pending |                  |
| F-6     | Abort prepare al cerrar dialog                                | pending |                  |
| F-7     | Paridad reservations generate credentials                     | pending |                  |

### P0 — Backend SQL / batch (sirve a prepare y a legacy)

| ID   | Ítem                                           | Estado  | Notas |
| ---- | ---------------------------------------------- | ------- | ----- |
| P0-1 | Batch getLockSlot / list by ids nested en UPSM | pending |       |
| P0-2 | Reusar lock slots listados → UPSM              | pending |       |
| P0-3 | Bulk create AccessKey KEYCARD_OFFLINE          | pending |       |
| P0-4 | Blacklist 1× por prepare/check-in              | pending |       |
| P0-5 | Índices SQL blacklist                          | pending | §7    |

### P2 — UI / cleanup

| ID   | Ítem                                                      | Estado  | Notas |
| ---- | --------------------------------------------------------- | ------- | ----- |
| P2-1 | Quitar `COMPLETION_DELAY` en fast path (y valorar legacy) | pending |       |
| P2-2 | Batch mark recorded (si commit no lo cubre)               | pending |       |
| P2-3 | Fix deactivate-by-value entre keys hermanas               | pending |       |

### Descartado / superseded

| Idea anterior                                        | Decisión                                                  |
| ---------------------------------------------------- | --------------------------------------------------------- |
| UID **solo** al abrir modal (variante B)             | Superado por C: UID en page + prepare en botón            |
| Reloj = solo hasta fin de `cardupsm` (sin UI/commit) | Superado: reloj = Send credentials → chip + UI confirmada |
| Prepare en cada cambio de habitación en page         | No — solo al Send credentials                             |

---

## 6. Diagramas de secuencia — actual vs objetivo

### 6.1 Actual (legacy, setting OFF o sin fast path)

Todo el trabajo pesado ocurre **después del Accept**, en serie. El reloj del usuario (open dialog → UI OK) incluye elegir tipo **más** UID + check-in O(N) + `cardupsm` + N updates + delay UI.

```mermaid
sequenceDiagram
  autonumber
  participant Op as Operador
  participant Web as Check-in web
  participant Plugin as CardOSAccess
  participant API as osaccess2-api
  participant DB as PostgreSQL

  Op->>Web: Fechas + habitación
  Op->>Web: Click Send credentials
  Note over Op,Web: user.clock START
  Web->>Web: Open dialog (elige tipo / email)
  Op->>Web: Accept KEYCARD_OFFLINE
  Note over Op,Web: user.blocking START

  Web->>Plugin: POST /card/uid
  Plugin-->>Web: UID

  Web->>API: POST /hotel/check-in
  Note over API,DB: blacklist×2, createUser, createPolicy,<br/>listLockSlots, N× getLockSlot UPSM,<br/>N× createAccessKey
  API-->>Web: credentials + keyResult (UPSM)

  Web->>Plugin: POST /card/cardupsm
  Plugin-->>Web: errCode=0

  loop Por cada accessKey
    Web->>API: PUT access-key (UID, isRecorded)
    API-->>Web: OK
  end

  Web->>Web: COMPLETION_DELAY 1500 ms
  Web-->>Op: UI success
  Note over Op,Web: user.clock + user.blocking END
```

### 6.2 Objetivo (variante C, `hotelFastKeycardRecording=true`)

UID y PREPARE se solapan con la page / elección de tipo. Tras Accept: casi solo `cardupsm` + COMMIT + UI (sin delay artificial).

```mermaid
sequenceDiagram
  autonumber
  participant Op as Operador
  participant Web as Check-in web
  participant Plugin as CardOSAccess
  participant API as osaccess2-api

  Note over Web: hotelFastKeycardRecording=true

  Op->>Web: Fechas + habitación
  Web->>Plugin: soft poll UID (page)
  Plugin-->>Web: UID
  Web-->>Op: Aviso verde MIFARE card detected

  Op->>Web: Click Send credentials
  Note over Op,Web: user.clock START
  Web->>Web: Open dialog

  par Mientras elige tipo / email
    Web->>API: PREPARE(spaces, dates, uid)
    API-->>Web: upsm ready
  and
    Op->>Web: Elige KEYCARD_OFFLINE / email
  end

  Op->>Web: Accept KEYCARD_OFFLINE
  Note over Op,Web: user.blocking START

  Web->>Plugin: POST /card/cardupsm (trama ya lista)
  Plugin-->>Web: errCode=0

  Web->>API: COMMIT + mark recorded (batch)
  API-->>Web: reservation + credentials

  Web-->>Op: UI success
  Note over Op,Web: user.clock + user.blocking END
```

### 6.3 Comparación rápida

| Tramo                | Actual                           | Objetivo                                |
| -------------------- | -------------------------------- | --------------------------------------- |
| Antes de Accept      | Solo UI humana                   | Soft UID + aviso verde + PREPARE (UPSM) |
| Accept → chip        | UID + check-in O(N) + `cardupsm` | Solo `cardupsm`                         |
| Chip → UI OK         | N× updateAccessKey + 1,5 s delay | COMMIT batch (sin delay artificial)     |
| `user.blocking` tip. | ~5–8 s                           | ~1–2 s + red                            |

Si no hay UID en page: el soft poll / poll en dialog completa UID+UPSM antes del Accept cuando pueda; si no, fallback read en Accept (ver §4.2b).

---

## 7. SQL / índices y cambios de BD

### 7.1 ¿Hay cambios de BD?

| Fase | ¿Migración? | Qué |
|------|-------------|-----|
| **MVP (recomendado primero)** | **Sí, mínima** | Solo columna bool en `settings` |
| **P0 rendimiento** | Opcional pero recomendada | Índices en `access_key` (no cambian esquema de negocio) |
| **Draft server (evolución)** | Sí, mayor | Tabla `hotel_precheckin` (o flag draft en policy) + TTL/GC |

**MVP no necesita** tabla de precheck-in: el UPSM vive en memoria del dialog; COMMIT usa el check-in actual (+ mark recorded).

### 7.2 MVP — settings

Una columna en la tabla de settings del tenant (nombre tentativo):

```sql
-- Ejemplo (ajustar al estilo de migraciones TypeORM del repo)
ALTER TABLE settings
  ADD COLUMN "hotelFastKeycardRecording" boolean NOT NULL DEFAULT false;
```

- Default `false` → comportamiento legacy.
- Entity + create/update DTO + seed/defaults + form Extensions en web.

Sin más tablas en la primera entrega.

### 7.3 P0 — índices (misma data, más rápido)

No añaden columnas de negocio; aceleran blacklist / joins:

```sql
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_access_key_type_recorded
  ON access_key (type, is_recorded)
  WHERE value IS NOT NULL AND value <> '';

CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_access_key_access_credential_id
  ON access_key (access_credential_id);
```

Validar con `EXPLAIN ANALYZE` antes de darlos por cerrados. Valorar más adelante columna tipada `card_uid` si los lookups por `value` (mezcla UPSM JSON + UID) duelen.

### 7.4 Evolución — draft precheck-in (opcional)

Solo si hace falta idempotencia cuando el chip ya está grabado y el COMMIT falla:

Tabla tentativa `hotel_precheckin` (o equivalente):

| Columna | Rol |
|---------|-----|
| `id` (uuid) | `precheckinId` |
| `tenant` / schema | Multi-tenant |
| `created_by_id` | Operador |
| `valid_from` / `valid_to` | Fechas stay |
| `space_ids` / `sub_space_ids` | Scope (json o M2M) |
| `keycard_uid` | Nullable hasta captura |
| `upsm` / `key_result` | JSON trama |
| `input_hash` | Invalidar si cambian inputs |
| `status` | `awaiting_uid` \| `ready` \| `committed` \| `expired` \| `cancelled` |
| `expires_at` | TTL 10–15 min + job GC |
| `created_at` / `updated_at` | Audit |

Índice: `(expires_at)`, `(status)` para GC.

Alternativa: no tabla nueva y usar `access_policy` con `isDraft` — más acoplado al dominio de reservas (hay que filtrarlo del calendar/occupancy).

### 7.5 Qué no cambia en BD (MVP ni objetivo típico)

- Forma de `access_key` / `access_credential` / `access_policy` para el stay definitivo (siguen siendo las mismas filas al COMMIT).
- Formato UPSM en `keyResult` / `value`.
- No hace falta migración para el aviso verde ni el soft poll (solo front + setting).

---

## 8. Orden de ejecución sugerido

1. **S-1** setting bool.
2. Instrumentar `user.clock` y `user.blocking` (baseline legacy).
3. **F-1** soft UID en page.
4. **F-2 + F-3** PREPARE al open Send credentials + Accept → cardupsm (COMMIT puede ser check-in actual al inicio).
5. **F-4** COMMIT dedicado / mark recorded batch + UI success limpia.
6. **P0-\*** acelerar PREPARE (Accept muy rápido).
7. P2 + F-7 reservations.

---

## 9. Registro de avances

| Fecha      | Cambio                                                                                                                    | Autor |
| ---------- | ------------------------------------------------------------------------------------------------------------------------- | ----- |
| 2026-09-01 | Documento inicial: análisis + backlog + UID al mount                                                                      | —     |
| 2026-09-01 | Pivot: setting grabación rápida; UID al abrir Send credentials; precheck-in prepare → cardupsm → commit; reloj = cardupsm | —     |
| 2026-09-01 | Reloj = Send credentials → chip + UI; variante C (UID page + PREPARE en botón); comparativa A/B/C                         | —     |
| 2026-09-01 | §4.3 detalle precheck-in: MVP stateless vs draft, contratos prepare/commit, estados cliente                               | —     |
| 2026-09-01 | §4.2b tarjeta tarde / sin UID en page: awaiting_uid, poll en dialog, fallback Accept                                      | —     |
| 2026-09-01 | CheckinPage: aviso verde “MIFARE card detected” al capturar UID (una vez, sin errores de poll)                            | —     |
| 2026-09-01 | §6 diagramas secuencia actual vs objetivo + tabla comparativa                                                             | —     |
| 2026-09-01 | §7 cambios BD: MVP solo settings bool; índices P0; draft tabla opcional                                                   | —     |

---

## 10. Fuera de alcance (por ahora)

- Cambiar formato UPSM / límite 40 entradas CardOSAccess.
- DESFire / otras tecnologías de chip.
- Reescritura del plugin CardOSAccess (hardware floor).
- Optimizar solo PIN sin tocar el camino tarjeta.
- Poll UID agresivo con toasts en page sin setting.
- Contar como éxito solo `cardupsm` sin confirmación UI/commit (el reloj oficial incluye UI confirmada).

---

## 11. Estado real de la implementación (2026-09-06)

Lo que hay en código frente a este plan. No reescribe las secciones 1–10.

### Setting

`hotelFastKeycardRecording` (bool, **default `false`**). Columna `hotel_fast_keycard_recording` (migración `1780000000000`). Formulario Extensions (Hotel) + i18n en/es/de/fr/it. OFF = flujo legacy (UID → `POST /check-in` → assistant). ON = variante C.

### P0 backend

- `ListLockSlotsUseCase`: `includeNestedParents` + **join explícito de `lock`**. El OneToOne diferido no hidrataba `externalId` / `macAddress` / `timezoneOffset` y PREPARE devolvía 422 aunque el lock existiera (`lockId` presente; reconcile no limpiaba porque había `external_id` en BD).
- `GetCardOsAccessCardUpsmParamsUseCase`: un `listLockSlots` en vez de N× `GetLockSlot`.
- `GetSettingsUseCase`: cache request-scoped.
- `CreateAccessCredentialUseCase`: `precomputedUpsm`, `recordedCardUid`, `skipBlacklistAssert`. `KEYCARD_OFFLINE` usa `executeOfflineBatch` (**sigue siendo N `save`**, no INSERT masivo).
- Índices `access_key`: `idx_access_key_type_recorded` (parcial) y `idx_access_key_access_credential_id`.
- `UpdateAccessKeyUseCase`: al desactivar por `value`, no desactiva hermanas del mismo `accessCredentialId`.

### API stateless (variante C)

- `POST /v1/extensions/hotel/check-in/prepare` y `/commit` (permiso `hotel.checkin.create`; setting OFF → 422).
- `precheckinId` **siempre `null`**. **No hay tabla nueva.** Solo columna settings + índices.
- Hash: `hotel-check-in-prepare.util.ts` (`sha256` de spaces|dates|uid|lockSlotIds|upsm). COMMIT revalida; mismatch → `PREPARE_INPUT_MISMATCH`.
- COMMIT: `cardEncoded: true`, reenvía generate con `precomputedUpsm` + `recordedCardUid` + `skipBlacklistAssert: true`.
- `POST /v1/extensions/hotel/access-credentials/prepare` — UPSM de una policy existente.

### Web variante C (check-in)

- Soft UID en page (toast verde una vez).
- Un PREPARE por UID al abrir Send credentials; watch de la **misma** tarjeta con el dialog abierto; parar el poll UID en `cardupsm` (`uidPollHalted` + `pausePoll`).
- Poll UID **serializado** (`createSerializedUidReader`); el receiver CardOSAccess reutiliza el UID en caché (evita un segundo `/card/uid` que chocaba con el poll).
- Encode-first → COMMIT. Si COMMIT falla: `HotelCheckinCommitRetryDialog` (reutiliza el Accept original).
- Toast de tiempos (`user.clock` / `user.blocking`) **solo cliente** hasta `confirmationTimeMs`.

### Reservas (F-7)

- Soft UID con detalle seleccionado; PREPARE de policy al abrir generate; encode-first + create con `precomputedUpsm` + `recordedCardUid` + `skipBlacklistAssert`.
- Sin diálogo retry COMMIT ni hash de prepare en el create de reservas.

### `confirmationTimeMs` (esta entrega)

Columna `access_credential.confirmation_time_ms`. El cliente envía `acceptStartedAt` (epoch del Accept). El API guarda `Date.now() - acceptStartedAt` (tope 1–600000 ms). El mismo valor en cada credencial de ese Accept. Fast path incluye `cardupsm`; legacy KEYCARD_OFFLINE **no** llega hasta `errCode=0`. Staff UI no envía el campo. Detalle: [`ACCESS-CREDENTIAL-CONFIRMATION-TIME.md`](../../core/access/ACCESS-CREDENTIAL-CONFIRMATION-TIME.md).

### Problemas / huecos aún abiertos

- `skipBlacklistAssert` es flag **público** en DTOs de create y `POST /check-in` (cualquier cliente puede saltarse blacklist).
- PREPARE al abrir tragaba 422 (`.catch(() => undefined)`); conflictos/blacklist al open no se muestran.
- UPSM/UID **stale** si no se re-prepara (check-in compara UID en `waitForReadyPrepare`; reservas peor, sin `inputHash` en create).
- Reservas: sin retry COMMIT ni hash.
- Ocupación del check-in fast no invalida `['hotel','availability']` (legacy sí vía `useGenerateHotelCheckin`).
- `user.clock` / `user.blocking` no se persistían (mitigado en parte por `confirmationTimeMs`; esos toasts siguen siendo solo cliente).
- Tests de setting / browser incompletos.
- Hash `JSON.stringify(upsm)` puede dar `PREPARE_INPUT_MISMATCH` falso (orden de keys).
- COMMIT no re-assert blacklist (hash OK → skip).
- `PREPARE_NOT_READY` es `Error` genérico.
- `access_key.recordingTime` no se rellena en `executeOfflineBatch`.

