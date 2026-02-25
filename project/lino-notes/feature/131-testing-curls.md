# Curls de Prueba - Feature 131: Selección de Templates de Email

## Token y Configuración Base

```bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwibmFtZSI6ImRhbmllbDEiLCJlbWFpbCI6ImRhbmllbDFAb21uaXRlY3N5c3RlbXMuY29tIiwiaWF0IjoxNzcwMjE0MjU2LCJleHAiOjE3NzI4MDYyNTZ9.JSEnoohc7pMWJQQwzaY_SFgLBVqAgPsfzkR-Q35_Zc4"
TENANT="daniel1"
BASE_URL="http://localhost:56220"
```

---

## Caso 1: Staff + Pin Code

**Descripción**: Usuario Staff con credencial Pin Code. Se envía email con template `STAFF-SEND_PIN_CODES`.

**Requisitos**: 
- `permissionId` debe corresponder a un permission cuyo `owner.extension = STAFF_MANAGEMENT`

```bash
curl --location 'http://localhost:56220/api/v1/methods' \
--header "x-tenant-id: daniel1" \
--header 'Content-Type: application/x-www-form-urlencoded' \
--header "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwibmFtZSI6ImRhbmllbDEiLCJlbWFpbCI6ImRhbmllbDFAb21uaXRlY3N5c3RlbXMuY29tIiwiaWF0IjoxNzcwMjE0MjU2LCJleHAiOjE3NzI4MDYyNTZ9.JSEnoohc7pMWJQQwzaY_SFgLBVqAgPsfzkR-Q35_Zc4" \
--data-urlencode 'type=PIN_CODE' \
--data-urlencode 'permissionId=1' \
--data-urlencode 'email=paulino.salvador@omnitecsystems.com' \
--data-urlencode 'phoneNumber=64129837' \
--data-urlencode 'invalidatePreviousMethods=true'
```

**Resultado esperado**: 
- Método creado exitosamente
- Email enviado con template `STAFF-SEND_PIN_CODES-{LANG}-{VERSION}`
- Log: `"Using template language: {LANG} from template {ID}"`
- Log: `"Email sent successfully to {email} for method {id} using template {templateId}"`

---

## Caso 2: Staff + Mobile Key

**Descripción**: Usuario Staff con credencial Mobile Key. **NO se envía email**.

**Requisitos**: 
- `permissionId` debe corresponder a un permission cuyo `owner.extension = STAFF_MANAGEMENT`

```bash
curl --location 'http://localhost:56220/api/v1/methods' \
--header "x-tenant-id: daniel1" \
--header 'Content-Type: application/x-www-form-urlencoded' \
--header "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwibmFtZSI6ImRhbmllbDEiLCJlbWFpbCI6ImRhbmllbDFAb21uaXRlY3N5c3RlbXMuY29tIiwiaWF0IjoxNzcwMjE0MjU2LCJleHAiOjE3NzI4MDYyNTZ9.JSEnoohc7pMWJQQwzaY_SFgLBVqAgPsfzkR-Q35_Zc4" \
--data-urlencode 'type=MOBILE_KEY' \
--data-urlencode 'permissionId=1' \
--data-urlencode 'email=paulino.salvador@omnitecsystems.com' \
--data-urlencode 'phoneNumber=64129837' \
--data-urlencode 'invalidatePreviousMethods=true'
```

**Resultado esperado**: 
- Método creado exitosamente
- **NO se envía email**
- Log: `"Skipping email send: Staff + Mobile Key combination does not send email (only user email identifier, no password)"`
- El email del usuario se registra como identificador visible, pero no se envía contraseña

---

## Caso 3: Hotel + Pin Code

**Descripción**: Usuario Hotel (Guest) con credencial Pin Code. Se envía email con template `HOTEL-SEND_PIN_CODES`.

**Requisitos**: 
- `permissionId` debe corresponder a un permission cuyo `owner.extension = HOTEL_MANAGEMENT`
- **Nota**: Ajusta el `permissionId` según tus datos de prueba

```bash
curl --location 'http://localhost:56220/api/v1/methods' \
--header "x-tenant-id: daniel1" \
--header 'Content-Type: application/x-www-form-urlencoded' \
--header "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwibmFtZSI6ImRhbmllbDEiLCJlbWFpbCI6ImRhbmllbDFAb21uaXRlY3N5c3RlbXMuY29tIiwiaWF0IjoxNzcwMjE0MjU2LCJleHAiOjE3NzI4MDYyNTZ9.JSEnoohc7pMWJQQwzaY_SFgLBVqAgPsfzkR-Q35_Zc4" \
--data-urlencode 'type=PIN_CODE' \
--data-urlencode 'permissionId=2' \
--data-urlencode 'email=guest@example.com' \
--data-urlencode 'phoneNumber=64129837' \
--data-urlencode 'invalidatePreviousMethods=true'
```

**Resultado esperado**: 
- Método creado exitosamente
- Email enviado con template `HOTEL-SEND_PIN_CODES-{LANG}-{VERSION}`
- Log: `"Using template language: {LANG} from template {ID}"`
- Log: `"Email sent successfully to {email} for method {id} using template {templateId}"`

---

## Caso 4: Hotel + Mobile Key

**Descripción**: Usuario Hotel (Guest) con credencial Mobile Key. Se envía email con template `HOTEL-SEND_MOBILE_KEYS` con información de reserva.

**Requisitos**: 
- `permissionId` debe corresponder a un permission cuyo `owner.extension = HOTEL_MANAGEMENT`
- **Nota**: Ajusta el `permissionId` según tus datos de prueba

```bash
curl --location 'http://localhost:56220/api/v1/methods' \
--header "x-tenant-id: daniel1" \
--header 'Content-Type: application/x-www-form-urlencoded' \
--header "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwibmFtZSI6ImRhbmllbDEiLCJlbWFpbCI6ImRhbmllbDFAb21uaXRlY3N5c3RlbXMuY29tIiwiaWF0IjoxNzcwMjE0MjU2LCJleHAiOjE3NzI4MDYyNTZ9.JSEnoohc7pMWJQQwzaY_SFgLBVqAgPsfzkR-Q35_Zc4" \
--data-urlencode 'type=MOBILE_KEY' \
--data-urlencode 'permissionId=2' \
--data-urlencode 'email=guest@example.com' \
--data-urlencode 'phoneNumber=64129837' \
--data-urlencode 'invalidatePreviousMethods=true'
```

**Resultado esperado**: 
- Método creado exitosamente
- Email enviado con template `HOTEL-SEND_MOBILE_KEYS-{LANG}-{VERSION}`
- Log: `"Using template language: {LANG} from template {ID}"`
- Log: `"Email sent successfully to {email} for method {id} using template {templateId}"`
- El email contiene información de la reserva asociada a la mobile key

---

## Notas de Prueba

1. **Verificar Permission Owner**: Antes de probar, verifica que:
   - Para Casos 1 y 2: `permission.owner.extension = 'STAFF_MANAGEMENT'`
   - Para Casos 3 y 4: `permission.owner.extension = 'HOTEL_MANAGEMENT'`

2. **Verificar Templates en BD**: Asegúrate de que existan los templates correspondientes:
   - `STAFF-SEND_PIN_CODES-ES-1` o `STAFF-SEND_PIN_CODES-EN-1`
   - `HOTEL-SEND_PIN_CODES-ES-1` o `HOTEL-SEND_PIN_CODES-EN-1`
   - `HOTEL-SEND_MOBILE_KEYS-ES-1` o `HOTEL-SEND_MOBILE_KEYS-EN-1`

3. **Logs a Revisar**:
   - `"Selecting email template: extension={EXT}, action={ACT}, language=any, version=latest"`
   - `"Email template selected: {ID} - {NAME} (language: {LANG})"`
   - `"Skipping email send: Staff + Mobile Key..."` (solo Caso 2)
   - `"Using template language: {LANG} from template {ID}"`
   - `"Email sent successfully to {email}..."` (excepto Caso 2)

4. **Validación de Parámetros**: Si el template tiene esquema de parámetros, se validará antes de enviar el email.
