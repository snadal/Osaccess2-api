# 📋 Informe General: API de Roles

## 🎯 Descripción General

Este documento describe todos los endpoints disponibles para la gestión de roles en el sistema. Los endpoints permiten crear, consultar, listar, actualizar y eliminar roles, con opciones avanzadas de filtrado, selección de campos y relaciones.

---

## 📍 Endpoints Disponibles

| Método   | Endpoint            | Descripción                   |
| -------- | ------------------- | ----------------------------- |
| `POST`   | `/api/v1/roles`     | Crear un nuevo rol            |
| `GET`    | `/api/v1/roles/:id` | Obtener un rol específico     |
| `GET`    | `/api/v1/roles`     | Listar roles (paginado)       |
| `PUT`    | `/api/v1/roles/:id` | Actualizar un rol existente   |
| `DELETE` | `/api/v1/roles/:id` | Eliminar un rol (soft delete) |

---

## 1️⃣ CREATE ROLE - Crear Rol

### Endpoint

```bash
POST /api/v1/roles
```

### Parámetros del Body

| Parámetro | Tipo     | Requerido | Descripción                                 |
| --------- | -------- | --------- | ------------------------------------------- |
| `name`    | `string` | ✅ Sí     | Nombre del rol (único, ej: "ROOT", "ADMIN") |

#### Permisos (Todos Opcionales, default: false)

**Staff Members:**

- `staffMemberEdit`: Editar miembros del staff
- `staffMemberCreate`: Crear miembros del staff
- `staffMemberDelete`: Eliminar miembros del staff
- `staffMemberList`: Listar miembros del staff

**Access Group:**

- `accessGroupEdit`: Editar grupos de acceso
- `accessGroupCreate`: Crear grupos de acceso
- `accessGroupDelete`: Eliminar grupos de acceso
- `accessGroupList`: Listar grupos de acceso

**Hotel Management:**

- `hotelManagementEdit`: Editar gestión hotelera
- `hotelManagementCreate`: Crear gestión hotelera
- `hotelManagementDelete`: Eliminar gestión hotelera
- `hotelManagementList`: Listar gestión hotelera

**Opening List:**

- `openingList`: Acceso a lista de aperturas

### Combinaciones Posibles

```bash
# Crear rol básico (solo nombre)
POST /api/v1/roles
Body: { "name": "ADMIN" }

# Crear rol con permisos de Staff Members
POST /api/v1/roles
Body: {
  "name": "STAFF_MANAGER",
  "staffMemberEdit": true,
  "staffMemberCreate": true,
  "staffMemberList": true
}

# Crear rol con permisos de Access Group
POST /api/v1/roles
Body: {
  "name": "ACCESS_ADMIN",
  "accessGroupEdit": true,
  "accessGroupCreate": true,
  "accessGroupDelete": true,
  "accessGroupList": true
}

# Crear rol con permisos de Hotel Management
POST /api/v1/roles
Body: {
  "name": "HOTEL_ADMIN",
  "hotelManagementEdit": true,
  "hotelManagementCreate": true,
  "hotelManagementDelete": true,
  "hotelManagementList": true
}

# Crear rol con todos los permisos
POST /api/v1/roles
Body: {
  "name": "SUPER_ADMIN",
  "staffMemberEdit": true,
  "staffMemberCreate": true,
  "staffMemberDelete": true,
  "staffMemberList": true,
  "accessGroupEdit": true,
  "accessGroupCreate": true,
  "accessGroupDelete": true,
  "accessGroupList": true,
  "hotelManagementEdit": true,
  "hotelManagementCreate": true,
  "hotelManagementDelete": true,
  "hotelManagementList": true,
  "openingList": true
}

# Crear rol con combinación personalizada
POST /api/v1/roles
Body: {
  "name": "CUSTOM_ROLE",
  "staffMemberList": true,
  "accessGroupList": true,
  "hotelManagementList": true,
  "openingList": true
}
```

### Validaciones

- El campo `name` es obligatorio
- El nombre del rol debe ser único (no puede existir otro rol con el mismo nombre)
- Todos los campos de permisos son opcionales y por defecto son `false`

---

## 2️⃣ GET ROLE - Obtener Rol

---

### Endpoint A

---

```bash
GET /api/v1/roles/:id
```

### Parámetros de Ruta

| Parámetro | Tipo     | Requerido | Descripción                  |
| --------- | -------- | --------- | ---------------------------- |
| `id`      | `number` | ✅ Sí     | ID único del rol a consultar |

### Query Parameters (Opcionales)

| Parámetro          | Tipo       | Descripción                                     |
| ------------------ | ---------- | ----------------------------------------------- |
| `name`             | `string`   | Buscar rol por nombre (alternativa a ID)        |
| `includeDeleted`   | `boolean`  | Incluir registros eliminados (isActive = false) |
| `fields`           | `string[]` | Seleccionar campos específicos a retornar       |
| `includeRelations` | `string[]` | Incluir relaciones de la entidad                |
| `includeUsers`     | `boolean`  | Incluir usuarios que tienen este rol            |

### Combinaciones Posibles A

```bash
# Obtener rol básico por ID
GET /api/v1/roles/1

# Obtener rol por nombre
GET /api/v1/roles/1?name=ADMIN

# Incluir registros eliminados
GET /api/v1/roles/1?includeDeleted=true

# Seleccionar campos específicos
GET /api/v1/roles/1?fields=id,name,isActive
GET /api/v1/roles/1?fields=id,name,staffMemberEdit,accessGroupEdit
GET /api/v1/roles/1?fields=id,name,hotelManagementEdit,openingList

# Incluir usuarios con este rol
GET /api/v1/roles/1?includeUsers=true

# Combinación: Incluir usuarios y campos específicos
GET /api/v1/roles/1?includeUsers=true&fields=id,name,isActive

# Combinación: Incluir usuarios y registros eliminados
GET /api/v1/roles/1?includeUsers=true&includeDeleted=true

# Combinación completa
GET /api/v1/roles/1?includeUsers=true&fields=id,name,isActive&includeDeleted=false
```

### Notas Importantes

- Se requiere al menos `id` (en la URL) o `name` (en query params)
- `includeUsers=true` realiza una consulta adicional a la entidad `User` usando el campo enum `role`
- El nombre del rol debe coincidir con valores del enum `USER_ENTITY_ROLE_ENUM` para que `includeUsers` funcione
- `includeDeleted` también se aplica a la consulta de usuarios cuando `includeUsers=true`

---

## 3️⃣ LIST ROLES - Listar Roles

### Endpoint B

```bash
GET /api/v1/roles
```

### Query Parameters (Opcionales) A

#### Filtros

| Parámetro        | Tipo       | Descripción                     |
| ---------------- | ---------- | ------------------------------- |
| `ids`            | `number[]` | Filtrar por IDs específicos     |
| `names`          | `string[]` | Filtrar por nombres específicos |
| `includeDeleted` | `boolean`  | Incluir registros eliminados    |

#### Selección y Relaciones

| Parámetro          | Tipo       | Descripción                      |
| ------------------ | ---------- | -------------------------------- |
| `fields`           | `string[]` | Seleccionar campos específicos   |
| `includeRelations` | `string[]` | Incluir relaciones de la entidad |

#### Paginación (Heredado de CommonPaginationDto)

| Parámetro        | Tipo     | Descripción                                             |
| ---------------- | -------- | ------------------------------------------------------- |
| `page`           | `number` | Número de página (default: 1)                           |
| `limit`          | `number` | Elementos por página (default: 10, -1 = sin paginación) |
| `sort`           | `string` | Campo para ordenar (default: "id")                      |
| `order`          | `string` | Orden: "ASC" o "DESC" (default: "ASC")                  |
| `search`         | `string` | Término de búsqueda                                     |
| `createdAtStart` | `Date`   | Fecha de inicio para filtrar por creación               |
| `createdAtEnd`   | `Date`   | Fecha de fin para filtrar por creación                  |

### Combinaciones Posibles B

```bash
# Listar todos los roles (paginado por defecto)
GET /api/v1/roles

# Listar sin paginación
GET /api/v1/roles?limit=-1

# Filtrar por IDs
GET /api/v1/roles?ids=1,2,3

# Filtrar por nombres
GET /api/v1/roles?names=ADMIN,ROOT

# Filtrar por IDs y nombres
GET /api/v1/roles?ids=1,2,3&names=ADMIN,ROOT

# Incluir registros eliminados
GET /api/v1/roles?includeDeleted=true

# Seleccionar campos específicos
GET /api/v1/roles?fields=id,name,isActive
GET /api/v1/roles?fields=id,name,staffMemberEdit,accessGroupEdit

# Paginación personalizada
GET /api/v1/roles?page=2&limit=20

# Ordenamiento
GET /api/v1/roles?sort=name&order=ASC
GET /api/v1/roles?sort=createdAt&order=DESC

# Búsqueda
GET /api/v1/roles?search=ADMIN

# Filtrar por rango de fechas
GET /api/v1/roles?createdAtStart=2024-01-01&createdAtEnd=2024-12-31

# Combinación: Filtros + Paginación + Campos
GET /api/v1/roles?ids=1,2,3&page=1&limit=10&fields=id,name,isActive

# Combinación: Filtros + Ordenamiento + Incluir eliminados
GET /api/v1/roles?names=ADMIN,ROOT&sort=name&order=ASC&includeDeleted=true

# Combinación completa
GET /api/v1/roles?ids=1,2,3&names=ADMIN&page=1&limit=20&sort=createdAt&order=DESC&fields=id,name,isActive&includeDeleted=false
```

---

## 4️⃣ UPDATE ROLE - Actualizar Rol

### Endpoint C

```curl
PUT /api/v1/roles/:id
```

### Parámetros de Ruta C

| Parámetro | Tipo     | Requerido | Descripción                   |
| --------- | -------- | --------- | ----------------------------- |
| `id`      | `number` | ✅ Sí     | ID único del rol a actualizar |

### Parámetros del Body (Todos Opcionales)

| Parámetro               | Tipo      | Descripción                              |
| ----------------------- | --------- | ---------------------------------------- |
| `name`                  | `string`  | Nuevo nombre del rol                     |
| `staffMemberEdit`       | `boolean` | Permiso para editar miembros del staff   |
| `staffMemberCreate`     | `boolean` | Permiso para crear miembros del staff    |
| `staffMemberDelete`     | `boolean` | Permiso para eliminar miembros del staff |
| `staffMemberList`       | `boolean` | Permiso para listar miembros del staff   |
| `accessGroupEdit`       | `boolean` | Permiso para editar grupos de acceso     |
| `accessGroupCreate`     | `boolean` | Permiso para crear grupos de acceso      |
| `accessGroupDelete`     | `boolean` | Permiso para eliminar grupos de acceso   |
| `accessGroupList`       | `boolean` | Permiso para listar grupos de acceso     |
| `hotelManagementEdit`   | `boolean` | Permiso para editar gestión hotelera     |
| `hotelManagementCreate` | `boolean` | Permiso para crear gestión hotelera      |
| `hotelManagementDelete` | `boolean` | Permiso para eliminar gestión hotelera   |
| `hotelManagementList`   | `boolean` | Permiso para listar gestión hotelera     |
| `openingList`           | `boolean` | Permiso para lista de aperturas          |

### Combinaciones Posibles C

```bash
# Actualizar solo el nombre
PUT /api/v1/roles/1
Body: { "name": "NEW_ADMIN_NAME" }

# Actualizar permisos de Staff Members
PUT /api/v1/roles/1
Body: {
  "staffMemberEdit": true,
  "staffMemberCreate": true,
  "staffMemberList": true
}

# Actualizar permisos de Access Group
PUT /api/v1/roles/1
Body: {
  "accessGroupEdit": true,
  "accessGroupCreate": true,
  "accessGroupDelete": true,
  "accessGroupList": true
}

# Actualizar permisos de Hotel Management
PUT /api/v1/roles/1
Body: {
  "hotelManagementEdit": true,
  "hotelManagementCreate": true,
  "hotelManagementDelete": true,
  "hotelManagementList": true
}

# Actualizar solo openingList
PUT /api/v1/roles/1
Body: { "openingList": true }

# Actualizar nombre y permisos
PUT /api/v1/roles/1
Body: {
  "name": "UPDATED_ROLE",
  "staffMemberEdit": true,
  "accessGroupEdit": true
}

# Actualizar múltiples permisos de diferentes categorías
PUT /api/v1/roles/1
Body: {
  "staffMemberList": true,
  "accessGroupList": true,
  "hotelManagementList": true,
  "openingList": true
}

# Actualizar todos los permisos
PUT /api/v1/roles/1
Body: {
  "name": "FULL_ACCESS",
  "staffMemberEdit": true,
  "staffMemberCreate": true,
  "staffMemberDelete": true,
  "staffMemberList": true,
  "accessGroupEdit": true,
  "accessGroupCreate": true,
  "accessGroupDelete": true,
  "accessGroupList": true,
  "hotelManagementEdit": true,
  "hotelManagementCreate": true,
  "hotelManagementDelete": true,
  "hotelManagementList": true,
  "openingList": true
}

# Desactivar permisos específicos
PUT /api/v1/roles/1
Body: {
  "staffMemberEdit": false,
  "accessGroupDelete": false
}
```

### Validaciones A

- El campo `id` es obligatorio (viene en la URL)
- Si se actualiza el `name`, se valida que no exista otro rol con el mismo nombre (excluyendo el rol actual)
- Si no se proporcionan datos para actualizar, se retorna el rol sin cambios

---

## 5️⃣ DELETE ROLE - Eliminar Rol

### Endpoint D

```bash
DELETE /api/v1/roles/:id
```

### Parámetros de Ruta B

| Parámetro | Tipo     | Requerido | Descripción                 |
| --------- | -------- | --------- | --------------------------- |
| `id`      | `number` | ✅ Sí     | ID único del rol a eliminar |

### Funcionalidad

Este endpoint realiza un **soft delete**, es decir, no elimina físicamente el registro de la base de datos, sino que establece el campo `isActive` en `false`.

### Combinaciones Posibles D

```bash
# Eliminar rol por ID
DELETE /api/v1/roles/1
```

### Permisos Disponibles

#### Staff Members

- `staffMemberEdit`: Editar miembros del staff
- `staffMemberCreate`: Crear miembros del staff
- `staffMemberDelete`: Eliminar miembros del staff
- `staffMemberList`: Listar miembros del staff

#### Access Group

- `accessGroupEdit`: Editar grupos de acceso
- `accessGroupCreate`: Crear grupos de acceso
- `accessGroupDelete`: Eliminar grupos de acceso
- `accessGroupList`: Listar grupos de acceso

#### Hotel Management

- `hotelManagementEdit`: Editar gestión hotelera
- `hotelManagementCreate`: Crear gestión hotelera
- `hotelManagementDelete`: Eliminar gestión hotelera
- `hotelManagementList`: Listar gestión hotelera

#### Opening List

- `openingList`: Acceso a lista de aperturas

## 📌 Notas Importantes

### Relación con Usuarios

- La entidad `Role` no tiene una relación directa con `User` en la base de datos
- Los usuarios usan un campo enum `role` que debe coincidir con el `name` del rol
- Para obtener usuarios con un rol específico, usar `includeUsers=true` en GET ROLE
- El nombre del rol debe coincidir exactamente con valores del enum `USER_ENTITY_ROLE_ENUM`:
  - `ROOT`
  - `ADMIN`
  - `DELEGATE`
  - `AUDITOR`
  - `ASSOCIATE`
  - `GUEST`
  - `APIKEY_USER`
  - `ANY`

### Validaciones Comunes

- **Nombre único:** El campo `name` debe ser único en toda la tabla de roles
- **Soft Delete:** La eliminación es lógica, no física
- **Campos obligatorios:** En CREATE, solo `name` es obligatorio
- **Campos opcionales:** En UPDATE, todos los campos son opcionales

### Flujos de Trabajo Recomendados

1. **Crear Rol:** Usar CREATE con nombre y permisos iniciales
2. **Consultar Rol:** Usar GET para verificar permisos o incluir usuarios
3. **Listar Roles:** Usar LIST con filtros y paginación para gestión
4. **Actualizar Rol:** Usar UPDATE para modificar permisos o nombre
5. **Eliminar Rol:** Usar DELETE para desactivar (puede restaurarse con UPDATE)

---

---

**Autor:** lino ela 9/12/2025

**Última actualización:** Diciembre 2024  
**Versión del API:** 1.0
