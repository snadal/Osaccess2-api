import { BadRequestException } from '@nestjs/common';

/**
 * Interface to define the schema of a parameter
 */
export interface ParamSchema {
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  required?: boolean;
  description?: string;
  default?: any;
  items?: ParamSchema; // For arrays
  properties?: Record<string, ParamSchema>; // For objects
}

/**
 * Complete schema of parameters expected by a template
 */
export interface TemplateParamsSchema {
  [key: string]: ParamSchema;
}

/**
 * Validates that received parameters comply with the expected schema
 *
 * @param receivedParams - Parameters received from the user
 * @param schema - Expected parameter schema (from database)
 * @throws BadRequestException if parameters do not comply with the schema
 */
export function validateParamsAgainstSchema(
  receivedParams: Record<string, any>,
  schema?: TemplateParamsSchema | null,
): void {
  // If no schema is defined, do not validate (backward compatible behavior)
  if (!schema || Object.keys(schema).length === 0) {
    return;
  }

  const errors: string[] = [];

  // Validate each field in the schema
  for (const [key, paramSchema] of Object.entries(schema)) {
    const value = receivedParams[key];

    // Check if it is required
    if (paramSchema.required && (value === undefined || value === null)) {
      errors.push(
        `Missing required parameter: '${key}'${paramSchema.description ? ` (${paramSchema.description})` : ''}`,
      );
      continue;
    }

    // If not present and not required, use default or continue
    if (value === undefined || value === null) {
      if (paramSchema.default !== undefined) {
        receivedParams[key] = paramSchema.default;
      }
      continue;
    }

    // Validate type
    const typeError = validateParamType(key, value, paramSchema);
    if (typeError) {
      errors.push(typeError);
    }
  }

  // Check for additional parameters not defined in schema (optional, can be strict)
  // For now, we allow additional parameters for flexibility

  if (errors.length > 0) {
    throw new BadRequestException(
      `Parameter validation error:\n${errors.join('\n')}`,
    );
  }
}

/**
 * Validates the type of an individual parameter
 */
function validateParamType(
  key: string,
  value: any,
  schema: ParamSchema,
): string | null {
  switch (schema.type) {
    case 'string':
      if (typeof value !== 'string') {
        return `Parameter '${key}' must be of type string, received: ${typeof value}`;
      }
      break;

    case 'number':
      if (typeof value !== 'number' && typeof value !== 'string') {
        return `Parameter '${key}' must be of type number, received: ${typeof value}`;
      }
      // Try to convert string to number
      if (typeof value === 'string' && isNaN(Number(value))) {
        return `Parameter '${key}' must be a valid number`;
      }
      break;

    case 'boolean':
      if (typeof value !== 'boolean' && value !== 'true' && value !== 'false') {
        return `Parameter '${key}' must be of type boolean, received: ${typeof value}`;
      }
      break;

    case 'array':
      if (!Array.isArray(value)) {
        return `Parameter '${key}' must be an array, received: ${typeof value}`;
      }
      // If there is a schema for items, validate each element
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
        return `Parameter '${key}' must be an object, received: ${typeof value}`;
      }
      // If properties are defined, validate each property
      if (schema.properties) {
        for (const [propAccessKey, propSchema] of Object.entries(
          schema.properties,
        )) {
          const propValue = (value as Record<string, any>)[propAccessKey];
          const propError = validateParamType(
            `${key}.${propAccessKey}`,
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
      return `Unknown type in schema for '${key}': ${schema.type}`;
  }

  return null;
}
