import { Injectable, UnauthorizedException } from '@nestjs/common';

/**
 * API Key validation strategy
 *
 * VALIDATION FLOW:
 * 1. Extracts API Key from 'x-api-key' header or 'apiKey' query parameter
 * 2. Verifies that the API Key exists
 * 3. Validates against hardcoded list of valid API Keys
 * 4. Returns the user associated with the API Key
 */
@Injectable()
export class ApiKeyStrategy {
  // 🔑 HARDCODED LIST OF VALID API KEYS
  // In production this should come from a database
  private readonly validApiKeys = new Map([
    // API Key for development/testing
    [
      'dev-api-key-12345',
      {
        id: 9999, // Use numeric ID for API Key users
        email: 'dev@dosadmin.com',
        role: 'ADMIN',
        authType: 'apikey',
        apiKeyId: 1, // Numeric API Key ID from database
        permissions: ['read', 'write', 'delete'],
      },
    ],

    // API Key for external system integration
    [
      'integration-key-67890',
      {
        id: 9998,
        email: 'integration@dosadmin.com',
        role: 'USER',
        authType: 'apikey',
        apiKeyId: 2,
        permissions: ['read', 'write'],
      },
    ],

    // API Key for monitoring and logs
    [
      'monitoring-key-abcde',
      {
        id: 9997,
        email: 'monitoring@dosadmin.com',
        role: 'VIEWER',
        authType: 'apikey',
        apiKeyId: 3,
        permissions: ['read'],
      },
    ],

    // API Key for internal services
    [
      'internal-service-xyz',
      {
        id: 9996,
        email: 'service@dosadmin.com',
        role: 'ADMIN',
        authType: 'apikey',
        apiKeyId: 4,
        permissions: ['read', 'write', 'delete', 'admin'],
      },
    ],
  ]);

  /**
   * Validates the API Key and returns the associated user
   *
   * @param req - Request object containing headers and query parameters
   * @returns User associated with the valid API Key
   * @throws UnauthorizedException if the API Key is invalid
   */
  async validate(req: any): Promise<any> {
    // STEP 1: Extract API Key from request
    const apiKey = req.headers['x-api-key'] || req.query.apiKey;

    // STEP 2: Verify that the API Key exists
    if (!apiKey) {
      throw new UnauthorizedException('API Key is required');
    }

    // STEP 3: Search for the API Key in the valid list
    const userData = this.validApiKeys.get(apiKey);

    if (!userData) {
      throw new UnauthorizedException('Invalid API Key');
    }

    // STEP 4: Valid API Key - return user data
    return userData;
  }

  /**
   * Helper method to verify if an API Key is valid
   * Useful for debugging and testing
   */
  isValidApiKey(apiKey: string): boolean {
    return this.validApiKeys.has(apiKey);
  }

  /**
   * Helper method to get all valid API Keys (debugging only)
   * ⚠️ DO NOT use in production - only for development
   */
  getAllValidApiKeys(): string[] {
    return Array.from(this.validApiKeys.keys());
  }
}
