/* valida que content cumpla el esquema (faltantes, tipos, arrays de objetos) y opcionalmente prohíbe extras. */

// utils/schema-validate.util.ts
import {
  type Schema,
  type TemplateSchema,
} from 'src/modules/core/email-templates/commands/post-email-template-send/utils/handlebars-schema.util';

export interface ValidationOptions {
  allowExtraProps?: boolean;
}

export class SchemaValidationError extends Error {
  constructor(
    public details: {
      missing: string[];
      typeErrors: string[];
      extra: string[];
    },
  ) {
    super('Schema validation failed');
  }
}

export function validateContentAgainstSchema(
  schema: TemplateSchema,
  content: any,
  path = '',
  opts: ValidationOptions = { allowExtraProps: true },
  acc = {
    missing: [] as string[],
    typeErrors: [] as string[],
    extra: [] as string[],
  },
): void {
  if (
    schema.type !== 'object' ||
    typeof content !== 'object' ||
    content === null ||
    Array.isArray(content)
  ) {
    acc.typeErrors.push(`${path || '<root>'} debe ser object`);
    throw new SchemaValidationError(acc);
  }

  // Requeridos + tipos
  for (const [key, propSchema] of Object.entries(schema.props)) {
    const p = path ? `${path}.${key}` : key;
    const value = content[key];
    if (value === undefined) {
      acc.missing.push(p);
      continue;
    }

    switch (propSchema.type) {
      case 'string':
      case 'number':
      case 'boolean':
      case 'any':
        if (propSchema.type !== 'any' && typeof value !== propSchema.type) {
          acc.typeErrors.push(`${p} debe ser ${propSchema.type}`);
        }
        break;

      case 'object':
        if (
          typeof value !== 'object' ||
          value === null ||
          Array.isArray(value)
        ) {
          acc.typeErrors.push(`${p} debe ser object`);
        } else {
          validateContentAgainstSchema(propSchema as any, value, p, opts, acc);
        }
        break;

      case 'array':
        if (!Array.isArray(value)) {
          acc.typeErrors.push(`${p} debe ser array`);
        } else {
          const itemsSchema = (propSchema as any).items as
            | TemplateSchema
            | Schema;
          value.forEach((item, i) => {
            const ip = `${p}[${i}]`;
            if ((itemsSchema as any).type === 'object') {
              validateContentAgainstSchema(
                itemsSchema as any,
                item,
                ip,
                opts,
                acc,
              );
            } else {
              const t = (itemsSchema as any).type as string;
              if (t !== 'any' && typeof item !== t) {
                acc.typeErrors.push(`${ip} debe ser ${t}`);
              }
            }
          });
        }
        break;
    }
  }

  // Extras
  if (!opts.allowExtraProps) {
    for (const key of Object.keys(content)) {
      if (!(key in schema.props)) {
        const p = path ? `${path}.${key}` : key;
        acc.extra.push(p);
      }
    }
  }

  if (acc.missing.length || acc.typeErrors.length || acc.extra.length) {
    throw new SchemaValidationError(acc);
  }
}
