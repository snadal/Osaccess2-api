import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { IS_API_KEY_KEY } from '../decorators/api-key.decorator';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { ApiKeyAuthGuard } from './api-key-auth.guard';
import { JwtAuthGuard } from './jwt-auth.guard';

/**
 * Main hybrid authentication guard (API Key OR JWT)
 *
 * AUTHENTICATION DECISION FLOW:
 * 1. Checks if endpoint is public (@Public()) → Free access
 * 2. Checks if endpoint allows API Key (@ApiKey()) → Try API Key first
 * 3. If API Key in request → Use ApiKeyAuthGuard
 * 4. If no API Key or fails → Use JwtAuthGuard as fallback
 * 5. If doesn't allow API Key → Use JwtAuthGuard directly
 *
 * This is the MAIN GUARD that is applied globally to the entire application
 */
@Injectable()
export class ApiKeyOrJwtGuard {
  constructor(
    private reflector: Reflector,
    private readonly apiKeyAuthGuard: ApiKeyAuthGuard,
    private readonly jwtAuthGuard: JwtAuthGuard,
  ) {}

  /**
   * Main method that decides which type of authentication to use
   *
   * @param context - NestJS execution context
   * @returns Promise<boolean> - true if authentication is successful, false if not
   */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    // STEP 1: Check if endpoint is public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      // STEP 1A: Public endpoint - free access
      return true;
    }

    // STEP 2: Check if endpoint allows API Key
    const isApiKey = this.reflector.getAllAndOverride<boolean>(IS_API_KEY_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isApiKey) {
      // STEP 2A: Endpoint allows API Key - check if there's API Key in request
      const apiKey = request.headers['x-api-key'] || request.query.apiKey;

      if (apiKey) {
        // STEP 2A.1: There's API Key - try API Key authentication
        const apiKeyResult = await this.apiKeyAuthGuard.canActivate(context);

        if (apiKeyResult) {
          return true;
        }
      }
    }

    // STEP 3: Fallback to JWT authentication
    return await this.jwtAuthGuard.canActivate(context);
  }
}
