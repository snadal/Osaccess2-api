# Guía de Pruebas - System Permissions

## 📋 Información de la Tabla

**Nombre de la tabla:** `system_permissions`

**Estructura:**

- `id` (PK)
- `role` (unique) - Ej: "ROOT", "ADMIN"
- `users.list`, `users.create`, `users.update`, `users.delete` (boolean)
- `floor.list`, `floor.create`, `floor.update`, `floor.delete` (boolean)
- `system-permissions.list`, `system-permissions.create`, `system-permissions.update`, `system-permissions.delete` (boolean)
- `isActive` (boolean)
- `createdAt`, `updatedAt` (timestamp)

---

## 🚀 Paso 1: Obtener Token JWT

Primero necesitas autenticarte para obtener un token:

```bash
# 1. Login (ajusta email y password según tu usuario)
curl -X POST "http://localhost:56220/api/v1/auth/login" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -H "x-tenant-id: tu_tenant_id" \
  -d "email=tu_email@ejemplo.com&password=tu_password"

# Respuesta esperada:
# {
#   "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
# }
```

**Guarda el token en una variable:**

```bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
TENANT_ID="tu_tenant_id"
BASE_URL="http://localhost:56220/api/v1"
```

---

## 🎯 Paso 2: Crear Permisos Iniciales

### 2.1 Crear Permisos para ROOT (Todos los permisos)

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

### 2.2 Crear Permisos para ADMIN (Solo lectura)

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

### 2.3 Verificar que se crearon

```bash
# Listar todos los permisos
curl -X GET "${BASE_URL}/system-permissions/list" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "x-tenant-id: ${TENANT_ID}"
```

---

## ✅ Paso 3: Probar Acceso CON Permisos

### 3.1 Usuario ROOT - Puede listar usuarios ✅

```bash
# Login como usuario ROOT
curl -X POST "${BASE_URL}/auth/login" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -H "x-tenant-id: ${TENANT_ID}" \
  -d "email=root@ejemplo.com&password=password123"

# Guarda el token de ROOT
TOKEN_ROOT="token_del_usuario_root"

# Intentar listar usuarios (debe funcionar)
curl -X GET "${BASE_URL}/users" \
  -H "Authorization: Bearer ${TOKEN_ROOT}" \
  -H "x-tenant-id: ${TENANT_ID}"

# ✅ Resultado esperado: 200 OK con lista de usuarios
```

### 3.2 Usuario ADMIN - Puede listar usuarios ✅

```bash
# Login como usuario ADMIN
curl -X POST "${BASE_URL}/auth/login" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -H "x-tenant-id: ${TENANT_ID}" \
  -d "email=admin@ejemplo.com&password=password123"

# Guarda el token de ADMIN
TOKEN_ADMIN="token_del_usuario_admin"

# Intentar listar usuarios (debe funcionar porque tiene usersList: true)
curl -X GET "${BASE_URL}/users" \
  -H "Authorization: Bearer ${TOKEN_ADMIN}" \
  -H "x-tenant-id: ${TENANT_ID}"

# ✅ Resultado esperado: 200 OK con lista de usuarios
```

---

## ❌ Paso 4: Probar Acceso SIN Permisos

### 4.1 Crear un rol SIN permisos

```bash
# Crear permisos para un rol GUEST sin ningún permiso
curl -X POST "${BASE_URL}/system-permissions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "x-tenant-id: ${TENANT_ID}" \
  -d '{
    "role": "GUEST",
    "usersList": false,
    "usersCreate": false,
    "usersUpdate": false,
    "usersDelete": false,
    "floorList": false,
    "floorCreate": false,
    "floorUpdate": false,
    "floorDelete": false,
    "systemPermissionsList": false,
    "systemPermissionsCreate": false,
    "systemPermissionsUpdate": false,
    "systemPermissionsDelete": false
  }'
```

### 4.2 Intentar acceder sin permisos ❌

```bash
# Login como usuario GUEST
curl -X POST "${BASE_URL}/auth/login" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -H "x-tenant-id: ${TENANT_ID}" \
  -d "email=guest@ejemplo.com&password=password123"

# Guarda el token de GUEST
TOKEN_GUEST="token_del_usuario_guest"

# Intentar listar usuarios (debe fallar)
curl -X GET "${BASE_URL}/users" \
  -H "Authorization: Bearer ${TOKEN_GUEST}" \
  -H "x-tenant-id: ${TENANT_ID}"

# ❌ Resultado esperado: 401 Unauthorized
# {
#   "type": "https://developers.osaccess.cloud/problems/authentication-error",
#   "title": "Authentication Error",
#   "status": 401,
#   "detail": "Insufficient permissions. Required: users.list",
#   "instance": "/api/v1/users",
#   "traceId": "..."
# }
```

### 4.3 Intentar crear usuario sin permiso ❌

```bash
# Intentar crear un usuario (ADMIN no tiene usersCreate: true)
curl -X POST "${BASE_URL}/users" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN_ADMIN}" \
  -H "x-tenant-id: ${TENANT_ID}" \
  -d '{
    "name": "Nuevo Usuario",
    "email": "nuevo@ejemplo.com"
  }'

#    Resultado esperado: 401 Unauthorized
# {
#   "status": 401,
#   "detail": "Insufficient permissions. Required: users.create"
# }
```

---

## 🧪 Script Completo de Pruebas

```bash
#!/bin/bash

# Configuración
BASE_URL="http://localhost:56220/api/v1"
TENANT_ID="tu_tenant_id"

echo "=== 1. Login ==="
LOGIN_RESPONSE=$(curl -s -X POST "${BASE_URL}/auth/login" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -H "x-tenant-id: ${TENANT_ID}" \
  -d "email=root@ejemplo.com&password=password123")

TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.accessToken')
echo "Token obtenido: ${TOKEN:0:20}..."

echo -e "\n=== 2. Crear Permisos ROOT ==="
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
  }' | jq '.'

echo -e "\n=== 3. Crear Permisos ADMIN ==="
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
  }' | jq '.'

echo -e "\n=== 4. Verificar Permisos ==="
curl -X GET "${BASE_URL}/system-permissions/list" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "x-tenant-id: ${TENANT_ID}" | jq '.'

echo -e "\n=== 5. Probar Listar Usuarios (ROOT) ==="
curl -X GET "${BASE_URL}/users" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "x-tenant-id: ${TENANT_ID}" | jq '.data | length'

echo -e "\n=== 6. Login como ADMIN ==="
ADMIN_LOGIN=$(curl -s -X POST "${BASE_URL}/auth/login" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -H "x-tenant-id: ${TENANT_ID}" \
  -d "email=admin@ejemplo.com&password=password123")

TOKEN_ADMIN=$(echo $ADMIN_LOGIN | jq -r '.accessToken')

echo -e "\n=== 7. Probar Listar Usuarios (ADMIN) - Debe funcionar ==="
curl -X GET "${BASE_URL}/users" \
  -H "Authorization: Bearer ${TOKEN_ADMIN}" \
  -H "x-tenant-id: ${TENANT_ID}" | jq '.data | length'

echo -e "\n=== 8. Probar Crear Usuario (ADMIN) - Debe fallar ==="
curl -X POST "${BASE_URL}/users" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${TOKEN_ADMIN}" \
  -H "x-tenant-id: ${TENANT_ID}" \
  -d '{
    "name": "Test User",
    "email": "test@ejemplo.com"
  }' | jq '.'

echo -e "\n✅ Pruebas completadas!"
```

---

## 📝 Resumen de Pruebas

| Acción | Rol | Permiso Requerido | Resultado Esperado |
|--------|-----|-------------------|---------------------|
| `GET /users` | ROOT | `users.list` | ✅ 200 OK |
| `GET /users` | ADMIN | `users.list` | ✅ 200 OK |
| `GET /users` | GUEST | `users.list` | ❌ 401 Unauthorized |
| `POST /users` | ADMIN | `users.create` | ❌ 401 Unauthorized |
| `POST /users` | ROOT | `users.create` | ✅ 200 OK |

---

## 🔍 Verificar en Base de Datos

```sql
-- Ver todos los permisos
SELECT * FROM system_permissions;

-- Ver permisos de un rol específico
SELECT role, "users.list", "users.create", "floor.list" 
FROM system_permissions 
WHERE role = 'ROOT';

-- Verificar si un rol tiene un permiso específico
SELECT 
  role,
  "users.list" as can_list_users,
  "users.create" as can_create_users
FROM system_permissions
WHERE role = 'ADMIN';
```

---

## ⚠️ Notas Importantes

1. **El token JWT debe contener el rol del usuario** en el payload (`role: "ROOT"`, `role: "ADMIN"`, etc.)
2. **Si el rol no existe en `system_permissions`**, el guard retornará `false` y denegará el acceso
3. **Los permisos se verifican en tiempo real** cada vez que se hace una petición
4. **Para cambiar permisos**, actualiza el registro en la tabla `system_permissions`
