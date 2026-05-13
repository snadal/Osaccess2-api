# Testing Guide - Tests E2E Independientes

Esta guía explica cómo ejecutar los tests end-to-end (e2e) para el DOSAccessService. Los tests son scripts JavaScript independientes que hacen requests HTTP directamente al backend que debe estar corriendo.

## 📋 Prerrequisitos

Antes de ejecutar los tests, asegúrate de tener:

- ✅ Node.js instalado (v18+ para soporte nativo de fetch)
- ✅ El backend corriendo en el puerto configurado (por defecto: `http://localhost:56220`)
- ✅ Base de datos configurada y corriendo
- ✅ Datos de prueba en la base de datos (ver sección de datos requeridos)

## 🚀 Ejecutar Tests

### Ejecutar Todos los Tests

Ejecuta todos los tests e2e:

```bash
cd DOSAccessService
npm run test:e2e
```

### Ejecutar Tests Específicos

Ejecuta solo los tests de autenticación:

```bash
npm run test:e2e:auth
```

Ejecuta solo el test de health check:

```bash
npm run test:e2e:health
```

### Ejecutar Tests Manualmente

También puedes ejecutar los tests directamente con Node.js:

```bash
# Test de autenticación
node test/auth.test.js

# Test de health check
node test/health.test.js

# Todos los tests
node test/run-all.js
```

### Configurar URL del Backend

Por defecto, los tests apuntan a `http://localhost:56220`. Puedes cambiar esto usando la variable de entorno `API_URL`:

```bash
# Windows (PowerShell)
$env:API_URL="http://localhost:3000"; npm run test:e2e

# Windows (CMD)
set API_URL=http://localhost:3000 && npm run test:e2e

# Linux/Mac
API_URL=http://localhost:3000 npm run test:e2e
```

## 📁 Archivos de Test

### `auth.test.js`

Tests end-to-end para los endpoints de autenticación.

**Escenarios Probados:**

- ✅ Login exitoso
- ✅ Fallos por errores de validación (400)
- ✅ Fallos por credenciales inválidas (401)
- ✅ Fallos por tenant faltante (404) o tenant no resoluble (503)

**Códigos de Error (Mejores Prácticas):**

| Escenario                   | Código | Explicación                                 |
| --------------------------- | ------ | ------------------------------------------- |
| Formato de email inválido   | 400    | Bad Request - Error de validación           |
| Campos faltantes            | 400    | Bad Request - Error de validación           |
| Usuario no existe           | 401    | Unauthorized - Error de autenticación       |
| Password incorrecto         | 401    | Unauthorized - Error de autenticación       |
| Cuenta sin permisos         | 403    | Forbidden - Usuario sin acceso              |
| Tenant inexistente / no resoluble | 404 o 503 | Not Found (dominio) o Service Unavailable (p. ej. fallo al resolver tenant / OSAdmin) |
| Header x-tenant-id faltante | 404    | Not Found - Recurso requerido no encontrado |

### `health.test.js`

Test básico de health check de la aplicación.

**Escenarios Probados:**

- ✅ Health check retorna 200

### `config.js`

Archivo de configuración que define la URL base del API. Puede ser sobrescrito con la variable de entorno `API_URL`.

### `run-all.js`

Script que ejecuta todos los tests en secuencia y muestra un resumen final.

## 🗄️ Datos Requeridos en la Base de Datos

Para que los tests de autenticación pasen, asegúrate de que existan los siguientes datos:

1. **Tenant (`x-tenant-id`):** el valor por defecto está en `test/config.js` (`TENANT_ID`, p. ej. `danielbarreto`). Debe existir y estar provisionado para que el backend pueda resolver la base del tenant.

2. **Usuario:**
   - Email y contraseña: `ADMIN_EMAIL` y `ADMIN_PASSWORD` en `test/config.js` (por defecto `root@omnitecsystems.com` / `JM0AUTJ6`)
   - Debe tener al menos una cuenta habilitada:
     - `hasOSAccessAccount = true`, O
     - `hasUpkeyAccount = true`, O
     - `hasRentandpassAccount = true`

## 🐛 Solución de Problemas

### Tests Fallan con Error de Conexión

**Problema:** Los tests no pueden conectarse al backend.

**Soluciones:**

1. Verifica que el backend esté corriendo
2. Verifica que el puerto sea el correcto (por defecto: 56220)
3. Verifica la URL en `test/config.js` o la variable de entorno `API_URL`
4. Verifica que no haya un firewall bloqueando la conexión

### Tests Fallan con "Tenant not found"

**Problema:** El tenant configurado en `TENANT_ID` no existe o no se puede resolver.

**Soluciones:**

1. Crea o provisiona el tenant (subdominio / OSAdmin según tu entorno)
2. Asegúrate de que el valor de `x-tenant-id` coincida con `TENANT_ID` en `test/config.js` o con la variable de entorno `TENANT_ID`

### Tests Fallan con "User not found" o "Invalid credentials"

**Problema:** El usuario de prueba no existe o la contraseña es incorrecta.

**Soluciones:**

1. Crea el usuario con el email definido en `ADMIN_EMAIL`
2. Asegúrate de que la contraseña coincida con `ADMIN_PASSWORD` (hasheada en base de datos con bcrypt)
3. Asegúrate de que el usuario tenga al menos un tipo de cuenta habilitado
4. Verifica que el usuario esté activo (`isActive = true`)

### Tests Timeout

**Problema:** Los tests tardan demasiado o hacen timeout.

**Soluciones:**

1. Verifica el rendimiento de la base de datos
2. Verifica la latencia de red
3. Verifica que el backend esté respondiendo correctamente
4. Revisa si hay bloqueos en la base de datos o consultas de larga duración

## 📊 Salida de los Tests

### Ejecución Exitosa

```
═══════════════════════════════════════════════════════════
🚀 Iniciando Tests E2E de Autenticación
📍 URL Base: http://localhost:56220
═══════════════════════════════════════════════════════════

🧪 POST /v1/extensions/iam/auth/login - Login Exitoso
  ✅ Login exitoso con credenciales válidas

🧪 POST /v1/extensions/iam/auth/login - Email Inválido (400)
  ✅ Falla con email inválido (formato incorrecto)

...

═══════════════════════════════════════════════════════════
📊 Resumen de Tests
═══════════════════════════════════════════════════════════
✅ Pasados: 10
❌ Fallidos: 0
📈 Total: 10
```

### Ejecución con Fallos

```
═══════════════════════════════════════════════════════════
📊 Resumen de Tests
═══════════════════════════════════════════════════════════
✅ Pasados: 8
❌ Fallidos: 2
📈 Total: 10

❌ Tests Fallidos:
  1. Login exitoso
     Error: Esperado 200, recibido 401
  2. Email inválido
     Error: Esperado 400, recibido 200
```

## 🔍 Debugging

### Agregar Logs en los Tests

Puedes modificar los archivos de test para agregar más información de debug:

```javascript
const { TENANT_ID, ADMIN_EMAIL, ADMIN_PASSWORD } = require('./config');

const response = await makeRequest('POST', '/v1/extensions/iam/auth/login', {
  headers: { 'x-tenant-id': TENANT_ID },
  body: {
    email: ADMIN_EMAIL,
    password: ADMIN_PASSWORD,
  },
});

console.log('Response status:', response.status);
console.log('Response body:', JSON.stringify(response.body, null, 2));
```

### Verificar Estado de la Base de Datos

Verifica que los datos de prueba existan:

```sql
-- Ajusta el nombre de tabla/columna según tu esquema
SELECT * FROM tenant WHERE subdomain = 'danielbarreto';

-- Verificar usuario
SELECT * FROM "user" WHERE email = 'root@omnitecsystems.com';
```

## 📝 Mejores Prácticas

1. **Independencia:** Cada test es independiente y no depende de otros tests
2. **Backend Separado:** El backend debe estar corriendo por separado antes de ejecutar los tests
3. **Datos de Prueba:** Usa datos de prueba específicos que no entren en conflicto con otros tests
4. **Aserciones:** Los tests verifican tanto códigos de estado como estructura de respuesta
5. **Mensajes de Error:** Los tests verifican que los mensajes de error contengan el contenido esperado

## 🔗 Documentación Relacionada

- [Node.js Fetch API](https://nodejs.org/api/globals.html#fetch)
- [NestJS Documentation](https://docs.nestjs.com/)

## 📞 Soporte

Si encuentras problemas no cubiertos en esta guía:

1. Revisa la salida de los tests para mensajes de error específicos
2. Verifica la configuración de la base de datos y variables de entorno
3. Revisa el código de los tests para entender el comportamiento esperado
4. Consulta la documentación principal del proyecto
