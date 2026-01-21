# NOTAS IMPORTANTES A SABER

## NOMENCLATURA

- kebab-case : **Archivos/carpetas:**
- PascalCase : **Clases/Componentes (funciones en react tsx) :**
- camelCase : **Funciones/variables:**
- UPPER_SNAKE_CASE : **Constantes:**

### MAC

- Es el Id del la mac

#### isACR

- isACR es un modo del grabador de NFC de CardOSAccess
- Es el modelo de grabador ACR
- Eso es de CardOSAccess
- Si miras el grabador por detras, Asi se llama.

#### SERVICES - INTEGRACIONES
Es una buena práctica. Evaluando el enfoque y cómo aplicarlo al código actual:





## Análisis del enfoque con `ctx`

### Ventajas

1. Desacoplamiento: los use cases no dependen de HTTP/NestJS.
2. Testabilidad: tests unitarios más simples sin mockear `Request`.
3. Reutilización: se pueden usar desde GraphQL, CLI, workers, etc.
4. Claridad: el contexto es explícito en la firma.
5. Type safety: TypeScript valida el contexto.

### Consideraciones

1. Cambio gradual: hay 118 usos de `@Inject(REQUEST)`. Migrar todo de golpe es costoso.
2. Compatibilidad: algunos use cases pueden necesitar `request` para logging, headers, etc.
3. Convención: definir qué va en `ctx` (userId, tenant, requestId, etc.).

### Recomendación

Aplicar el patrón `ctx` de forma gradual:

1. Nuevos use cases: usar `ctx` desde el inicio.
2. Refactorizar críticos: empezar por los más usados o difíciles de testear.
3. Mantener temporalmente: algunos casos pueden seguir usando `request` si solo es para logging.

### Ejemplo adaptado al código actual

```typescript
// Controller
@Post('permissions')
async createPermission(
  @Request() req: any,
  @Body() dto: CreatePermissionDto,
) {
  return this.createPermissionUseCase.execute(dto, {
    userId: req.user?.id,
    tenantId: req.tenant?.id, // si aplica
  });
}

// Use Case
type CreatePermissionCtx = {
  userId: number;
  tenantId?: number;
};

@Injectable() // Ya no necesita Scope.REQUEST
export class CreatePermissionUseCase {
  async execute(
    dto: CreatePermissionDto,
    ctx: CreatePermissionCtx,
  ): Promise<CommonSingleResponseDto<Permission>> {
    const { userId } = ctx;
    
    if (!userId) {
      throw new UnprocessableEntityException('User not authenticated');
    }
    
    // Resto de la lógica...
  }
}
```

### Conclusión

El enfoque con `ctx` es adecuado y reduce deuda técnica. Sugerencia: adoptarlo en nuevos use cases y refactorizar los existentes de forma incremental, priorizando los más críticos.

