# Auditoría de arquitectura y seguridad — osaccess2-api

| | |
|---|---|
| **Fecha** | 3 de septiembre de 2026 |
| **Alcance** | Revisión estática de `osaccess2-api` (NestJS 11, v1.5.6) como arquitectura, software y ciberseguridad |
| **Método** | Código real contrastado con `ARCHITECTURE.md`. Sin pentest en runtime |
| **Pareja** | Hallazgos de cliente en [`../osaccess2-web/AUDIT.md`](../osaccess2-web/AUDIT.md) |

## Veredicto

La estructura modular (core / extensions / integrations), el **database-per-tenant** y el patrón use-case-por-endpoint son sólidos. La autenticación y la autorización **no están a la altura de un sistema de cerraduras**.

Cinco problemas son explotables con el flujo de código actual, no teóricos: JWT sin tenant, bootstrap público, RBAC fail-open, apertura remota por código débil, y `includeSensitiveFields` en GET de usuarios.

`ARCHITECTURE.md` describe CQRS, `Permission/Method/Key`, login `/api/auth/login` y JWT con `tenantId`. Nada de eso es el sistema actual (`AccessPolicy` / `AccessCredential` / `AccessKey`, login `/v1/extensions/iam/auth/login`).

---

## Críticos

### C1 — JWT sin vínculo de tenant

**CWE:** CWE-287, CWE-653

El payload es `{ id, name, email, role }`, firmado con `JWT_SECRET` global. `UserValidationInterceptor` busca `user.id` en la base del header `x-tenant-id`.

**Evidencia**

- `src/modules/extensions/iam/auth/dtos/auth-payload.dto.ts`
- `src/modules/extensions/iam/auth/use-cases/post-login/post-login.use-case.ts`
- `src/shared/auth/interceptors/user-validation.interceptor.ts`

**Impacto.** Un Root del hotel A (`id` casi siempre 1 por el seed) autentica como `id=1` del hotel B si conoce el `x-tenant-id` (subdominio). El aislamiento físico por base de datos queda anulado en la capa de sesión.

**Remedio.** Incluir `tenantId` / subdomain en el payload, rechazar mismatch con `x-tenant-id`. Ideal: secreto JWT por tenant o `aud`/`iss` por hotel.

---

### C2 — Bootstrap de tenant público

**CWE:** CWE-306, CWE-201

`POST /v1/tenant` y `POST /v1/extensions/root/tenant/initialize` son `@Public()`. `OSADMIN_INTEGRATION_API_KEY` existe, pero solo se usa **de salida** hacia OSAdmin, no para proteger estos endpoints. La respuesta de initialize incluye `rootUserPassword` / `adminUserPassword`.

**Evidencia**

- `src/modules/core/organization/tenant/use-cases/create-tenant/create-tenant.controller.ts`
- `src/modules/extensions/root/use-cases/root-initialize-tenant/root-initialize-tenant.controller.ts`
- `src/modules/extensions/root/use-cases/root-initialize-tenant/root-initialize-tenant.use-case.ts` (return `seedResponse`)
- `src/config/index.ts` (`OSADMIN_INTEGRATION_API_KEY`)

**Impacto.** Quien conozca un `x-tenant-id` de un tenant OSAdmin aún no `isFullInitialized` crea Root/Admin y recibe las contraseñas en claro.

**Remedio.** Exigir `x-osadmin-api-key` (comparación timing-safe), mTLS o red privada. No devolver passwords por HTTP.

---

### C3 — Autorización fail-open

**CWE:** CWE-862

`RightsEnforcementInterceptor` solo aplica si el handler tiene `@RequireRights`. Si falta, cualquier JWT del tenant pasa. `RolesGuard` también permite cuando no hay `@Roles`.

Ejemplos **sin** rights: `GET /v1/users`, `GET /v1/locks`, `GET /v1/access-keys/:id`, `GET /v1/extensions/staff/users`, `POST /v1/tenant/seed`, `POST /v1/settings`, `PUT /v1/integrations/omnilock/lock/unlock`.

**Evidencia**

- `src/shared/auth/interceptors/rights-enforcement.interceptor.ts` (early return si no hay rights)
- `src/shared/auth/guards/roles.guard.ts`
- `src/modules/core/iam/users/use-cases/list-users/list-users.controller.ts`
- `src/modules/core/organization/tenant/use-cases/launch-tenant-seed/launch-tenant-seed.controller.ts`
- `src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-unlock-lock/omnilock-unlock-lock.controller.ts`

**Impacto.** Un Operator (o cualquier cuenta con JWT) lista usuarios, lee PINs, siembra el tenant o abre cerraduras por la API de integración.

**Remedio.** Deny-by-default: ruta no `@Public` y sin `@RequireRights` → 403. Auditoría mecánica de controllers. Integrations HTTP solo bajo `debugTools.*` o sin exposición HTTP.

---

### C4 — Apertura remota pública por código de reserva

**CWE:** CWE-330, CWE-284

`GET /v1/extensions/hotel/guest-reservations/:code` y `POST .../remote-opening` son `@Public()`. El código son 6 caracteres de un charset de 32, generados con `Math.random()`.

**Evidencia**

- `src/modules/extensions/hotel/guest-reservations/use-cases/get-hotel-guest-reservation/get-hotel-guest-reservation.controller.ts`
- `src/modules/extensions/hotel/guest-reservations/use-cases/post-hotel-guest-reservation-remote-opening/`
- `src/modules/extensions/hotel/use-cases/generate-hotel-check-in/generate-hotel-check-in.use-case.ts` (generación del código)

**Impacto.** Con `x-tenant-id` del hotel, brute-force / guessing abre la puerta. El rate-limit global (120/min) no basta frente a un código corto y no CSPRNG.

**Remedio.** `crypto.randomInt` / `randomBytes`, código más largo, rate-limit por IP+código, token firmado de un solo uso o prueba de posesión antes de `remote-open`.

---

### C5 — `includeSensitiveFields` en GET de usuarios

**CWE:** CWE-200, CWE-862

`GetUserDto.includeSensitiveFields` es un query público. El use-case hace `addSelect` de `password`, `omnilockUsername` y `omnilockPassword`. `GET /users`, `GET /users/:id` y `GET /users/me` **no** tienen `@RequireRights`. El `select: false` de la entidad queda anulado.

**Evidencia**

- `src/modules/core/iam/users/use-cases/get-user/get-user.dto.ts`
- `src/modules/core/iam/users/use-cases/get-user/get-user.use-case.ts`
- `src/modules/core/iam/users/use-cases/get-user/get-user.controller.ts`

**Impacto.** Cualquier JWT del tenant lee hashes bcrypt y credenciales Omnilock de otros usuarios.

**Remedio.** Quitar el flag del contrato HTTP. Uso interno server-side solamente. Nunca devolver `password` ni `omnilockPassword` al cliente. Añadir rights a GET/LIST users.

---

## Altos

| ID | Problema | Evidencia | Impacto / remedio |
|----|----------|-----------|-------------------|
| H1 | Webhook Omnilock `@Public()` sin HMAC | `src/modules/extensions/omnilock/use-cases/webhook/` | Inyección de aperturas falsas. Firmar + timestamp + secreto por tenant |
| H2 | API keys de usuario en claro; defaults de `UPKEY_*` / `OSADMIN_*` en Zod; JWT 30d | `api-key.strategy.ts`, `src/config/index.ts` | Dump de DB = impersonación. Hash de keys; fail-fast en prod si el default sigue; access cortos |
| H3 | JWT extraíble de query `accessToken`; revocación in-memory | `src/shared/auth/strategies/jwt.strategy.ts`, `token-revocation.service.ts` | Tokens en logs/Referer. Logout no sobrevive restart ni multi-réplica. Quitar query extractor; denylist Redis/DB |
| H4 | HTTP logs guardan body de login (password + `accessToken`) | `src/shared/logging/interceptors/http-response.interceptor.ts` | Fuga en backups y soporte. Redactar |
| H5 | CORS `*.osaccess.cloud` + `credentials: true`; cookie SameSite=lax | `src/config/index.ts` `corsOptions` | api.* y `{tenant}.*` son same-site → CSRF autenticado desde un subdominio XSS. Restringir orígenes |
| H6 | `Math.random()` para passwords (8 chars), PINs 4 dígitos, PIN móvil | `generate-random-password.util.ts`, `create-access-key.use-case.ts` | CWE-338. Usar `crypto.randomBytes` / `randomInt` |
| H7 | Swagger `/docs` siempre on; sin Helmet; SSL DB `rejectUnauthorized: false`; `/metrics` público si key vacía | `src/main.ts`, `repository.service.ts` | Mapa de la API, MITM a Postgres, fingerprinting. Gate por entorno |
| H8 | `POST /v1/tenant/seed` y `POST /v1/settings` autenticados sin rights | controllers correspondientes | Re-semilla o cambio de extensión. Cubierto por deny-by-default (C3) |
| H9 | `OmnitecEncryptor`: XOR y clave en el binario | `src/lib/omnitec/cryptography/omnitec-encryptor.lib.ts` | CWE-321. Material por hotel en KMS; AES-GCM; rotación |
| H10 | `GET /access-keys/:id` y lookup por PIN sin rights; `value` no es `select: false` | `get-access-key.controller.ts` | Enumeración de PINs. Rights + no devolver `value` salvo roles privilegiados |
| H11 | `UpdateUser` asigna cualquier `roleId` (incluido Root) | `update-user.use-case.ts`; `assertProtectedRoleNotMutable` solo cubre el rol existente | CWE-269. Solo Root puede asignar Root/Admin |

---

## Medios

| ID | Problema | Notas |
|----|----------|--------|
| M1 | Docs vs código | `ARCHITECTURE.md`: CQRS, Permission/Method/Key, login `/api/auth/login`, JWT con tenantId. Código: use-cases CRUD, Access\*, `/v1/extensions/iam/auth/login` |
| M2 | Doble superficie HTTP | Core (`/users`, `/locks`) + extensions (`/extensions/staff/...`) + integrations Omnilock como API. Dos sitios donde olvidar rights |
| M3 | `RepositoryService` god-object request-scoped | No es Repository de dominio: factory TypeORM + OSAdmin + migraciones. Pools `max: 3`. Transacciones casi ausentes |
| M4 | Catálogo de rights duplicado | API tiene `debugTools.omnilock.list` (Root-only). El web no. Ver `osaccess2-web/AUDIT.md` |
| M5 | God use-cases y acoplamiento invertido | `create-access-credential` ~662 líneas; core importa utils de `extensions/upkey`. `CoreModule` reexporta todo. Varios `forwardRef` |
| M6 | `RolesGuard` compara `user.role === string`; tras el interceptor `role` es entidad | Guard global que no autoriza. `RightsGuard` es no-op (`return true`) |
| M7 | Cache de usuario 30 s | Usuario desactivado sigue operando hasta TTL |
| M8 | bcrypt cost 10 | OWASP recomienda ≥12 |
| M9 | Handlebars `<<&var>>` → `{{{var}}}` sin escape | XSS en email si plantillas/variables son controlables |
| M10 | SSRF vía `tenant.omnilockServiceUrl` | Quien tenga `organization.tenant.update` apunta axios a red interna |
| M11 | Login enumerable | Mensajes distintos “user not found” vs “password incorrect” |
| M12 | `POST .../auth/exchange` `@Public` setea cookie sin verificar el Bearer | Session fixation / cookie con basura |
| M13 | `/health` público con pid, uptime, versión, memoria | Fingerprinting |
| M14 | `GET /check-in/:token` 302 a URLs de settings sin allowlist | Open redirect (CWE-601) |

---

## Bajos

- Scripts npm con `set NODE_OPTIONS=...` y `%npm_config_name%` (solo Windows).
- `NODE_ENV` Zod solo `development \| production` (no staging).
- Validación a mano en webhook e initialize pese a tener DTO.
- Poco tracing distribuido (solo `traceId` local).
- Cobertura: ~30 % de use-cases con spec; ~11 specs de ~273 controllers. Huecos: bootstrap público, webhook, remote-opening, aislamiento JWT↔tenant.

---

## Controles que sí están bien

- Database-per-tenant vía OSAdmin, migraciones lazy por DataSource, `relationLoadStrategy: 'query'`.
- Use-case por operación; `RequestContextService` (no `@Inject(REQUEST)` en dominio).
- Zod fail-fast al arranque; `JWT_SECRET` default aborta en production.
- `select: false` en password / apiKey / omnilock\* (anulado por C5 si se usa el flag).
- Cookie HttpOnly + Secure en production (el cliente web lo anula con `localStorage`; ver audit del web).
- Catálogo RBAC cerrado + interceptor **cuando hay** `@RequireRights`; Root-only para http logs y debug Omnilock.
- Upkey: `x-upkey-api-key` timing-safe; well-known App Links / Universal Links.
- ValidationPipe whitelist + `forbidNonWhitelisted`.
- Rate limit global; Prometheus; health Terminus; errores estilo RFC 7807.
- API key de usuario solo en header (no query).

---

## Plan de remediación (orden)

1. Atar JWT al tenant (C1).
2. Cerrar bootstrap con clave OSAdmin; no devolver passwords (C2).
3. Deny-by-default en rights; quitar `includeSensitiveFields` del HTTP; rights en GET users/access-keys; bloquear `roleId` Root (C3, C5, H8, H10, H11).
4. Identidad de huésped: CSPRNG, rate-limit, prueba de posesión (C4).
5. Quitar JWT de query; revocación distribuida; verificar Bearer en exchange (H3, M12).
6. Hash de API keys; redactar http_logs; Helmet; Swagger off en prod; SSL verify; fail-fast de keys de integración; sacar `ENCRYPTION_KEY` del binario (H2, H4, H7, H9).
7. Entropía CSPRNG; bcrypt ≥12 (H6, M8).
8. Un solo catálogo de rights compartido con el web; cliente OpenAPI; reescribir `ARCHITECTURE.md`.
9. Allowlist de `omnilockServiceUrl` y URLs de store; escape por defecto en emails (M9, M10, M14).

---

*Documento generado el 3 de septiembre de 2026. Revisión estática; un pentest debería confirmar brute-force del código de reserva y enumeración de subdominios.*
