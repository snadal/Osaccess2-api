import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ContextIdFactory, ModuleRef } from '@nestjs/core';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';

/**
 * API Key validation strategy
 *
 * Validates the incoming x-api-key header against the User.apiKey column in
 * the tenant database.  The column is declared with `select: false` so we
 * must explicitly select it; the rest of the user data is returned for use
 * downstream (UserValidationInterceptor, controllers, etc.).
 *
 * Uses ContextIdFactory + ModuleRef to resolve the REQUEST-scoped
 * RepositoryService from this singleton strategy without a scope mismatch.
 */
@Injectable()
export class ApiKeyStrategy {
  constructor(private readonly moduleRef: ModuleRef) {}

  async validate(req: any): Promise<Partial<User> & { authType: string }> {
    // Extract from header only — query params are logged by proxies and browsers
    const apiKey = req.headers['x-api-key'] as string | undefined;

    if (!apiKey) {
      throw new UnauthorizedException('API Key is required');
    }

    // Resolve the request-scoped RepositoryService for this specific request
    const contextId = ContextIdFactory.getByRequest(req);
    const repositoryService = await this.moduleRef.resolve(
      RepositoryService,
      contextId,
      { strict: false },
    );

    const userRepository = await repositoryService.getRepository(User);

    // apiKey column has select:false — must addSelect to include it
    const user = await userRepository
      .createQueryBuilder('user')
      .addSelect('user.apiKey')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.apiKey = :apiKey', { apiKey })
      .andWhere('user.isActive = :isActive', { isActive: true })
      .getOne();

    if (!user) {
      throw new UnauthorizedException('Invalid API Key');
    }

    // Return user without the raw apiKey value downstream
    const { apiKey: _omit, ...safeUser } = user as any;
    return { ...safeUser, authType: 'apikey' };
  }
}
