import { Global, Module, Scope } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { PassportModule } from '@nestjs/passport';
import { TenantModule } from 'src/modules/core/organization/tenant/tenant.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';

import {
  ApiKeyAuthGuard,
  ApiKeyOrJwtGuard,
  JwtAuthGuard,
  RolesGuard,
  UpkeyAuthGuard,
  UpkeyGuestAuthGuard,
} from './guards';
import {
  RightsEnforcementInterceptor,
  TenantValidationInterceptor,
  UserValidationInterceptor,
} from './interceptors';
import { TokenRevocationService } from './services/token-revocation.service';
import { ApiKeyStrategy, JwtStrategy } from './strategies';

/**
 * Authentication Module
 *
 * Centralized authentication and authorization module providing:
 * - Hybrid authentication system (API Key OR JWT)
 * - Role-based authorization
 * - Passport integration for JWT validation
 * - Global guards for automatic protection
 *
 * Features:
 * - @Public() decorator for public endpoints
 * - @ApiKey() decorator for API Key enabled endpoints
 * - @Roles() decorator for role-based access control
 * - @User() decorator for extracting authenticated user data
 * - Automatic authentication validation on all protected routes
 * - Fallback authentication (API Key → JWT)
 */
@Global()
@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }), // Configure Passport with JWT as default strategy
    RepositoryModule, // Import RepositoryModule to access RepositoryService
    TenantModule, // Import TenantModule to access GetTenantUseCase
  ],
  providers: [
    // Authentication Strategies
    ApiKeyStrategy, // API Key validation strategy
    JwtStrategy, // JWT token validation strategy
    TokenRevocationService, // In-memory JWT revocation list

    // Authentication Guards
    ApiKeyAuthGuard, // API Key authentication guard
    JwtAuthGuard, // JWT authentication guard
    ApiKeyOrJwtGuard, // Main hybrid authentication guard (API Key OR JWT)
    RolesGuard, // Role-based authorization guard
    UpkeyAuthGuard, // Upkey: JWT or user x-api-key + tenant + x-upkey-api-key (root exempt)
    UpkeyGuestAuthGuard, // Upkey guest: tenant + x-upkey-api-key, no user JWT

    // Authentication Interceptors
    TenantValidationInterceptor, // Tenant validation interceptor (loads tenant from DB)
    UserValidationInterceptor, // User validation interceptor

    // Global Guards Configuration
    {
      provide: APP_GUARD,
      useClass: ApiKeyOrJwtGuard, // Default authentication guard applied globally
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard, // Default authorization guard applied globally
    },
    // Global interceptors (registration order = execution order): Tenant → User → Rights.
    {
      provide: APP_INTERCEPTOR,
      scope: Scope.REQUEST,
      useClass: TenantValidationInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      scope: Scope.REQUEST,
      useClass: UserValidationInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      scope: Scope.REQUEST,
      useClass: RightsEnforcementInterceptor,
    },
  ],
  exports: [
    // Export guards for potential use in other modules
    ApiKeyAuthGuard,
    JwtAuthGuard,
    ApiKeyOrJwtGuard,
    RolesGuard,
    UpkeyAuthGuard,
    UpkeyGuestAuthGuard,

    // Export strategies for potential use in other modules
    ApiKeyStrategy,
    JwtStrategy,
    TokenRevocationService,
  ],
})
export class AuthModule {}
