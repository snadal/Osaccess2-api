# Guía DE CODIGO -  **FRAGMENTOS Importantes**


## NOMENCLATURA

- kebab-case : **Archivos/carpetas:**
- PascalCase : **Clases/Componentes (funciones en react tsx) :**
- camelCase :  **Funciones/variables:**
- UPPER_SNAKE_CASE : **Constantes:**

---

## 1. REPOSITORY - Configuración del Repositorio

```typescript
// REPOSITORY
const floorListRepository: Repository<Floor> =
  await this.repositoryService.getRepository(Floor);
```

### 1.1 ¿Qué hace el repositorio?

- **Obtiene una instancia del repositorio** de TypeORM para la entidad `Floor`
- **Usa un servicio personalizado** `repositoryService.getRepository()` para gestionar repositorios
- **Es asíncrono** porque puede requerir configuración de conexión a la base de datos

### 1.1 Conceptos Clave del Repositorio

- **Repository Pattern:** Patrón de diseño para acceder a datos
- **TypeORM Repository:** Clase que maneja operaciones CRUD para una entidad específica
- **Dependency Injection:** El repositorio se inyecta a través del constructor

---

## 2. CREATE QUERY BUILDER - Creación del Constructor de Consultas

```typescript
// CREATE QUERY BUILDER
const queryBuilder = floorListRepository.createQueryBuilder('Floor'); // SELECT * FROM floor
```

### 2.1 ¿Qué hace el Query Builder?

- **Crea un constructor de consultas SQL** usando TypeORM QueryBuilder
- **'Floor' es el alias** de la tabla en la consulta SQL
- **Equivale a:** `SELECT * FROM floor AS Floor`

### 2.2 Conceptos Clave del Query Builder

- **QueryBuilder:** Herramienta para construir consultas SQL de forma programática
- **Alias de Tabla:** Identificador corto para referenciar la tabla en la consulta
- **Base de Consulta:** Punto de partida para agregar filtros, ordenamiento, etc.

---

## 3. FILTERS - Filtros Condicionales

### 3.1 Filtro por IDs

```typescript
if (ids?.length > 0) {
  queryBuilder.where('Floor.id IN (:...ids)', { ids });
  // SELECT * FROM floor WHERE floor.id IN (1, 3, 7);
}
```

### 3.1.1 ¿Qué hace el filtro por IDs?

- **Filtra registros por IDs específicos** si se proporciona un array
- **Usa la sintaxis IN** para consultas con múltiples valores
- **El `...` en `:...ids`** es la sintaxis especial de TypeORM para arrays

### 3.1.2 Conceptos Clave del filtro por IDs

- **Optional Chaining (`?.`):** Verifica que `ids` exista antes de acceder a `length`
- **Parámetros Nombrados:** Previene SQL injection
- **Sintaxis de Array:** `:...ids` se expande automáticamente

### 3.2 Filtro por Nombre

```typescript
if (name) {
  queryBuilder.where('LOWER(Floor.name) LIKE LOWER(:name)', {
    name: `%${name}%`,
    // SELECT * FROM floor WHERE LOWER(floor.name) LIKE LOWER('%Anntorio%');
  });
}
```

### 3.2.1 ¿Qué hace el filtro por nombre?

- **Busca coincidencias parciales** en el campo nombre
- **Case-insensitive:** Ignora mayúsculas/minúsculas usando `LOWER()`
- **Búsqueda parcial:** `%${name}%` permite encontrar el texto en cualquier parte

### 3.2.2 Conceptos Clave del filtro por nombre

- **LIKE Operator:** Para búsquedas de texto con patrones
- **Wildcards (`%`):** Representan cualquier secuencia de caracteres
- **Case-Insensitive:** `LOWER()` en ambos lados de la comparación

### 3.3 Filtro por Estado Activo

```typescript
if (isActive) {
  queryBuilder.andWhere('Floor.isActive = :isActive', { isActive });
  // SELECT * FROM floor WHERE floor.isActive = true;
}
```

### 3.3.1 ¿Qué hace el filtro por estado activo?

- **Filtra por el campo `isActive`** si se especifica
- **Usa `andWhere()`** para agregar condiciones adicionales
- **Solo se aplica si `isActive` es truthy** (true, 1, etc.)

### Conceptos Clave

- **andWhere():** Agrega condiciones con AND (no sobrescribe condiciones anteriores)
- **Truthy Check:** Solo aplica el filtro si el valor es verdadero
- **Soft Delete Pattern:** Común para marcar registros como activos/inactivos

---

## 4. FIELDS - Selección Dinámica de Campos

```typescript
// FIELDS
if (fields?.length > 0) {
  const selectedFields = fields.map(field => `Floor.${field}`);
  queryBuilder.select(selectedFields);

  if (!selectedFields.includes('Floor.id')) {
    queryBuilder.addSelect('Floor.id');
  }
  if (
    !selectedFields.includes(`Floor.${sort}`) &&
    sort !== COMMON_PAGINATION_SORT_ENUM.ID
  ) {
    queryBuilder.addSelect(`Floor.${sort}`);
  }
} else {
  queryBuilder.select('Floor');
}
```

### 4.1 ¿Qué hace la selección de campos?

**4.1.1 Selección de Campos Específicos:**

- **Si se proporciona `fields`:** Selecciona solo esos campos específicos
- **Mapeo de campos:** `fields.map(field =>`Floor.${field}`)` crea array con formato correcto
- **select():** Ejecuta `SELECT Floor.campo1, Floor.campo2...`

**4.1.2 Campos Obligatorios:**

- **ID siempre incluido:** Si no está en `selectedFields`, lo agrega automáticamente
- **Campo de ordenamiento:** Si el `sort` no es ID y no está seleccionado, lo agrega
- **Garantiza funcionalidad:** Siempre tienes campos necesarios para paginación

**4.1.3 Selección Completa:**

- **Si no hay `fields`:** Selecciona toda la entidad con `queryBuilder.select('Floor')`
- **Equivale a:** `SELECT * FROM floor`

### 4.1 Conceptos Clave de la Selección de Campos

- **Selección Dinámica:** Permite al cliente especificar qué campos quiere
- **Campos Obligatorios:** ID y campo de ordenamiento siempre se incluyen
- **addSelect():** Agrega campos sin sobrescribir la selección existente
- **Optimización:** Reduce tráfico de red enviando solo campos necesarios

---

## 5. RELATIONS - Relaciones con Otras Entidades

```typescript
// RELATIONS
if (include && include.length > 0) {
  for (const relation of include) {
    queryBuilder.leftJoinAndSelect(`Floor.${relation}`, relation);
  }
}
```

### 5.1 ¿Qué hacen las relaciones?

- **LEFT JOIN dinámico** con entidades relacionadas si se especifican en `include`
- **leftJoinAndSelect()** incluye los datos relacionados en el resultado
- **Itera sobre cada relación** especificada en el array `include`

### 5.1 Conceptos Clave de las Relaciones

- **LEFT JOIN:** Incluye registros aunque no tengan relaciones (no los excluye)
- **Relaciones Dinámicas:** El cliente puede especificar qué relaciones incluir
- **Datos Anidados:** Los datos relacionados vienen incluidos en el resultado

### Ejemplo

```typescript
// Si include = ['rooms', 'building']
// Resultado: LEFT JOIN floor_rooms rooms ON floor.id = rooms.floor_id
//           LEFT JOIN buildings building ON floor.building_id = building.id
```

---

## 6. SORTING - Ordenamiento de Resultados

```typescript
// SORTING
queryBuilder.orderBy(`Floor.${sort}`, 'ASC');
```

### 6.1 ¿Qué hace el ordenamiento?

- **Ordena los resultados** por el campo especificado en `sort`
- **Orden ascendente por defecto** (`ASC`)
- **Campo dinámico:** El campo de ordenamiento viene del DTO

### 6.1 Conceptos Clave del Ordenamiento

- **orderBy():** Establece el orden de los resultados
- **Campo Dinámico:** `Floor.${sort}` permite ordenar por cualquier campo
- **ASC/DESC:** Ascendente (A-Z, 1-9) o Descendente (Z-A, 9-1)

---

## 7. PAGINATION - Paginación Inteligente

```typescript
// PAGINATION
let skip = 0;
let take: number;

const noPagination = limit === 0 || limit === 1;
const hasIds = Array.isArray(ids) && ids.length > 0;

if (hasIds || noPagination) {
  // NO Pagination
  take = hasIds ? ids.length : limit;
} else {
  // YES Pagination
  skip = (page - 1) * limit;
  take = limit;
}

queryBuilder.skip(skip).take(take);
```

### 7.1 ¿Qué hace la paginación?

**7.1.1 Detección de Paginación:**

- **Sin paginación:** Si `limit = 0` o `limit = 1`, o si hay IDs específicos
- **Con paginación:** Si se especifican `page` y `limit` normales

**7.1.2 Cálculo de Parámetros:**

- **skip:** `(page - 1) * limit` → salta registros de páginas anteriores
- **take:** `limit` → número de registros a tomar
- **Ejemplo:** Página 2 con límite 10 → skip = 10, take = 10

### 7.1 Conceptos Clave de la Paginación

- **skip():** Salta registros (OFFSET en SQL)
- **take():** Limita número de registros (LIMIT en SQL)
- **Paginación Inteligente:** Detecta automáticamente cuándo usar paginación
- **IDs Específicos:** Si se buscan IDs específicos, no usa paginación

---

## 8. EXECUTION - Ejecución de la Consulta

```typescript
// EXECUTION
const [data, total] = await queryBuilder.getManyAndCount();
```

### 8.1 ¿Qué hace la ejecución?

- **Ejecuta la consulta SQL** construida con QueryBuilder
- **Retorna array con dos elementos:** `[datos, total]`
- **getManyAndCount():** Método de TypeORM que ejecuta la consulta y cuenta total

### 8.1 Conceptos Clave de la Ejecución

- **data:** Registros encontrados (con paginación aplicada)
- **total:** Total de registros que coinciden con los filtros (sin paginación)
- **Asíncrono:** `await` porque la consulta a la base de datos es asíncrona

---

## 9. OUTPUT VALIDATION - Validación Post-Query

```typescript
// OUTPUT VALIDATION
if (ids?.length > 0) {
  const foundIds = data.map(item => item.id);
  const missingIds = ids.filter(id => !foundIds.includes(id));

  if (missingIds.length > 0) {
    throw new NotFoundException(
      `Some floors were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested`,
    );
  }
}
```

### 9.1 ¿Qué hace la validación de salida?

- **Verifica integridad de datos** después de ejecutar la consulta
- **Compara IDs solicitados** vs IDs encontrados
- **Lanza excepción** si faltan algunos IDs solicitados

### 9.2 Conceptos Clave de la validación

- **Validación Post-Query:** Verifica resultados después de la consulta
- **NotFoundException:** Excepción HTTP 404 cuando no se encuentran recursos
- **Mensaje Informativo:** Incluye IDs faltantes y estadísticas
- **Integridad de Datos:** Asegura que todos los IDs solicitados existan

---

## 10. RESPONSE - Respuesta Estructurada

```typescript
// RESPONSE
return {
  data,
  pagination: {
    resource: 'Floor',
    total,
    page,
    limit,
    lastPage: Math.ceil(total / limit),
  },
};
```

### 10.1 ¿Qué hace la respuesta?

- **Retorna objeto estructurado** con datos y metadatos de paginación
- **data:** Registros encontrados
- **pagination:** Metadatos útiles para el frontend

### 10.2 Conceptos Clave de la respuesta

- **Respuesta Consistente:** Formato estándar para todas las consultas
- **Metadatos de Paginación:** Información útil para navegación
- **lastPage:** Calcula la última página disponible
- **resource:** Identifica el tipo de recurso consultado

### Ejemplo de Respuesta

```typescript
{
  "data": [
    { "id": 1, "name": "Piso 1", "isActive": true },
    { "id": 2, "name": "Piso 2", "isActive": true }
  ],
  "pagination": {
    "resource": "Floor",
    "total": 15,
    "page": 1,
    "limit": 10,
    "lastPage": 2
  }
}
```

---

## 11. ESTRUCTURA ESTÁNDAR DE LIST - Patrón Consistente

### 11.1 Estructura Básica de Use Case

```typescript
@Injectable({ scope: Scope.REQUEST })
export class GetFloorListUseCase {
  constructor(private readonly repositoryService: RepositoryService) {}

  async execute(getFloorListDto: GetFloorListDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE
      const { ids, name, fields, include, isActive, limit = 10, page = 1, sort = COMMON_PAGINATION_SORT_ENUM.ID } = getFloorListDto;

      // REPOSITORY
      const floorListRepository: Repository<Floor> = await this.repositoryService.getRepository(Floor);

      // QUERY BUILDER
      const queryBuilder = floorListRepository.createQueryBuilder('Floor');

      // FILTERS
      if (ids?.length > 0) {
        queryBuilder.andWhere('Floor.id IN (:...ids)', { ids });
      }
      if (name) {
        queryBuilder.andWhere('LOWER(Floor.name) LIKE LOWER(:name)', { name: `%${name}%` });
      }
      if (isActive !== undefined) {
        queryBuilder.andWhere('Floor.isActive = :isActive', { isActive });
      }

      // FIELDS
      if (fields?.length > 0) {
        const selectedFields = fields.map(field => `Floor.${field}`);
        queryBuilder.select(selectedFields);
        if (!selectedFields.includes('Floor.id')) {
          queryBuilder.addSelect('Floor.id');
        }
        if (!selectedFields.includes(`Floor.${sort}`) && sort !== COMMON_PAGINATION_SORT_ENUM.ID) {
          queryBuilder.addSelect(`Floor.${sort}`);
        }
      } else {
        queryBuilder.select('Floor');
      }

      // RELATIONS
      if (include && include.length > 0) {
        for (const relation of include) {
          queryBuilder.leftJoinAndSelect(`Floor.${relation}`, relation);
        }
      }

      // SORTING
      queryBuilder.orderBy(`Floor.${sort}`, 'ASC');

      // PAGINATION
      let skip = 0;
      let take: number;
      const noPagination = limit === 0 || limit === 1;
      const hasIds = Array.isArray(ids) && ids.length > 0;
      if (hasIds || noPagination) {
        take = hasIds ? ids.length : limit;
      } else {
        skip = (page - 1) * limit;
        take = limit;
      }
      queryBuilder.skip(skip).take(take);

      // EXECUTION
      const [data, total] = await queryBuilder.getManyAndCount();

      // OUTPUT VALIDATION
      if (ids?.length > 0) {
        const foundIds = data.map(item => item.id);
        const missingIds = ids.filter(id => !foundIds.includes(id));
        if (missingIds.length > 0) {
          throw new NotFoundException(`Some floors were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested`);
        }
      }

      // RESPONSE
      return {
        data,
        pagination: {
          resource: 'Floor',
          total,
          page,
          limit,
          lastPage: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw error;
    }
  }
}
```

### ¿Qué caracteriza esta estructura?

**11.1.1 Comentarios de Sección:**

- **INPUT DESTRUCTURE:** Desestructuración de parámetros con valores por defecto
- **REPOSITORY:** Obtención del repositorio de la entidad
- **QUERY BUILDER:** Creación del constructor de consultas
- **FILTERS:** Aplicación de filtros condicionales
- **FIELDS:** Selección dinámica de campos
- **RELATIONS:** Inclusión de entidades relacionadas
- **SORTING:** Ordenamiento de resultados
- **PAGINATION:** Lógica de paginación inteligente
- **EXECUTION:** Ejecución de la consulta
- **OUTPUT VALIDATION:** Validación post-query
- **RESPONSE:** Estructura de respuesta estándar

**11.1.2 Características Estándar:**

- **Try-catch:** Manejo de errores consistente
- **Tipado básico:** `Promise<any>` para mantener flexibilidad
- **Comentarios descriptivos:** Cada sección claramente identificada
- **Lógica lineal:** Flujo secuencial fácil de seguir
- **Sin métodos privados:** Todo en un solo método para simplicidad

### 11.2 Estructura Básica de DTO

```typescript
export class GetFloorListDto extends CommonPaginationDto {
  @ApiProperty({ type: [Number] })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToNumberArray(value))
  @IsNumber({}, { each: true })
  ids?: number[];

  @ApiProperty({ type: String })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ type: Boolean, required: false })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToBoolean(value))
  @IsBoolean()
  isActive?: boolean;

  @ApiProperty({ enum: FLOOR_ENTITY_FIELDS_ENUM, required: false })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(FLOOR_ENTITY_FIELDS_ENUM, { each: true })
  fields?: FLOOR_ENTITY_FIELDS_ENUM[];

  @ApiProperty({ enum: FLOOR_ENTITY_INCLUDE_ENUM, required: false })
  @IsOptional()
  @Transform(({ value }) => ClassTransformerUtils.transformToStringArray(value))
  @IsEnum(FLOOR_ENTITY_INCLUDE_ENUM, { each: true })
  include?: FLOOR_ENTITY_INCLUDE_ENUM[];
}
```


### | ¿Qué caracteriza esta estructura?

**11.2.1 Validaciones Estándar:**

- **@IsOptional():** Todos los campos son opcionales
- **@Transform():** Transformaciones automáticas de tipos
- **@IsEnum():** Validación de enums para campos específicos
- **@ApiProperty():** Documentación Swagger básica

**11.2.2 Herencia:**

- **CommonPaginationDto:** Hereda campos de paginación estándar
- **Consistencia:** Mismo patrón en todos los list del proyecto

### Conceptos Clave de la Estructura Estándar

- **Consistencia:** Mismo patrón en todos los list del proyecto
- **Simplicidad:** Código fácil de entender y mantener
- **Flexibilidad:** Fácil de extender sin romper la estructura
- **Documentación:** Comentarios claros para cada sección
- **Reutilización:** Patrón que se puede aplicar a cualquier entidad
**Mantenibilidad:** Estructura predecible para el equipo
--------------------------------------------------------------------------------------------------------------------------------
--------------------------------------------------------------------------------------------------------------------------------

## 12. AXIOS 

En **NestJS**, `axios` es una librería cliente HTTP (basada en **promesas**) que permite hacer peticiones a otros servicios o APIs externas.

NestJS no trae un cliente HTTP propio por defecto, pero tiene un **módulo oficial llamado `HttpModule`** que internamente usa `axios`.

---

### 🔹 ¿Qué es Axios?

* Es una librería de **JavaScript/TypeScript** para hacer **peticiones HTTP** (GET, POST, PUT, DELETE, etc.).
* Funciona tanto en **Node.js** como en el **navegador**.
* Permite **interceptores**, **manejo de errores**, **timeouts**, y configurar **headers** fácilmente.
* Es más cómodo que usar `fetch` o el módulo nativo `http` de Node.

---

### 🔹 En NestJS

Cuando trabajas con NestJS puedes usar `axios` de dos formas:

#### 1. Directamente

```bash
npm install axios
```

```ts
import axios from 'axios';

async function ejemplo() {
  const response = await axios.get('https://jsonplaceholder.typicode.com/posts');
  console.log(response.data);
}
```

### 🔹 Diferencia clave

* `axios` puro = lo usas sin nada más, como en cualquier proyecto Node o frontend.
* `HttpService` (`HttpModule`) de NestJS = un **wrapper de axios** que se integra con inyección de dependencias y RxJS.

---

👉 En resumen: **`axios` es el motor de peticiones HTTP en NestJS**, y lo normal es usarlo a través de `HttpModule` para mantener buenas prácticas en proyectos NestJS.
--------------------------------------------------------------------------------------------------------------------------------
--------------------------------------------------------------------------------------------------------------------------------

## Payload 
“la carga útil”: es la información (datos) que viaja dentro de una petición o respuesta.
- El payload es el contenido del cuerpo (body) de la petición.