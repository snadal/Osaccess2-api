import { ApiProperty } from '@nestjs/swagger';
import { API_VERSION } from 'src/config';
import { COMMON_PAGINATION_ORDER_ENUM } from 'src/shared/common/dto/common-pagination.dto';

// ============================================================================
// INTERFACES Y TIPOS BASE
// ============================================================================

/**
 * Interfaz para metadatos de paginación
 */
interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Optional aggregate counts returned alongside list pagination meta. */
interface ListMetaCounts {
  closedReservations?: number;
}

/**
 * Interfaz para metadatos generales
 */
interface MetaData {
  pagination?: PaginationMeta;
  counts?: ListMetaCounts;
  timestamp: string; // ISO 8601
  version?: string; // Versión de la API
  sort?: string; // Campo de ordenamiento
  order?: COMMON_PAGINATION_ORDER_ENUM; // Orden de clasificación
}

/**
 * Interfaz para enlaces de navegación
 */
interface NavigationLinks {
  self: string;
  next?: string;
  prev?: string;
  first?: string;
  last?: string;
}

// ============================================================================
// DTO BASE
// ============================================================================

/**
 * DTO base para todas las respuestas de la API
 * Implementa el formato estándar definido en osadmin2-api-standards.md
 */
export class CommonResponseDto<T> {
  @ApiProperty({
    description:
      'Datos de la respuesta. Puede ser un objeto individual o un array',
    example: 'Objeto individual o array de objetos',
  })
  data: T;

  @ApiProperty({
    description:
      'Metadatos opcionales para paginación, filtros y información adicional',
    required: false,
    example: {
      pagination: {
        page: 1,
        limit: 20,
        total: 150,
        totalPages: 8,
      },
      timestamp: '2024-01-15T10:30:00Z',
      version: API_VERSION,
    },
  })
  meta?: MetaData;

  @ApiProperty({
    description: 'Enlaces de navegación para paginación',
    required: false,
    example: {
      self: '/usuarios?page=1&limit=20',
      next: '/usuarios?page=2&limit=20',
      prev: '/usuarios?page=1&limit=20',
      first: '/usuarios?page=1&limit=20',
      last: '/usuarios?page=8&limit=20',
    },
  })
  links?: NavigationLinks;

  @ApiProperty({
    description: 'ID de trazabilidad para correlación de logs y debugging',
    required: false,
    example: 'req-a9c1e4d',
  })
  traceId?: string;
}

// ============================================================================
// DTOs ESPECÍFICOS PARA OPERACIONES
// ============================================================================

/**
 * DTO específico para respuestas de listas (arrays con meta requerido)
 * Implementa el formato estándar para endpoints LIST
 */
export class CommonListResponseDto<T> extends CommonResponseDto<T[]> {
  @ApiProperty({
    description: 'Array de datos',
    isArray: true,
    example: [],
  })
  data: T[];

  @ApiProperty({
    description: 'Metadatos de paginación (requerido para listas)',
    example: {
      pagination: {
        page: 1,
        limit: 20,
        total: 150,
        totalPages: 8,
      },
      timestamp: '2024-01-15T10:30:00Z',
      version: API_VERSION,
    },
  })
  meta: MetaData;

  @ApiProperty({
    description: 'Enlaces de navegación para paginación',
    required: false,
    example: {
      self: '/usuarios?page=1&limit=20',
      next: '/usuarios?page=2&limit=20',
      prev: '/usuarios?page=1&limit=20',
      first: '/usuarios?page=1&limit=20',
      last: '/usuarios?page=8&limit=20',
    },
  })
  links?: NavigationLinks;

  @ApiProperty({
    description: 'ID de trazabilidad para correlación de logs y debugging',
    required: false,
    example: 'req-a9c1e4d',
  })
  traceId?: string;
}

/**
 * DTO específico para respuestas de objetos individuales (sin meta)
 * Implementa el formato estándar para endpoints GET
 */
export class CommonSingleResponseDto<T> extends CommonResponseDto<T> {
  @ApiProperty({
    description: 'Objeto individual',
    example: {},
  })
  data: T;

  @ApiProperty({
    description: 'Sin metadatos para objetos individuales',
    required: false,
  })
  meta?: undefined;

  @ApiProperty({
    description: 'Sin enlaces para objetos individuales',
    required: false,
  })
  links?: undefined;
}

// ============================================================================
// DTOs PARA OPERACIONES DE MODIFICACIÓN
// ============================================================================

/**
 * DTO para mensajes de confirmación de eliminación
 */
export class DeleteResponseDto {
  @ApiProperty({
    description: 'Mensaje de confirmación de eliminación',
    example: 'Resource deleted successfully',
  })
  message: string;
}

/**
 * DTO para mensajes de confirmación de restauración
 */
export class RestoreResponseDto {
  @ApiProperty({
    description: 'Mensaje de confirmación de restauración',
    example: 'Resource restored successfully',
  })
  message: string;
}

/**
 * DTO de respuesta común para operaciones DELETE
 * Extiende CommonSingleResponseDto con DeleteResponseDto
 */
export class CommonDeleteResponseDto extends CommonSingleResponseDto<DeleteResponseDto> {
  @ApiProperty({
    description: 'Mensaje de confirmación de eliminación',
    example: { message: 'Resource deleted successfully' },
  })
  data: DeleteResponseDto;

  @ApiProperty({
    description: 'Sin metadatos para operaciones DELETE',
    required: false,
  })
  meta?: undefined;

  @ApiProperty({
    description: 'Sin enlaces para operaciones DELETE',
    required: false,
  })
  links?: undefined;
}

/**
 * DTO de respuesta común para operaciones RESTORE
 * Extiende CommonSingleResponseDto con RestoreResponseDto
 */
export class CommonRestoreResponseDto extends CommonSingleResponseDto<RestoreResponseDto> {
  @ApiProperty({
    description: 'Mensaje de confirmación de restauración',
    example: { message: 'Resource restored successfully' },
  })
  data: RestoreResponseDto;

  @ApiProperty({
    description: 'Sin metadatos para operaciones RESTORE',
    required: false,
  })
  meta?: undefined;

  @ApiProperty({
    description: 'Sin enlaces para operaciones RESTORE',
    required: false,
  })
  links?: undefined;
}
