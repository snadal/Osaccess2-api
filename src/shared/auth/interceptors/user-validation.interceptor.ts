import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  Scope,
  UnauthorizedException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { Repository } from 'typeorm';

/**
 * User Validation Interceptor
 *
 * Runs after authentication guards (token already validated by Passport).
 * Fetches full user data from the tenant DB and updates request.user.
 *
 * Only validates JWT users; API Key users are already validated in
 * ApiKeyStrategy with a real DB lookup per request.
 *
 * CACHING
 * -------
 * Each tenant+user pair is cached for USER_CACHE_TTL_MS (30 s) to avoid
 * one DB round-trip per request.  The cache is a static Map shared across
 * all request-scoped instances of this class (i.e. per Node.js process).
 * Cache key: `${tenantId}:${userId}` to prevent cross-tenant data leaks.
 *
 * The trade-off: a deactivated user can still be served up to 30 s after
 * the change. Acceptable for most hotel extension workflows; lower the TTL
 * if stricter revocation is needed.
 */
@Injectable({ scope: Scope.REQUEST })
export class UserValidationInterceptor implements NestInterceptor {
  private static readonly USER_CACHE_TTL_MS = 30_000;

  /** tenantId:userId → { user, expiresAt } */
  private static readonly cache = new Map<
    string,
    { user: any; expiresAt: number }
  >();

  constructor(private readonly repositoryService: RepositoryService) {}

  /** Remove all entries whose TTL has elapsed. Called after each cache write. */
  private static pruneCache(now: number): void {
    for (const [key, entry] of UserValidationInterceptor.cache) {
      if (entry.expiresAt <= now) {
        UserValidationInterceptor.cache.delete(key);
      }
    }
  }

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();
    const userPayload = request.user;

    // Only enrich JWT-authenticated requests
    if (!userPayload?.id || userPayload.authType !== 'jwt') {
      return next.handle();
    }

    const tenantId: string =
      request.headers?.['x-tenant-id'] ?? request.query?.tenantId ?? '';
    const cacheKey = `${tenantId}:${userPayload.id}`;
    const now = Date.now();

    // ── Cache hit ──────────────────────────────────────────────────────────
    const cached = UserValidationInterceptor.cache.get(cacheKey);
    if (cached && cached.expiresAt > now) {
      request.user = { ...userPayload, ...cached.user, authType: 'jwt' };
      return next.handle();
    }

    // ── Cache miss: query DB ───────────────────────────────────────────────
    try {
      const userRepository: Repository<User> =
        await this.repositoryService.getRepository(User);

      const queryBuilder = userRepository.createQueryBuilder('user');
      queryBuilder
        .leftJoinAndSelect('user.role', 'role')
        .where('user.id = :id', { id: userPayload.id });

      const user = await RepositoryUtils.getEntityByQueryBuilder<User>({
        queryBuilder,
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      if (!user.isActive) {
        throw new UnauthorizedException('User account is inactive');
      }

      // Populate cache
      UserValidationInterceptor.cache.set(cacheKey, {
        user,
        expiresAt: now + UserValidationInterceptor.USER_CACHE_TTL_MS,
      });

      // Prune entries that have already expired (keep cache bounded)
      UserValidationInterceptor.pruneCache(now);

      request.user = { ...userPayload, ...user, authType: 'jwt' };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        // Invalidate cache on auth failures so revoked users aren't re-served
        UserValidationInterceptor.cache.delete(cacheKey);
        throw error;
      }
      throw new UnauthorizedException(
        `Invalid token or user not found: ${error.message}`,
      );
    }

    return next.handle();
  }
}
