# OSAccess 2 - Security Model

## Objetivo

Definir la propuesta de seguridad para:

- usuarios
- API keys
- sesiones
- secretos de integracion
- webhooks
- auditoria

---

## Principios

1. Nunca guardar secretos planos si no son estrictamente necesarios.
2. Reutilizar la misma autorizacion funcional para sesion y API key.
3. Separar autenticacion de autorizacion.
4. Registrar eventos administrativos y de seguridad importantes.
5. Mantener la primera version simple, pero sin decisiones peligrosas.

---

## Usuarios

## Passwords

- guardar solo `password_hash`
- usar Argon2id o bcrypt con coste suficientemente alto
- nunca almacenar password reversible

## Sesion web

Propuesta:

- access token JWT corto
- refresh token con hash persistido si necesitais renovacion

Recomendacion inicial:

- JWT corto para API
- si ya teneis sesion simple y os sirve, no introducir refresh tokens hasta que haya necesidad real

---

## API keys

## Regla aprobada

- una sola API key activa por usuario
- puede regenerarse
- al regenerar, la anterior queda invalidada inmediatamente
- la API key se envia por email
- no se muestra en frontend

## Recomendacion de almacenamiento

Guardar en `users`:

- `api_key_hash`
- `api_key_last_generated_at`
- `api_key_last_used_at`

No guardar:

- el valor plano de la API key

## Flujo recomendado

### Generacion

1. generar valor aleatorio de alta entropia
2. hashearlo
3. persistir solo el hash
4. enviar el valor plano por email
5. registrar `audit_event`

### Uso

1. llega API key
2. buscar usuario candidato por selector si existe, o comparar contra hash
3. validar hash
4. autenticar como ese usuario
5. autorizar igual que una sesion normal:
   - `role_permissions`
   - `tenant_capabilities`
6. actualizar `api_key_last_used_at`

### Regeneracion

1. generar nueva key
2. sobrescribir `api_key_hash`
3. actualizar `api_key_last_generated_at`
4. invalidar inmediatamente la anterior
5. enviar nueva key por email
6. registrar `audit_event`

## Recomendacion adicional

Si quereis mejorar eficiencia sin perder seguridad, podeis usar:

- `api_key_prefix`
- `api_key_hash`

Flujo:

- buscar por prefix
- verificar hash

No es obligatorio en la primera version si el volumen es pequeno.

---

## Autorizacion

Una API key no da permisos especiales por si sola.

La autorizacion efectiva debe ser exactamente la misma que para un usuario autenticado por login:

- `tenant_capabilities`
- `role_permissions`

Cadena recomendada:

1. autenticar identidad por JWT o API key
2. resolver tenant
3. verificar schema del tenant
4. verificar capability activa
5. verificar permission del rol

---

## Secretos de integracion

## Regla

Todo secreto reversible de integracion debe almacenarse cifrado, no hasheado.

Ejemplos:

- password de Omnilock
- API secrets de terceros
- credenciales de SMTP o similares si alguna vive en DB

## Recomendacion

Modelo de datos:

- cifrado en reposo con `*_ciphertext`

Ejemplos:

- `omnilock_password_ciphertext`

## Mejor practica

Si el despliegue lo permite:

- claves maestras fuera de la DB
- secret manager o KMS

Si no:

- clave de cifrado en variable de entorno protegida
- rotacion planificada mas adelante

---

## Secretos por tenant

No mezclar secretos de tenant con entidades del core si no forman parte del dominio.

Propuesta:

- `tenant_integration_credentials`

o mantenerlos fuera de la tenant DB si dependen de OSAdmin o sistema central.

## Regla

- el core no deberia leer secretos directamente
- los adaptadores de integracion los resuelven a traves de servicios o puertos

---

## Webhooks

Para endpoints como Omnilock webhook:

- no usar `RolePermissionGuard`
- usar firma compartida, token secreto o validacion del proveedor

## Recomendacion

- cabecera de firma
- timestamp
- validacion anti-replay si es posible
- registrar fallos de firma

---

## Auditoria

## `audit_events`

Propuesta:

- tabla append-only
- registrar eventos administrativos y de seguridad

Eventos minimos recomendados:

- login correcto o fallido relevante
- regeneracion de API key
- asignacion de rol
- cambio de permissions
- activacion o desactivacion de capabilities
- emision o revocacion de credenciales
- operaciones sensibles de facilities

## Nota

No intentaria auditarlo absolutamente todo desde el primer dia.

Me centraria en acciones:

- de seguridad
- administrativas
- con impacto operacional

---

## Rate limiting

## Recomendacion

Aplicar rate limit al menos en:

- login
- regeneracion de API key
- endpoints sensibles de emision
- webhooks si el proveedor lo tolera

No lo meteria como centro del diseno ahora, pero si como requisito de implementacion.

---

## Propuesta final

1. `password_hash` para usuarios.
2. `api_key_hash` con una sola API key activa por usuario.
3. regeneracion invalida la anterior de inmediato.
4. API key y sesion comparten la misma autorizacion.
5. secretos reversibles cifrados.
6. webhooks protegidos por firma o secreto, no por rol.
7. `audit_events` append-only para eventos sensibles.

