import { ExecutionContext, Injectable } from '@nestjs/common';

import { ApiKeyStrategy } from '../strategies/api-key.strategy';

/**
 * API Key authentication guard
 *
 * AUTHENTICATION FLOW:
 * 1. Receives NestJS execution context
 * 2. Extracts HTTP request from context
 * 3. Calls ApiKeyStrategy to validate the API Key
 * 4. If valid, sets the user in the request
 * 5. Returns true/false based on the result
 *
 * This guard is called by ApiKeyOrJwtGuard when it detects an API Key
 */
@Injectable()
export class ApiKeyAuthGuard {
  constructor(private readonly apiKeyStrategy: ApiKeyStrategy) {}

  /**
   * Main accessCredential that determines if the request can proceed
   *
   * @param context - NestJS execution context
   * @returns Promise<boolean> - true if API Key is valid, false if not
   */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    // STEP 1: Extract HTTP request from context
    const request = context.switchToHttp().getRequest();

    try {
      // STEP 2: Validate API Key using strategy
      const user = await this.apiKeyStrategy.validate(request);

      // STEP 3: Valid API Key - set user in request
      request.user = user;

      return true;
    } catch {
      // STEP 4: Invalid API Key or validation error
      return false;
    }
  }
}
