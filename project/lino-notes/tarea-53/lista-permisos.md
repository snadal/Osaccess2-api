# Lista Completa de Permisos del Sistema

## 📋 Permisos Disponibles por Módulo

### Módulo: USERS

- `users.list` - Listar usuarios
- `users.read` - Ver detalle de usuario
- `users.create` - Crear usuario
- `users.update` - Editar usuario
- `users.delete` - Eliminar usuario
- `users.block` - Bloquear usuario
- `users.unblock` - Desbloquear usuario
- `users.assign_roles` - Asignar/quitar roles a usuarios
- `users.assign_keys` - Asignar/quitar llaves de acceso

### Módulo: RESERVATIONS

- `reservations.list` - Listar reservas
- `reservations.read` - Ver detalle de reserva
- `reservations.create` - Crear reserva
- `reservations.update` - Editar reserva
- `reservations.delete` - Eliminar reserva
- `reservations.cancel` - Cancelar reserva
- `reservations.check_in` - Registrar check-in
- `reservations.check_out` - Registrar check-out

### Módulo: GUESTS

- `guests.list` - Listar huéspedes
- `guests.read` - Ver detalle de huésped
- `guests.create` - Crear huésped
- `guests.update` - Actualizar datos de huésped
- `guests.delete` - Eliminar huésped
- `guests.associate_reservation` - Asociar huésped a reserva

### Módulo: KEYS

- `keys.list` - Listar llaves
- `keys.read` - Ver detalle de llave
- `keys.create` - Crear/emitir llave
- `keys.update` - Editar llave
- `keys.delete` - Eliminar llave
- `keys.revoke` - Revocar llave
- `keys.assign_user` - Asociar llave a usuario/huésped

### Módulo: METHODS

- `methods.list` - Listar métodos de acceso
- `methods.read` - Ver detalle de método
- `methods.create` - Crear método
- `methods.update` - Editar método
- `methods.delete` - Eliminar método
- `methods.activate` - Activar método
- `methods.deactivate` - Desactivar método

### Módulo: LOCKS

- `locks.list` - Listar cerraduras
- `locks.read` - Ver detalle de cerradura
- `locks.create` - Crear/registrar cerradura
- `locks.update` - Editar configuración de cerradura
- `locks.delete` - Eliminar/decommission cerradura

### Módulo: GATEWAYS

- `gateways.list` - Listar gateways
- `gateways.read` - Ver detalle de gateway
- `gateways.create` - Crear gateway
- `gateways.update` - Editar gateway
- `gateways.delete` - Eliminar gateway
- `gateways.configure_slots` - Configurar slots de gateway

### Módulo: CARD_READERS

- `card_readers.list` - Listar lectores de tarjeta
- `card_readers.read` - Ver detalle de lector
- `card_readers.create` - Crear lector
- `card_readers.update` - Editar lector
- `card_readers.delete` - Eliminar lector

### Módulo: SPACES

- `spaces.list` - Listar espacios
- `spaces.read` - Ver detalle de espacio
- `spaces.create` - Crear espacio
- `spaces.update` - Editar espacio
- `spaces.delete` - Eliminar espacio
- `spaces.assign_zone_floor` - Asignar espacio a zona/piso

### Módulo: FLOORS

- `floors.list` - Listar pisos
- `floors.read` - Ver detalle de piso
- `floors.create` - Crear piso
- `floors.update` - Editar piso
- `floors.delete` - Eliminar piso

### Módulo: ZONES

- `zones.list` - Listar zonas
- `zones.read` - Ver detalle de zona
- `zones.create` - Crear zona
- `zones.update` - Editar zona
- `zones.delete` - Eliminar zona

### Módulo: SUB_SPACES

- `sub_spaces.list` - Listar sub-espacios
- `sub_spaces.read` - Ver detalle de sub-espacio
- `sub_spaces.create` - Crear sub-espacio
- `sub_spaces.update` - Editar sub-espacio
- `sub_spaces.delete` - Eliminar sub-espacio

### Módulo: AUDIT

- `audit.list` - Listar registros de auditoría
- `audit.read` - Ver detalle de registro
- `audit.export` - Exportar auditoría
- `audit.view_logs` - Ver logs HTTP
- `audit.view_lock_records` - Ver registros de uso de slots/cerraduras

### Módulo: EMAIL_TEMPLATES

- `email_templates.list` - Listar plantillas de email
- `email_templates.read` - Ver detalle de plantilla
- `email_templates.create` - Crear plantilla
- `email_templates.update` - Editar plantilla
- `email_templates.delete` - Eliminar plantilla

### Módulo: API_KEYS

- `api_keys.list` - Listar API keys
- `api_keys.read` - Ver detalle de API key
- `api_keys.create` - Crear/regenerar API key
- `api_keys.update` - Editar API key
- `api_keys.delete` - Eliminar API key
- `api_keys.revoke` - Revocar API key

### Módulo: INTEGRATIONS

- `integrations.aws.configure` - Configurar integración AWS
- `integrations.cardosaccess.configure` - Configurar integración CardOSAccess
- `integrations.omnilock.configure` - Configurar integración Omnilock

### Módulo: TENANT

- `tenant.read` - Ver datos del tenant/hotel
- `tenant.update` - Actualizar configuración general
- `tenant.manage_extensions` - Configurar ajustes de extensiones

### Módulo: ROLES (Gestión de roles y permisos)

- `roles.list` - Listar roles
- `roles.read` - Ver detalle de rol
- `roles.create` - Crear rol
- `roles.update` - Editar rol
- `roles.delete` - Eliminar rol
- `roles.assign_permissions` - Asignar permisos a roles
- `roles.assign_to_user` - Asignar roles a usuarios

### Módulo: PERMISSIONS (Gestión de permisos del sistema)

- `permissions.list` - Listar permisos del sistema
- `permissions.read` - Ver detalle de permiso
- `permissions.create` - Crear permiso
- `permissions.update` - Editar permiso
- `permissions.delete` - Eliminar permiso

---

### 🚀 Scripts CURL para Crear y Asignar Permisos

## Configuración Base

```bash
# Variables
BASE_URL="http://localhost:56220/api"
JWT_TOKEN="tu_jwt_token_aqui"
HEADERS="-H 'Content-Type: application/json'"
AUTH="-H 'Authorization: Bearer $JWT_TOKEN'"
```

---

## 1. Crear TODOS los Permisos de Una Vez

```bash
#!/bin/bash

# Función helper para crear permisos
create_permission() {
  curl -X POST "$BASE_URL/v1/permissions" \
    $HEADERS \
    $AUTH \
    -d "$1" \
    -s -o /dev/null -w "%{http_code}\n"
}

echo "Creando permisos del sistema..."

# Módulo USERS
create_permission '{"code":"users.list","module":"USERS","action":"list","description":"Listar usuarios del sistema","isSystemPermission":true}'
create_permission '{"code":"users.read","module":"USERS","action":"read","description":"Ver detalle de usuario","isSystemPermission":true}'
create_permission '{"code":"users.create","module":"USERS","action":"create","description":"Crear nuevo usuario","isSystemPermission":true}'
create_permission '{"code":"users.update","module":"USERS","action":"update","description":"Editar usuario","isSystemPermission":true}'
create_permission '{"code":"users.delete","module":"USERS","action":"delete","description":"Eliminar usuario","isSystemPermission":true}'
create_permission '{"code":"users.block","module":"USERS","action":"block","description":"Bloquear usuario","isSystemPermission":true}'
create_permission '{"code":"users.unblock","module":"USERS","action":"unblock","description":"Desbloquear usuario","isSystemPermission":true}'
create_permission '{"code":"users.assign_roles","module":"USERS","action":"assign_roles","description":"Asignar/quitar roles a usuarios","isSystemPermission":true}'
create_permission '{"code":"users.assign_keys","module":"USERS","action":"assign_keys","description":"Asignar/quitar llaves de acceso","isSystemPermission":true}'

# Módulo RESERVATIONS
create_permission '{"code":"reservations.list","module":"RESERVATIONS","action":"list","description":"Listar reservas","isSystemPermission":true}'
create_permission '{"code":"reservations.read","module":"RESERVATIONS","action":"read","description":"Ver detalle de reserva","isSystemPermission":true}'
create_permission '{"code":"reservations.create","module":"RESERVATIONS","action":"create","description":"Crear nueva reserva","isSystemPermission":true}'
create_permission '{"code":"reservations.update","module":"RESERVATIONS","action":"update","description":"Editar reserva","isSystemPermission":true}'
create_permission '{"code":"reservations.delete","module":"RESERVATIONS","action":"delete","description":"Eliminar reserva","isSystemPermission":true}'
create_permission '{"code":"reservations.cancel","module":"RESERVATIONS","action":"cancel","description":"Cancelar reserva","isSystemPermission":true}'
create_permission '{"code":"reservations.check_in","module":"RESERVATIONS","action":"check_in","description":"Registrar check-in","isSystemPermission":true}'
create_permission '{"code":"reservations.check_out","module":"RESERVATIONS","action":"check_out","description":"Registrar check-out","isSystemPermission":true}'

# Módulo GUESTS
create_permission '{"code":"guests.list","module":"GUESTS","action":"list","description":"Listar huéspedes","isSystemPermission":true}'
create_permission '{"code":"guests.read","module":"GUESTS","action":"read","description":"Ver detalle de huésped","isSystemPermission":true}'
create_permission '{"code":"guests.create","module":"GUESTS","action":"create","description":"Crear huésped","isSystemPermission":true}'
create_permission '{"code":"guests.update","module":"GUESTS","action":"update","description":"Actualizar datos de huésped","isSystemPermission":true}'
create_permission '{"code":"guests.delete","module":"GUESTS","action":"delete","description":"Eliminar huésped","isSystemPermission":true}'
create_permission '{"code":"guests.associate_reservation","module":"GUESTS","action":"associate_reservation","description":"Asociar huésped a reserva","isSystemPermission":true}'

# Módulo KEYS
create_permission '{"code":"keys.list","module":"KEYS","action":"list","description":"Listar llaves","isSystemPermission":true}'
create_permission '{"code":"keys.read","module":"KEYS","action":"read","description":"Ver detalle de llave","isSystemPermission":true}'
create_permission '{"code":"keys.create","module":"KEYS","action":"create","description":"Crear/emitir llave","isSystemPermission":true}'
create_permission '{"code":"keys.update","module":"KEYS","action":"update","description":"Editar llave","isSystemPermission":true}'
create_permission '{"code":"keys.delete","module":"KEYS","action":"delete","description":"Eliminar llave","isSystemPermission":true}'
create_permission '{"code":"keys.revoke","module":"KEYS","action":"revoke","description":"Revocar llave","isSystemPermission":true}'
create_permission '{"code":"keys.assign_user","module":"KEYS","action":"assign_user","description":"Asociar llave a usuario/huésped","isSystemPermission":true}'

# Módulo METHODS
create_permission '{"code":"methods.list","module":"METHODS","action":"list","description":"Listar métodos de acceso","isSystemPermission":true}'
create_permission '{"code":"methods.read","module":"METHODS","action":"read","description":"Ver detalle de método","isSystemPermission":true}'
create_permission '{"code":"methods.create","module":"METHODS","action":"create","description":"Crear método","isSystemPermission":true}'
create_permission '{"code":"methods.update","module":"METHODS","action":"update","description":"Editar método","isSystemPermission":true}'
create_permission '{"code":"methods.delete","module":"METHODS","action":"delete","description":"Eliminar método","isSystemPermission":true}'
create_permission '{"code":"methods.activate","module":"METHODS","action":"activate","description":"Activar método","isSystemPermission":true}'
create_permission '{"code":"methods.deactivate","module":"METHODS","action":"deactivate","description":"Desactivar método","isSystemPermission":true}'

# Módulo LOCKS
create_permission '{"code":"locks.list","module":"LOCKS","action":"list","description":"Listar cerraduras","isSystemPermission":true}'
create_permission '{"code":"locks.read","module":"LOCKS","action":"read","description":"Ver detalle de cerradura","isSystemPermission":true}'
create_permission '{"code":"locks.create","module":"LOCKS","action":"create","description":"Crear/registrar cerradura","isSystemPermission":true}'
create_permission '{"code":"locks.update","module":"LOCKS","action":"update","description":"Editar configuración de cerradura","isSystemPermission":true}'
create_permission '{"code":"locks.delete","module":"LOCKS","action":"delete","description":"Eliminar/decommission cerradura","isSystemPermission":true}'

# Módulo GATEWAYS
create_permission '{"code":"gateways.list","module":"GATEWAYS","action":"list","description":"Listar gateways","isSystemPermission":true}'
create_permission '{"code":"gateways.read","module":"GATEWAYS","action":"read","description":"Ver detalle de gateway","isSystemPermission":true}'
create_permission '{"code":"gateways.create","module":"GATEWAYS","action":"create","description":"Crear gateway","isSystemPermission":true}'
create_permission '{"code":"gateways.update","module":"GATEWAYS","action":"update","description":"Editar gateway","isSystemPermission":true}'
create_permission '{"code":"gateways.delete","module":"GATEWAYS","action":"delete","description":"Eliminar gateway","isSystemPermission":true}'
create_permission '{"code":"gateways.configure_slots","module":"GATEWAYS","action":"configure_slots","description":"Configurar slots de gateway","isSystemPermission":true}'

# Módulo CARD_READERS
create_permission '{"code":"card_readers.list","module":"CARD_READERS","action":"list","description":"Listar lectores de tarjeta","isSystemPermission":true}'
create_permission '{"code":"card_readers.read","module":"CARD_READERS","action":"read","description":"Ver detalle de lector","isSystemPermission":true}'
create_permission '{"code":"card_readers.create","module":"CARD_READERS","action":"create","description":"Crear lector","isSystemPermission":true}'
create_permission '{"code":"card_readers.update","module":"CARD_READERS","action":"update","description":"Editar lector","isSystemPermission":true}'
create_permission '{"code":"card_readers.delete","module":"CARD_READERS","action":"delete","description":"Eliminar lector","isSystemPermission":true}'

# Módulo SPACES
create_permission '{"code":"spaces.list","module":"SPACES","action":"list","description":"Listar espacios","isSystemPermission":true}'
create_permission '{"code":"spaces.read","module":"SPACES","action":"read","description":"Ver detalle de espacio","isSystemPermission":true}'
create_permission '{"code":"spaces.create","module":"SPACES","action":"create","description":"Crear espacio","isSystemPermission":true}'
create_permission '{"code":"spaces.update","module":"SPACES","action":"update","description":"Editar espacio","isSystemPermission":true}'
create_permission '{"code":"spaces.delete","module":"SPACES","action":"delete","description":"Eliminar espacio","isSystemPermission":true}'
create_permission '{"code":"spaces.assign_zone_floor","module":"SPACES","action":"assign_zone_floor","description":"Asignar espacio a zona/piso","isSystemPermission":true}'

# Módulo FLOORS
create_permission '{"code":"floors.list","module":"FLOORS","action":"list","description":"Listar pisos","isSystemPermission":true}'
create_permission '{"code":"floors.read","module":"FLOORS","action":"read","description":"Ver detalle de piso","isSystemPermission":true}'
create_permission '{"code":"floors.create","module":"FLOORS","action":"create","description":"Crear piso","isSystemPermission":true}'
create_permission '{"code":"floors.update","module":"FLOORS","action":"update","description":"Editar piso","isSystemPermission":true}'
create_permission '{"code":"floors.delete","module":"FLOORS","action":"delete","description":"Eliminar piso","isSystemPermission":true}'

# Módulo ZONES
create_permission '{"code":"zones.list","module":"ZONES","action":"list","description":"Listar zonas","isSystemPermission":true}'
create_permission '{"code":"zones.read","module":"ZONES","action":"read","description":"Ver detalle de zona","isSystemPermission":true}'
create_permission '{"code":"zones.create","module":"ZONES","action":"create","description":"Crear zona","isSystemPermission":true}'
create_permission '{"code":"zones.update","module":"ZONES","action":"update","description":"Editar zona","isSystemPermission":true}'
create_permission '{"code":"zones.delete","module":"ZONES","action":"delete","description":"Eliminar zona","isSystemPermission":true}'

# Módulo SUB_SPACES
create_permission '{"code":"sub_spaces.list","module":"SUB_SPACES","action":"list","description":"Listar sub-espacios","isSystemPermission":true}'
create_permission '{"code":"sub_spaces.read","module":"SUB_SPACES","action":"read","description":"Ver detalle de sub-espacio","isSystemPermission":true}'
create_permission '{"code":"sub_spaces.create","module":"SUB_SPACES","action":"create","description":"Crear sub-espacio","isSystemPermission":true}'
create_permission '{"code":"sub_spaces.update","module":"SUB_SPACES","action":"update","description":"Editar sub-espacio","isSystemPermission":true}'
create_permission '{"code":"sub_spaces.delete","module":"SUB_SPACES","action":"delete","description":"Eliminar sub-espacio","isSystemPermission":true}'

# Módulo AUDIT
create_permission '{"code":"audit.list","module":"AUDIT","action":"list","description":"Listar registros de auditoría","isSystemPermission":true}'
create_permission '{"code":"audit.read","module":"AUDIT","action":"read","description":"Ver detalle de registro","isSystemPermission":true}'
create_permission '{"code":"audit.export","module":"AUDIT","action":"export","description":"Exportar auditoría","isSystemPermission":true}'
create_permission '{"code":"audit.view_logs","module":"AUDIT","action":"view_logs","description":"Ver logs HTTP","isSystemPermission":true}'
create_permission '{"code":"audit.view_lock_records","module":"AUDIT","action":"view_lock_records","description":"Ver registros de uso de slots/cerraduras","isSystemPermission":true}'

# Módulo EMAIL_TEMPLATES
create_permission '{"code":"email_templates.list","module":"EMAIL_TEMPLATES","action":"list","description":"Listar plantillas de email","isSystemPermission":true}'
create_permission '{"code":"email_templates.read","module":"EMAIL_TEMPLATES","action":"read","description":"Ver detalle de plantilla","isSystemPermission":true}'
create_permission '{"code":"email_templates.create","module":"EMAIL_TEMPLATES","action":"create","description":"Crear plantilla","isSystemPermission":true}'
create_permission '{"code":"email_templates.update","module":"EMAIL_TEMPLATES","action":"update","description":"Editar plantilla","isSystemPermission":true}'
create_permission '{"code":"email_templates.delete","module":"EMAIL_TEMPLATES","action":"delete","description":"Eliminar plantilla","isSystemPermission":true}'

# Módulo API_KEYS
create_permission '{"code":"api_keys.list","module":"API_KEYS","action":"list","description":"Listar API keys","isSystemPermission":true}'
create_permission '{"code":"api_keys.read","module":"API_KEYS","action":"read","description":"Ver detalle de API key","isSystemPermission":true}'
create_permission '{"code":"api_keys.create","module":"API_KEYS","action":"create","description":"Crear/regenerar API key","isSystemPermission":true}'
create_permission '{"code":"api_keys.update","module":"API_KEYS","action":"update","description":"Editar API key","isSystemPermission":true}'
create_permission '{"code":"api_keys.delete","module":"API_KEYS","action":"delete","description":"Eliminar API key","isSystemPermission":true}'
create_permission '{"code":"api_keys.revoke","module":"API_KEYS","action":"revoke","description":"Revocar API key","isSystemPermission":true}'

# Módulo INTEGRATIONS
create_permission '{"code":"integrations.aws.configure","module":"INTEGRATIONS","action":"aws.configure","description":"Configurar integración AWS","isSystemPermission":true}'
create_permission '{"code":"integrations.cardosaccess.configure","module":"INTEGRATIONS","action":"cardosaccess.configure","description":"Configurar integración CardOSAccess","isSystemPermission":true}'
create_permission '{"code":"integrations.omnilock.configure","module":"INTEGRATIONS","action":"omnilock.configure","description":"Configurar integración Omnilock","isSystemPermission":true}'

# Módulo TENANT
create_permission '{"code":"tenant.read","module":"TENANT","action":"read","description":"Ver datos del tenant/hotel","isSystemPermission":true}'
create_permission '{"code":"tenant.update","module":"TENANT","action":"update","description":"Actualizar configuración general","isSystemPermission":true}'
create_permission '{"code":"tenant.manage_extensions","module":"TENANT","action":"manage_extensions","description":"Configurar ajustes de extensiones","isSystemPermission":true}'

# Módulo ROLES
create_permission '{"code":"roles.list","module":"ROLES","action":"list","description":"Listar roles","isSystemPermission":true}'
create_permission '{"code":"roles.read","module":"ROLES","action":"read","description":"Ver detalle de rol","isSystemPermission":true}'
create_permission '{"code":"roles.create","module":"ROLES","action":"create","description":"Crear rol","isSystemPermission":true}'
create_permission '{"code":"roles.update","module":"ROLES","action":"update","description":"Editar rol","isSystemPermission":true}'
create_permission '{"code":"roles.delete","module":"ROLES","action":"delete","description":"Eliminar rol","isSystemPermission":true}'
create_permission '{"code":"roles.assign_permissions","module":"ROLES","action":"assign_permissions","description":"Asignar permisos a roles","isSystemPermission":true}'
create_permission '{"code":"roles.assign_to_user","module":"ROLES","action":"assign_to_user","description":"Asignar roles a usuarios","isSystemPermission":true}'

# Módulo PERMISSIONS
create_permission '{"code":"permissions.list","module":"PERMISSIONS","action":"list","description":"Listar permisos del sistema","isSystemPermission":true}'
create_permission '{"code":"permissions.read","module":"PERMISSIONS","action":"read","description":"Ver detalle de permiso","isSystemPermission":true}'
create_permission '{"code":"permissions.create","module":"PERMISSIONS","action":"create","description":"Crear permiso","isSystemPermission":true}'
create_permission '{"code":"permissions.update","module":"PERMISSIONS","action":"update","description":"Editar permiso","isSystemPermission":true}'
create_permission '{"code":"permissions.delete","module":"PERMISSIONS","action":"delete","description":"Eliminar permiso","isSystemPermission":true}'

echo "✅ Permisos creados!"
```

---

## 2. Asignar TODOS los Permisos a un Rol de Una Vez

```bash
#!/bin/bash

# Variables
BASE_URL="http://localhost:56220/api"
JWT_TOKEN="tu_jwt_token_aqui"
ROLE_ID=1  # ID del rol (ej: ROOT = 1, ADMIN = 2, etc.)

HEADERS="-H 'Content-Type: application/json'"
AUTH="-H 'Authorization: Bearer $JWT_TOKEN'"

# Primero, obtener todos los IDs de permisos
echo "Obteniendo lista de permisos..."
PERMISSION_IDS=$(curl -X GET "$BASE_URL/v1/permissions" \
  $AUTH \
  -s | jq -r '.data[].id' | tr '\n' ',' | sed 's/,$//')

# Convertir a array JSON
PERMISSION_IDS_ARRAY=$(echo "[$PERMISSION_IDS]")

# Asignar todos los permisos al rol
echo "Asignando permisos al rol ID $ROLE_ID..."
curl -X POST "$BASE_URL/v1/roles/$ROLE_ID/permissions" \
  $HEADERS \
  $AUTH \
  -d "{
    \"permissionIds\": $PERMISSION_IDS_ARRAY
  }"

echo "✅ Permisos asignados al rol!"
```

---

## 3. Script Completo: Crear Permisos y Asignarlos a Roles

```bash
#!/bin/bash

# Configuración
BASE_URL="http://localhost:56220/api"
JWT_TOKEN="tu_jwt_token_aqui"
HEADERS="-H 'Content-Type: application/json'"
AUTH="-H 'Authorization: Bearer $JWT_TOKEN'"

# Función para crear permiso y retornar su ID
create_permission_and_get_id() {
  RESPONSE=$(curl -X POST "$BASE_URL/v1/permissions" \
    $HEADERS \
    $AUTH \
    -d "$1" \
    -s)

  # Extraer ID de la respuesta (ajustar según formato de respuesta)
  echo "$RESPONSE" | jq -r '.data.id // .id // empty'
}

# Arrays para almacenar IDs de permisos por módulo
declare -a USER_PERMISSIONS=()
declare -a RESERVATION_PERMISSIONS=()
declare -a ALL_PERMISSIONS=()

echo "📝 Creando permisos..."

# Crear permisos de USERS
echo "Creando permisos de USERS..."
USER_PERMISSIONS+=($(create_permission_and_get_id '{"code":"users.list","module":"USERS","action":"list","description":"Listar usuarios","isSystemPermission":true}'))
USER_PERMISSIONS+=($(create_permission_and_get_id '{"code":"users.read","module":"USERS","action":"read","description":"Ver detalle de usuario","isSystemPermission":true}'))
USER_PERMISSIONS+=($(create_permission_and_get_id '{"code":"users.create","module":"USERS","action":"create","description":"Crear usuario","isSystemPermission":true}'))
USER_PERMISSIONS+=($(create_permission_and_get_id '{"code":"users.update","module":"USERS","action":"update","description":"Editar usuario","isSystemPermission":true}'))
USER_PERMISSIONS+=($(create_permission_and_get_id '{"code":"users.delete","module":"USERS","action":"delete","description":"Eliminar usuario","isSystemPermission":true}'))
# ... agregar más permisos

# Agregar todos a ALL_PERMISSIONS
ALL_PERMISSIONS+=("${USER_PERMISSIONS[@]}")

# Convertir arrays a formato JSON
ALL_PERMISSIONS_JSON=$(printf '%s,' "${ALL_PERMISSIONS[@]}" | sed 's/,$//')
ALL_PERMISSIONS_JSON="[$ALL_PERMISSIONS_JSON]"

echo "🔗 Asignando permisos a roles..."

# Asignar TODOS los permisos a ROOT (ID = 1)
echo "Asignando todos los permisos a ROOT..."
curl -X POST "$BASE_URL/v1/roles/1/permissions" \
  $HEADERS \
  $AUTH \
  -d "{
    \"permissionIds\": $ALL_PERMISSIONS_JSON
  }"

# Asignar permisos específicos a ADMIN (ID = 2)
# ADMIN tiene casi todos excepto algunos sensibles
ADMIN_PERMISSIONS_JSON=$(printf '%s,' "${ALL_PERMISSIONS[@]}" | sed 's/,$//')
ADMIN_PERMISSIONS_JSON="[$ADMIN_PERMISSIONS_JSON]"

echo "Asignando permisos a ADMIN..."
curl -X POST "$BASE_URL/v1/roles/2/permissions" \
  $HEADERS \
  $AUTH \
  -d "{
    \"permissionIds\": $ADMIN_PERMISSIONS_JSON
  }"

# Asignar solo permisos de lectura a AUDITOR (ID = 4)
AUDITOR_PERMISSIONS=(
  $(echo "${ALL_PERMISSIONS[@]}" | grep -E '\.(list|read)$' || true)
)
AUDITOR_PERMISSIONS_JSON=$(printf '%s,' "${AUDITOR_PERMISSIONS[@]}" | sed 's/,$//')
AUDITOR_PERMISSIONS_JSON="[$AUDITOR_PERMISSIONS_JSON]"

echo "Asignando permisos de lectura a AUDITOR..."
curl -X POST "$BASE_URL/v1/roles/4/permissions" \
  $HEADERS \
  $AUTH \
  -d "{
    \"permissionIds\": $AUDITOR_PERMISSIONS_JSON
  }"

echo "✅ Proceso completado!"
```

---

## 4. CURL Simple: Asignar Permisos Específicos a un Rol

```bash
# Asignar permisos específicos a un rol (ejemplo: ADMIN con IDs conocidos)
ROLE_ID=2  # ADMIN
PERMISSION_IDS="[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]"  # IDs de permisos

curl -X POST "$BASE_URL/v1/roles/$ROLE_ID/permissions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -d "{
    \"permissionIds\": $PERMISSION_IDS
  }"
```

---

## 5. CURL Simple: Crear un Permiso Individual

```bash
curl -X POST "$BASE_URL/v1/system-permissions" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $JWT_TOKEN" \
  -d '{
    "code": "users.list",
    "module": "USERS",
    "action": "list",
    "description": "Listar usuarios del sistema",
    "isSystemPermission": true
  }'
```

---

## 📊 Resumen de Permisos por Módulo

| Módulo          | Cantidad de Permisos |
| --------------- | -------------------- |
| USERS           | 9                    |
| RESERVATIONS    | 8                    |
| GUESTS          | 6                    |
| KEYS            | 7                    |
| METHODS         | 7                    |
| LOCKS           | 5                    |
| GATEWAYS        | 6                    |
| CARD_READERS    | 5                    |
| SPACES          | 6                    |
| FLOORS          | 5                    |
| ZONES           | 5                    |
| SUB_SPACES      | 5                    |
| AUDIT           | 5                    |
| EMAIL_TEMPLATES | 5                    |
| API_KEYS        | 6                    |
| INTEGRATIONS    | 3                    |
| TENANT          | 3                    |
| ROLES           | 7                    |
| PERMISSIONS     | 5                    |
| **TOTAL**       | **~108 permisos**    |

---

## 💡 Notas

1. **IDs dinámicos**: Los IDs de permisos se generan automáticamente. Si usas el script completo, captura los IDs de la respuesta.

2. **Asignación masiva**: Puedes asignar múltiples permisos a un rol en una sola llamada usando un array de IDs.

3. **Verificación**: Después de crear y asignar, verifica con:

   ```bash
   curl -X GET "$BASE_URL/v1/roles/1?include=permissions" \
     -H "Authorization: Bearer $JWT_TOKEN"
   ```

4. **Orden recomendado**:
   - Primero crear todos los permisos
   - Luego asignar permisos a roles
   - Finalmente asignar roles a usuarios
