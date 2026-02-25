/**
 * NOTE: This file is not currently used.
 * It was intended to extract schema from Handlebars templates,
 * but validation is now done via JSON schema stored in the params column.
 * Kept for reference but should not be imported or used.
 */

/*
xtrae el esquema de variables requerido por el template (AST de Handlebars). Soporta {{var}} y {{#each array}} ... {{/each}}.
*/

// utils/handlebars-schema.util.ts
import * as Handlebars from 'handlebars';

export type Primitive = 'string' | 'number' | 'boolean' | 'any';
export type Schema =
  | { type: 'object'; props: Record<string, Schema> }
  | { type: 'array'; items: Schema }
  | { type: Primitive };

export interface TemplateSchema {
  type: 'object';
  props: Record<string, Schema>;
}

export function extractSchemaFromTemplate(template: string): TemplateSchema {
  const ast = Handlebars.parse(template);
  const root: TemplateSchema = { type: 'object', props: {} };

  const setPrimitive = (obj: TemplateSchema, key: string): void => {
    obj.props[key] = { type: 'string' }; // por defecto: string
  };
  const ensureObject = (obj: TemplateSchema, key: string): TemplateSchema => {
    if (!obj.props[key] || (obj.props[key] as any).type !== 'object') {
      obj.props[key] = { type: 'object', props: {} };
    }
    return obj.props[key] as TemplateSchema;
  };

  const walk = (
    node: any,
    ctx: TemplateSchema,
    scope: TemplateSchema[] = [ctx],
  ): void => {
    switch (node.type) {
      case 'Program':
        node.body?.forEach((n: any) => walk(n, ctx, scope));
        break;

      case 'MustacheStatement': {
        const p = node.path;
        if (p?.type === 'PathExpression' && !p.data && !p.depth) {
          const parts: string[] = p.parts;
          if (parts.length === 1) {
            setPrimitive(scope[scope.length - 1], parts[0]);
          } else if (parts.length > 1) {
            let cur = scope[scope.length - 1];
            for (let i = 0; i < parts.length; i++) {
              const k = parts[i];
              if (i === parts.length - 1) {
                setPrimitive(cur, k);
              } else {
                cur = ensureObject(cur, k);
              }
            }
          }
        }
        break;
      }

      case 'BlockStatement': {
        // Soporta {{#each passcodes}} ... {{/each}}
        if (
          node.path?.type === 'PathExpression' &&
          node.path.original === 'each'
        ) {
          const target = node.params?.[0];
          if (
            target?.type === 'PathExpression' &&
            !target.data &&
            !target.depth
          ) {
            const listName = target.parts.join('.');
            ensureArrayOfObject(root, listName);
            // nuevo scope = item del each
            const itemSchema = getSchemaAtPath(root, listName);
            const newScope = [
              ...scope,
              (itemSchema as any).items as TemplateSchema,
            ];
            if (node.program) {
              walk(node.program, ctx, newScope);
            }
            if (node.inverse) {
              walk(node.inverse, ctx, newScope);
            }
            break;
          }
        }
        if (node.program) {
          walk(node.program, ctx, scope);
        }
        if (node.inverse) {
          walk(node.inverse, ctx, scope);
        }
        break;
      }
      default:
        Object.values(node).forEach((v: any) => {
          if (Array.isArray(v)) {
            v.forEach(c => c?.type && walk(c, ctx, scope));
          } else if (v && typeof v === 'object' && v.type) {
            walk(v, ctx, scope);
          }
        });
    }
  };

  const ensureArrayOfObject = (rootObj: TemplateSchema, path: string): void => {
    const parts = path.split('.');
    let cur = rootObj;
    for (let i = 0; i < parts.length; i++) {
      const k = parts[i];
      if (i === parts.length - 1) {
        if (!cur.props[k] || (cur.props[k] as any).type !== 'array') {
          const item: TemplateSchema = { type: 'object', props: {} };
          cur.props[k] = { type: 'array', items: item };
        }
      } else {
        cur = ensureObject(cur, k);
      }
    }
  };

  const getSchemaAtPath = (
    rootObj: TemplateSchema,
    path: string,
  ): Schema | undefined => {
    const parts = path.split('.');
    let cur: Schema = rootObj;
    for (const part of parts) {
      if ((cur as any).type !== 'object') {
        return undefined;
      }
      cur = (cur as any).props[part];
      if (!cur) {
        return undefined;
      }
    }
    return cur;
  };
  walk(ast, root);
  return root;
}
