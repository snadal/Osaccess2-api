# CURLs para Crear Permisos del Sistema

## Configuración Base

```bash
# Variables de entorno (ajusta según tu configuración)
BASE_URL="http://localhost:56220/api/v1"
# O para producción:
# BASE_URL="https://service.osaccess.cloud/api/v1"

# Token JWT (obtén uno autenticándote primero)
TOKEN="tu_token_jwt_aqui"

# Tenant ID (si es necesario)
TENANT_ID="tu_tenant_id"
```

---

## 1. Crear Permisos para ROOT (Todos los permisos)

```bash
curl -X POST "${BASE_URL}/system-permissions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "x-tenant-id: ${TENANT_ID}" \
  -d '{
    "role": "ROOT",
    "usersList": true,
    "usersCreate": true,
    "usersUpdate": true,
    "usersDelete": true,
    "floorList": true,
    "floorCreate": true,
    "floorUpdate": true,
    "floorDelete": true,
    "systemPermissionsList": true,
    "systemPermissionsCreate": true,
    "systemPermissionsUpdate": true,
    "systemPermissionsDelete": true
  }'
```

**Respuesta esperada:**

```json
{
  "data": {
    "id": 1,
    "role": "ROOT",
    "usersList": true,
    "usersCreate": true,
    "usersUpdate": true,
    "usersDelete": true,
    "floorList": true,
    "floorCreate": true,
    "floorUpdate": true,
    "floorDelete": true,
    "systemPermissionsList": true,
    "systemPermissionsCreate": true,
    "systemPermissionsUpdate": true,
    "systemPermissionsDelete": true,
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

## 2. Crear Permisos para ADMIN (Solo lectura, sin crear/actualizar/eliminar)

```bash
curl -X POST "${BASE_URL}/system-permissions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "x-tenant-id: ${TENANT_ID}" \
  -d '{
    "role": "ADMIN",
    "usersList": true,
    "usersCreate": false,
    "usersUpdate": false,
    "usersDelete": false,
    "floorList": true,
    "floorCreate": false,
    "floorUpdate": false,
    "floorDelete": false,
    "systemPermissionsList": true,
    "systemPermissionsCreate": false,
    "systemPermissionsUpdate": false,
    "systemPermissionsDelete": false
  }'
```

**Respuesta esperada:**

```json
{
  "data": {
    "id": 2,
    "role": "ADMIN",
    "usersList": true,
    "usersCreate": false,
    "usersUpdate": false,
    "usersDelete": false,
    "floorList": true,
    "floorCreate": false,
    "floorUpdate": false,
    "floorDelete": false,
    "systemPermissionsList": true,
    "systemPermissionsCreate": false,
    "systemPermissionsUpdate": false,
    "systemPermissionsDelete": false,
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

## 3. Verificar Permisos de un Rol

```bash
# Obtener permisos por rol
curl -X GET "${BASE_URL}/system-permissions?role=ROOT" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "x-tenant-id: ${TENANT_ID}"
```

---

## 4. Listar Todos los Permisos

```bash
curl -X GET "${BASE_URL}/system-permissions/list" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "x-tenant-id: ${TENANT_ID}"
```

---

## 5. Probar Acceso con Diferentes Roles

### Usuario con rol ROOT (debe poder listar usuarios)

```bash
curl -X GET "${BASE_URL}/users" \
  -H "Authorization: Bearer ${TOKEN_ROOT}" \
  -H "x-tenant-id: ${TENANT_ID}"
```

✅ **Resultado esperado:** Lista de usuarios (200 OK)

### Usuario con rol ADMIN (debe poder listar usuarios)

```bash
curl -X GET "${BASE_URL}/users" \
  -H "Authorization: Bearer ${TOKEN_ADMIN}" \
  -H "x-tenant-id: ${TENANT_ID}"
```

✅ **Resultado esperado:** Lista de usuarios (200 OK)

### Usuario con rol sin permisos (NO debe poder listar usuarios)

```bash
curl -X GET "${BASE_URL}/users" \
  -H "Authorization: Bearer ${TOKEN_SIN_PERMISOS}" \
  -H "x-tenant-id: ${TENANT_ID}"
```

❌ **Resultado esperado:**

```json
{
  "statusCode": 401,
  "message": "Insufficient permissions. Required: users.list",
  "error": "Unauthorized"
}
```

---

## Notas Importantes

1. **Primero debes crear los permisos** antes de que el sistema funcione correctamente.
2. **El token JWT debe contener el rol del usuario** en `request.user.role`.
3. **Si no tienes permisos creados**, todos los endpoints protegidos con `@Right()` fallarán.
4. **ROOT debe tener todos los permisos** para poder gestionar el sistema.
5. **ADMIN solo tiene permisos de lectura** según el ejemplo, pero puedes ajustarlo según tus necesidades.

---

## Script Completo de Inicialización

```bash
#!/bin/bash

BASE_URL="http://localhost:56220/api/v1"
TOKEN="tu_token_jwt"
TENANT_ID="tu_tenant_id"

# Crear ROOT
echo "Creando permisos para ROOT..."
curl -X POST "${BASE_URL}/system-permissions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "x-tenant-id: ${TENANT_ID}" \
  -d '{
    "role": "ROOT",
    "usersList": true,
    "usersCreate": true,
    "usersUpdate": true,
    "usersDelete": true,
    "floorList": true,
    "floorCreate": true,
    "floorUpdate": true,
    "floorDelete": true,
    "systemPermissionsList": true,
    "systemPermissionsCreate": true,
    "systemPermissionsUpdate": true,
    "systemPermissionsDelete": true
  }'

echo -e "\n\n"

# Crear ADMIN
echo "Creando permisos para ADMIN..."
curl -X POST "${BASE_URL}/system-permissions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "x-tenant-id: ${TENANT_ID}" \
  -d '{
    "role": "ADMIN",
    "usersList": true,
    "usersCreate": false,
    "usersUpdate": false,
    "usersDelete": false,
    "floorList": true,
    "floorCreate": false,
    "floorUpdate": false,
    "floorDelete": false,
    "systemPermissionsList": true,
    "systemPermissionsCreate": false,
    "systemPermissionsUpdate": false,
    "systemPermissionsDelete": false
  }'

echo -e "\n\nPermisos creados exitosamente!"
```
