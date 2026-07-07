import { applyDecorators, UseGuards } from '@nestjs/common';
import { ApiSecurity } from '@nestjs/swagger';

import { UpkeyAuthGuard } from '../guards/upkey-auth.guard';
import { ApiKey } from './api-key.decorator';

/**
 * Upkey mobile/integration routes require:
 *
 * 1. `x-tenant-id` — tenant context (also validated by tenant interceptor)
 * 2. User auth — `Authorization: Bearer <jwt>` **or** `x-api-key` (User.apiKey)
 * 3. `x-upkey-api-key` — Upkey integration key (`UPKEY_INTEGRATION_API_KEY` from env),
 *    except for users with the **root** role (direct Omnilock access)
 *
 * Do not use `@Public()` on these routes.
 */
export function UpkeyAuth(): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ApiKey(),
    UseGuards(UpkeyAuthGuard),
    ApiSecurity('bearer'),
    ApiSecurity('x-api-key'),
    ApiSecurity('x-tenant-id'),
    ApiSecurity('x-upkey-api-key'),
  );
}
