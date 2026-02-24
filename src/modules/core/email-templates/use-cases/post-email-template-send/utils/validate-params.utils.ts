import { BadRequestException } from '@nestjs/common';

/**
 * Interfaz para definir el esquema de un parámetro
 */
export interface ParamSchema {
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  required?: boolean;
  description?: string;
  default?: any;
  items?: ParamSchema; // Para arrays
  properties?: Record<string, ParamSchema>; // Para objects
}

/**
 * Esquema completo de parámetros esperados por una plantilla
 */
export interface TemplateParamsSchema {
  [key: string]: ParamSchema;
}

/**
 * Valida que los parámetros recibidos cumplan con el esquema esperado
 *
 * @param receivedParams - Parámetros recibidos del usuario
 * @param schema - Esquema de parámetros esperados (desde la BD)
 * @throws BadRequestException si los parámetros no cumplen el esquema
 */
export function validateParamsAgainstSchema(
  receivedParams: Record<string, any>,
  schema?: TemplateParamsSchema | null,
): void {
  // Si no hay esquema definido, no validar (comportamiento retrocompatible)
  if (!schema || Object.keys(schema).length === 0) {
    return;
  }

  const errors: string[] = [];

  // Validar cada campo del esquema
  for (const [key, paramSchema] of Object.entries(schema)) {
    const value = receivedParams[key];

    // Verificar si es requerido
    if (paramSchema.required && (value === undefined || value === null)) {
      errors.push(
        `Parámetro requerido faltante: '${key}'${paramSchema.description ? ` (${paramSchema.description})` : ''}`,
      );
      continue;
    }

    // Si no está presente y no es requerido, usar default o continuar
    if (value === undefined || value === null) {
      if (paramSchema.default !== undefined) {
        receivedParams[key] = paramSchema.default;
      }
      continue;
    }

    // Validar tipo
    const typeError = validateParamType(key, value, paramSchema);
    if (typeError) {
      errors.push(typeError);
    }
  }

  // Verificar parámetros adicionales no definidos en el esquema (opcional, puede ser estricto)
  // Por ahora permitimos parámetros adicionales para flexibilidad

  if (errors.length > 0) {
    throw new BadRequestException(
      `Error de validación de parámetros:\n${errors.join('\n')}`,
    );
  }
}

/**
 * Valida el tipo de un parámetro individual
 */
function validateParamType(
  key: string,
  value: any,
  schema: ParamSchema,
): string | null {
  switch (schema.type) {
    case 'string':
      if (typeof value !== 'string') {
        return `Parámetro '${key}' debe ser de tipo string, recibido: ${typeof value}`;
      }
      break;

    case 'number':
      if (typeof value !== 'number' && typeof value !== 'string') {
        return `Parámetro '${key}' debe ser de tipo number, recibido: ${typeof value}`;
      }
      // Intentar convertir string a number
      if (typeof value === 'string' && isNaN(Number(value))) {
        return `Parámetro '${key}' debe ser un número válido`;
      }
      break;

    case 'boolean':
      if (typeof value !== 'boolean' && value !== 'true' && value !== 'false') {
        return `Parámetro '${key}' debe ser de tipo boolean, recibido: ${typeof value}`;
      }
      break;

    case 'array':
      if (!Array.isArray(value)) {
        return `Parámetro '${key}' debe ser un array, recibido: ${typeof value}`;
      }
      // Si hay schema para items, validar cada elemento
      if (schema.items) {
        for (let i = 0; i < value.length; i++) {
          const itemError = validateParamType(
            `${key}[${i}]`,
            value[i],
            schema.items,
          );
          if (itemError) {
            return itemError;
          }
        }
      }
      break;

    case 'object':
      if (typeof value !== 'object' || Array.isArray(value) || value === null) {
        return `Parámetro '${key}' debe ser un objeto, recibido: ${typeof value}`;
      }
      // Si hay properties definidas, validar cada propiedad
      if (schema.properties) {
        for (const [propKey, propSchema] of Object.entries(schema.properties)) {
          const propValue = (value as Record<string, any>)[propKey];
          const propError = validateParamType(
            `${key}.${propKey}`,
            propValue,
            propSchema,
          );
          if (propError) {
            return propError;
          }
        }
      }
      break;

    default:
      return `Tipo desconocido en esquema para '${key}': ${schema.type}`;
  }

  return null;
}
