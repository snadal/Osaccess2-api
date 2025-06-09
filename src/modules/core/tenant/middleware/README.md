# Tenant Middleware

Este middleware añade automáticamente el objeto `Tenant` completo al request de todas las rutas de la aplicación.

## Funcionalidad

El middleware:

1. **Extrae el tenantId** del request en el siguiente orden:
   - Header `x-tenant-id`
   - Body del request (`tenantId`)
   - Query parameters (`tenantId`)

2. **Obtiene el tenant completo** usando el `GetTenantUseCase`

3. **Añade al request**:
   - `req.tenantId`: El ID del tenant como string
   - `req.tenant`: El objeto Tenant completo

## Uso

### En controladores

```typescript
import { Controller, Get, Req } from '@nestjs/common';
import { Request } from 'express';
import { Tenant } from '../entities/tenant.entity';

@Controller('example')
export class ExampleController {
  @Get()
  getExample(@Req() req: Request) {
    const tenant: Tenant = req.tenant;
    const tenantId: string = req.tenantId;
    
    // Usar el tenant...
    return {
      tenantName: tenant.name,
      tenantSubdomain: tenant.subdomain,
      // ...
    };
  }
}
```

### Con decoradores personalizados

Puedes crear decoradores para facilitar el acceso:

```typescript
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentTenant = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.tenant;
  },
);

export const CurrentTenantId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.tenantId;
  },
);
```

## Configuración

El middleware está configurado globalmente en `app.module.ts` y se aplica a todas las rutas.

## Manejo de errores

Si no se encuentra el `tenantId` en el request, el middleware lanza un `BadRequestException` con un mensaje descriptivo.

## Tipos TypeScript

Los tipos están definidos en `src/types/express.d.ts` para que TypeScript reconozca las propiedades `tenant` y `tenantId` en el objeto Request. 