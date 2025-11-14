# Test Index

Este documento lista todos los tests E2E disponibles en el proyecto, organizados por archivo.

## Archivos de Test

- `health.test.js` - Health check tests (1 test)
- `auth.test.js` - Authentication tests (10 tests)
- `users.test.js` - User CRUD and authentication tests (48 tests)
- `infrastructure.test.js` - Infrastructure CRUD tests (100 tests)

**Total: 159 tests**

---

## health.test.js

### Tests (1)

1. **GET /api/v1/extensions/health - Health Check**
   - Verifica que el endpoint de health check retorna 200 OK

---

## auth.test.js

### Tests (10)

1. **POST /api/v1/extensions/auth/login - Successful Login**
   - Login exitoso con credenciales válidas

2. **POST /api/v1/extensions/auth/login - Invalid Email (400)**
   - Falla con formato de email inválido

3. **POST /api/v1/extensions/auth/login - Missing Email (400)**
   - Falla cuando falta el email

4. **POST /api/v1/extensions/auth/login - Missing Password (400)**
   - Falla cuando falta la contraseña

5. **POST /api/v1/extensions/auth/login - Wrong Password (401)**
   - Falla con contraseña incorrecta

6. **POST /api/v1/extensions/auth/login - Wrong Email (401)**
   - Falla con email incorrecto

7. **POST /api/v1/extensions/auth/login - Missing Tenant ID (400)**
   - Falla cuando falta el header x-tenant-id

8. **POST /api/v1/extensions/auth/login - Empty Body (400)**
   - Falla con body vacío

9. **POST /api/v1/extensions/auth/login - Missing x-tenant-id Header (404)**
   - Falla sin header x-tenant-id

10. **POST /api/v1/extensions/auth/login - Non-existent Tenant (404)**
    - Falla con tenant inexistente

---

## users.test.js

### Sección 1: User CRUD Operations (38 tests)

#### Setup

1. **POST /api/v1/extensions/auth/login - Admin Login for CRUD Operations**
   - Login inicial del admin para obtener token

#### Create User Tests (10)

2. **POST /api/v1/users - Create User (Success)**
   - Crear usuario exitosamente

3. **POST /api/v1/users - Create User (Missing Name)**
   - Falla cuando falta el nombre

4. **POST /api/v1/users - Create User (Empty Name)**
   - Falla cuando el nombre está vacío

5. **POST /api/v1/users - Create User (Invalid Role)**
   - Falla con role enum inválido

6. **POST /api/v1/users - Create User (Invalid Extension)**
   - Falla con extension enum inválido

7. **POST /api/v1/users - Create User (Invalid Email)**
   - Falla con formato de email inválido

8. **POST /api/v1/users - Create User (Duplicate Email)**
   - Falla con email duplicado (409 Conflict)

9. **POST /api/v1/users - Create User (All Fields)**
   - Crear usuario con todos los campos (phoneNumber, role, extension, hasOSAccessAccount, etc.)

10. **POST /api/v1/users - Create User (GUEST Role, No Email/Password)**
    - Crear usuario GUEST sin email/password

11. **POST /api/v1/users - Create User (Missing Email/Password for Non-GUEST)**
    - Falla cuando falta email/password para role no-GUEST

12. **POST /api/v1/users - Create Multiple Users**
    - Crear múltiples usuarios exitosamente

#### Get User Tests (3)

13. **GET /api/v1/users/:id - Get User by ID (Success)**
    - Obtener usuario por ID exitosamente

14. **GET /api/v1/users/:id - Get User (Invalid ID Format)**
    - Falla con formato de ID inválido

15. **GET /api/v1/users/:id - Get User by ID (Not Found)**
    - Retorna 404 para usuario inexistente

#### List Users Tests (7)

16. **GET /api/v1/users - List Users (Success)**
    - Listar usuarios exitosamente

17. **GET /api/v1/users - List Users (With Pagination)**
    - Listar usuarios con paginación

18. **GET /api/v1/users - List Users (Filtered by Roles)**
    - Listar usuarios filtrados por roles

19. **GET /api/v1/users - List Users (Filtered by Extensions)**
    - Listar usuarios filtrados por extensions

20. **GET /api/v1/users - List Users (Filtered by IDs)**
    - Listar usuarios filtrados por IDs

21. **GET /api/v1/users - List Users (includeDeleted = true)**
    - Listar usuarios incluyendo eliminados

22. **GET /api/v1/users - List Users (Combined Filters)**
    - Listar usuarios con filtros combinados

#### Update User Tests (10)

23. **PUT /api/v1/users/:id - Update User (Success)**
    - Actualizar usuario exitosamente

24. **PUT /api/v1/users/:id - Update User (Invalid ID)**
    - Retorna 404 al actualizar usuario inexistente

25. **PUT /api/v1/users/:id - Update User (Invalid Email)**
    - Falla con formato de email inválido

26. **PUT /api/v1/users/:id - Update User (Change Role)**
    - Actualizar role del usuario

27. **PUT /api/v1/users/:id - Update User (Change Extension)**
    - Actualizar extension del usuario

28. **PUT /api/v1/users/:id - Update User (Change Password)**
    - Actualizar password del usuario

29. **PUT /api/v1/users/:id - Update User (Multiple Fields)**
    - Actualizar múltiples campos a la vez

30. **PUT /api/v1/users/:id - Update User (Empty Body)**
    - Retorna usuario existente cuando el body está vacío

31. **PUT /api/v1/users/:id - Update User (Invalid Role)**
    - Falla con role enum inválido

32. **PUT /api/v1/users/:id - Update User (Invalid Extension)**
    - Falla con extension enum inválido

#### Authentication Tests (8)

33. **POST /api/v1/users - Create User without Token (401)**
    - Retorna 401 al crear usuario sin autenticación

34. **GET /api/v1/users/:id - Get User without Token (401)**
    - Retorna 401 al obtener usuario sin autenticación

35. **DELETE /api/v1/users/:id - Delete User without Token (401)**
    - Retorna 401 al eliminar usuario sin autenticación

36. **PUT /api/v1/users/:id - Update User without Token (401)**
    - Retorna 401 al actualizar usuario sin autenticación

37. **GET /api/v1/users - List Users without Token (401)**
    - Retorna 401 al listar usuarios sin autenticación

### Sección 2: Authentication with Created User (7 tests)

38. **POST /api/v1/extensions/auth/login - Login with Created User (Success)**
    - Login exitoso con usuario creado

39. **POST /api/v1/extensions/auth/login - Login with Wrong Password (401)**
    - Falla con contraseña incorrecta

40. **POST /api/v1/extensions/auth/login - Login with Wrong Email (401)**
    - Falla con email incorrecto

41. **GET /api/v1/users/me - Get Current User with Token (Success)**
    - Obtener usuario actual con token exitosamente

42. **GET /api/v1/users/me - Get Current User without Token (401)**
    - Retorna 401 sin token de autenticación

43. **GET /api/v1/users/me - Get Current User with Invalid Token (401)**
    - Retorna 401 con token inválido

44. **PUT /api/v1/users/:id - Update User with Token (Success)**
    - Actualizar usuario usando token exitosamente

45. **DELETE /api/v1/users/:id - Delete User (Success)**
    - Eliminar usuario exitosamente

46. **POST /api/v1/extensions/auth/login - Login with Deleted User (401)**
    - Falla al hacer login con usuario eliminado

47. **GET /api/v1/users/:id - Get Deleted User (404)**
    - Retorna 404 para usuario eliminado

### Sección 3: Validation Edge Cases (7 tests)

48. **GET /api/v1/users - List Users (Invalid Pagination)**
    - Falla con parámetros de paginación inválidos

49. **PUT /api/v1/users/:id - Update User (Invalid ID Format)**
    - Falla con formato de ID inválido

50. **DELETE /api/v1/users/:id - Delete User (Invalid ID Format)**
    - Falla con formato de ID inválido

51. **DELETE /api/v1/users/:id - Delete User (Not Found)**
    - Retorna 404 al eliminar usuario inexistente

---

## infrastructure.test.js

### Sección 1: Zones CRUD (8 tests)

1. **POST /api/v1/zones - Create Zone (Success)**
   - Crear zona exitosamente

2. **POST /api/v1/zones - Create Multiple Zones**
   - Crear múltiples zonas

3. **POST /api/v1/zones - Create Zone (Missing Name)**
   - Falla cuando falta el nombre

4. **GET /api/v1/zones - List Zones (Success)**
   - Listar zonas exitosamente

5. **GET /api/v1/zones/:id - Get Zone by ID (Success)**
   - Obtener zona por ID

6. **GET /api/v1/zones/:id - Get Zone by ID (Not Found)**
   - Retorna 404 para zona inexistente

7. **PUT /api/v1/zones/:id - Update Zone (Success)**
   - Actualizar zona exitosamente

### Sección 2: Floors CRUD (6 tests)

8. **POST /api/v1/floors - Create Floor (Success)**
   - Crear piso exitosamente

9. **POST /api/v1/floors - Create Multiple Floors**
   - Crear múltiples pisos

10. **POST /api/v1/floors - Create Floor (Missing zoneId)**
    - Falla cuando falta zoneId

11. **POST /api/v1/floors - Create Floor (Missing Name)**
    - Falla cuando falta el nombre

12. **GET /api/v1/floors - List Floors (Success)**
    - Listar pisos exitosamente

13. **GET /api/v1/floors/:id - Get Floor by ID (Success)**
    - Obtener piso por ID

14. **PUT /api/v1/floors/:id - Update Floor (Success)**
    - Actualizar piso exitosamente

### Sección 3: Spaces CRUD (6 tests)

15. **POST /api/v1/spaces - Create Space ROOM (Success)**
    - Crear espacio tipo ROOM

16. **POST /api/v1/spaces - Create Space COMMON_AREA (Success)**
    - Crear espacio tipo COMMON_AREA

17. **POST /api/v1/spaces - Create Multiple Spaces**
    - Crear múltiples espacios

18. **POST /api/v1/spaces - Create Space (Missing Fields)**
    - Falla cuando faltan campos requeridos

19. **POST /api/v1/spaces - Create Space (Invalid Type)**
    - Falla con tipo inválido

20. **GET /api/v1/spaces - List Spaces (Success)**
    - Listar espacios exitosamente

21. **GET /api/v1/spaces/:id - Get Space by ID (Success)**
    - Obtener espacio por ID

22. **PUT /api/v1/spaces/:id - Update Space (Success)**
    - Actualizar espacio exitosamente

### Sección 4: SubSpaces CRUD (6 tests)

23. **POST /api/v1/sub-spaces - Create SubSpace DEFAULT (Success)**
    - Crear sub-espacio tipo DEFAULT

24. **POST /api/v1/sub-spaces - Create SubSpace COMPLEMENTARY (Success)**
    - Crear sub-espacio tipo COMPLEMENTARY

25. **POST /api/v1/sub-spaces - Create Multiple SubSpaces (COMPLEMENTARY)**
    - Crear múltiples sub-espacios COMPLEMENTARY

26. **POST /api/v1/sub-spaces - Create SubSpace (Missing Type)**
    - Falla cuando falta el tipo

27. **POST /api/v1/sub-spaces - Create SubSpace (Invalid Type)**
    - Falla con tipo inválido

28. **GET /api/v1/sub-spaces - List SubSpaces (Success)**
    - Listar sub-espacios exitosamente

29. **GET /api/v1/sub-spaces/:id - Get SubSpace by ID (Success)**
    - Obtener sub-espacio por ID

30. **PUT /api/v1/sub-spaces/:id - Update SubSpace (Success)**
    - Actualizar sub-espacio exitosamente

### Sección 5: LockSlots CRUD (5 tests)

31. **POST /api/v1/lock-slots - Create LockSlot (Success)**
    - Crear lock-slot exitosamente

32. **POST /api/v1/lock-slots - Create Multiple LockSlots**
    - Crear múltiples lock-slots

33. **POST /api/v1/lock-slots - Create LockSlot (Missing subSpaceId)**
    - Falla cuando falta subSpaceId

34. **GET /api/v1/lock-slots - List LockSlots (Success)**
    - Listar lock-slots exitosamente

35. **GET /api/v1/lock-slots/:id - Get LockSlot by ID (Success)**
    - Obtener lock-slot por ID

36. **PUT /api/v1/lock-slots/:id - Update LockSlot (Success)**
    - Actualizar lock-slot exitosamente

### Sección 6: Advanced Listing and Filtering (20 tests)

37. **GET /api/v1/zones - List Zones with Pagination**
    - Listar zonas con paginación

38. **GET /api/v1/zones - List Zones Filtered by IDs**
    - Listar zonas filtradas por IDs

39. **GET /api/v1/zones - List Zones with Relations (Floors)**
    - Listar zonas con relaciones (pisos)

40. **GET /api/v1/zones - List Zones with Nested Children**
    - Listar zonas con hijos anidados

41. **GET /api/v1/floors - List Floors Filtered by IDs**
    - Listar pisos filtrados por IDs

42. **GET /api/v1/floors - List Floors Filtered by Name**
    - Listar pisos filtrados por nombre

43. **GET /api/v1/floors - List Floors with Relations (Spaces)**
    - Listar pisos con relaciones (espacios)

44. **GET /api/v1/spaces - List Spaces Filtered by Type (ROOM)**
    - Listar espacios filtrados por tipo ROOM

45. **GET /api/v1/spaces - List Spaces Filtered by Type (COMMON_AREA)**
    - Listar espacios filtrados por tipo COMMON_AREA

46. **GET /api/v1/spaces - List Spaces Filtered by Multiple Types**
    - Listar espacios filtrados por múltiples tipos

47. **GET /api/v1/spaces - List Spaces with Relations (SubSpaces)**
    - Listar espacios con relaciones (sub-espacios)

48. **GET /api/v1/spaces - List Spaces with Nested Children**
    - Listar espacios con hijos anidados

49. **GET /api/v1/sub-spaces - List SubSpaces Filtered by Space**
    - Listar sub-espacios filtrados por espacio

50. **GET /api/v1/sub-spaces - List SubSpaces Filtered by Type**
    - Listar sub-espacios filtrados por tipo

51. **GET /api/v1/sub-spaces - List SubSpaces with Relations (LockSlots)**
    - Listar sub-espacios con relaciones (lock-slots)

52. **GET /api/v1/lock-slots - List LockSlots Filtered by SubSpace**
    - Listar lock-slots filtrados por sub-espacio

53. **GET /api/v1/lock-slots - List LockSlots Filtered by Space (Hierarchical)**
    - Listar lock-slots filtrados por espacio (filtro jerárquico)

54. **GET /api/v1/lock-slots - List LockSlots Filtered by Floor (Hierarchical)**
    - Listar lock-slots filtrados por piso (filtro jerárquico)

55. **GET /api/v1/lock-slots - List LockSlots Filtered by Zone (Hierarchical)**
    - Listar lock-slots filtrados por zona (filtro jerárquico)

56. **GET /api/v1/lock-slots - List LockSlots with Pagination**
    - Listar lock-slots con paginación

### Sección 7: Update Relations (7 tests)

57. **PUT /api/v1/floors/:id - Update Floor (Change Zone)**
    - Actualizar piso cambiando zona

58. **PUT /api/v1/spaces/:id - Update Space (Change Floor)**
    - Actualizar espacio cambiando piso

59. **PUT /api/v1/spaces/:id - Update Space (Change Type)**
    - Actualizar espacio cambiando tipo

60. **PUT /api/v1/spaces/:id - Update Space (Change Code)**
    - Actualizar espacio cambiando código

61. **PUT /api/v1/sub-spaces/:id - Update SubSpace (Change Space)**
    - Actualizar sub-espacio cambiando espacio

62. **PUT /api/v1/sub-spaces/:id - Update SubSpace (Change Type)**
    - Actualizar sub-espacio cambiando tipo

63. **PUT /api/v1/lock-slots/:id - Update LockSlot (Change SubSpace)**
    - Actualizar lock-slot cambiando sub-espacio

### Sección 8: Validation Tests (4 tests)

64. **PUT /api/v1/floors/:id - Update Floor (Invalid ZoneId)**
    - Falla con zoneId inválido

65. **PUT /api/v1/spaces/:id - Update Space (Invalid FloorId)**
    - Falla con floorId inválido

66. **PUT /api/v1/sub-spaces/:id - Update SubSpace (Invalid SpaceId)**
    - Falla con spaceId inválido

67. **PUT /api/v1/lock-slots/:id - Update LockSlot (Invalid SubSpaceId)**
    - Falla con subSpaceId inválido

### Sección 9: Conflict Tests (1 test)

68. **POST /api/v1/sub-spaces - Create SubSpace (Duplicate DEFAULT Conflict)**
    - Falla al crear DEFAULT duplicado en el mismo espacio

### Sección 10: Edge Cases (4 tests)

69. **PUT /api/v1/zones/:id - Update Zone (Empty Body)**
    - Retorna zona existente cuando el body está vacío

70. **GET /api/v1/zones - List Zones (Invalid Pagination)**
    - Falla con paginación inválida

71. **GET /api/v1/zones/:id - Get Zone (Invalid ID Format)**
    - Falla con formato de ID inválido

72. **GET /api/v1/zones - List Zones (includeDeleted = true)**
    - Listar zonas incluyendo eliminadas

### Sección 11: Space-Specific Fields (6 tests)

73. **POST /api/v1/spaces - Create Space with Boolean Fields**
    - Crear espacio con campos booleanos (isFavorite, canBeReserved, isPrivate)

74. **PUT /api/v1/spaces/:id - Update Space (Set isFavorite)**
    - Actualizar campo isFavorite

75. **PUT /api/v1/spaces/:id - Update Space (Set canBeReserved)**
    - Actualizar campo canBeReserved

76. **PUT /api/v1/spaces/:id - Update Space (Set isPrivate)**
    - Actualizar campo isPrivate

77. **PUT /api/v1/spaces/:id - Update Space (Set externalId)**
    - Actualizar campo externalId

78. **PUT /api/v1/spaces/:id - Update Space (Multiple Fields)**
    - Actualizar múltiples campos de espacio

### Sección 12: Advanced Filtering and Sorting (4 tests)

79. **GET /api/v1/spaces - List Spaces (Multiple Types Filter)**
    - Listar espacios con filtro de múltiples tipos

80. **GET /api/v1/spaces - List Spaces (With Sort)**
    - Listar espacios con ordenamiento

81. **GET /api/v1/spaces - List Spaces (Combined Filters)**
    - Listar espacios con filtros combinados

### Sección 13: Validation Edge Cases (4 tests)

82. **POST /api/v1/spaces - Create Space (Empty Name)**
    - Falla con nombre vacío

83. **POST /api/v1/spaces - Create Space (Empty Description)**
    - Falla con descripción vacía

84. **POST /api/v1/spaces - Create Space (Very Long externalId)**
    - Falla con externalId muy largo

### Sección 14: Delete Operations (5 tests)

85. **DELETE /api/v1/lock-slots/:id - Delete LockSlot (Success)**
    - Eliminar lock-slot exitosamente

86. **DELETE /api/v1/sub-spaces/:id - Delete SubSpace (Success)**
    - Eliminar sub-espacio exitosamente

87. **DELETE /api/v1/spaces/:id - Delete Space (Success)**
    - Eliminar espacio exitosamente

88. **DELETE /api/v1/floors/:id - Delete Floor (Success)**
    - Eliminar piso exitosamente

89. **DELETE /api/v1/zones/:id - Delete Zone (Success)**
    - Eliminar zona exitosamente

### Sección 15: Authentication Tests (2 tests)

90. **POST /api/v1/zones - Create Zone without Token (401)**
    - Retorna 401 al crear zona sin autenticación

91. **GET /api/v1/zones/:id - Get Zone without Token (401)**
    - Retorna 401 al obtener zona sin autenticación

---

## Ejecución de Tests

### Ejecutar todos los tests

```bash
npm run test:e2e
```

### Ejecutar tests individuales

```bash
npm run test:e2e:health
npm run test:e2e:auth
npm run test:e2e:users
npm run test:e2e:infrastructure
```

### Ejecutar directamente con Node

```bash
node test/health.test.js
node test/auth.test.js
node test/users.test.js
node test/infrastructure.test.js
```

---

## Notas

- Todos los tests requieren que el backend esté corriendo en la URL configurada en `config.js`
- Los tests de usuarios e infraestructura requieren autenticación con credenciales de admin
- Los tests crean recursos temporales que se eliminan al finalizar
- Algunos tests pueden fallar si hay datos existentes en la base de datos que causen conflictos
