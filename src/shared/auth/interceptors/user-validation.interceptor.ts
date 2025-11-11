import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  Scope,
  UnauthorizedException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { User } from 'src/modules/core/users/entities/user.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { Repository } from 'typeorm';

/**
 * User Validation Interceptor
 *
 * This interceptor runs after authentication guards and validates/retrieves
 * the full user data from the database using the ID from the authenticated token.
 *
 * FLOW:
 * 1. Executes after guards (token already validated)
 * 2. Checks if user is authenticated (request.user exists)
 * 3. If authenticated, queries database for full user data
 * 4. Updates request.user with complete user information
 * 5. Throws UnauthorizedException if user not found or inactive
 */
@Injectable({ scope: Scope.REQUEST })
export class UserValidationInterceptor implements NestInterceptor {
  constructor(private readonly repositoryService: RepositoryService) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();
    const userPayload = request.user;

    // Only validate if user is authenticated (skip public endpoints)
    if (userPayload?.id && userPayload.authType === 'jwt') {
      try {
        // Get user repository
        const userRepository: Repository<User> =
          await this.repositoryService.getRepository(User);

        // Build query to get user by ID
        // We don't use applyActiveFilter here because we need to check isActive explicitly
        const queryBuilder = userRepository.createQueryBuilder('user');

        queryBuilder.where('user.id = :id', { id: userPayload.id });

        // Execute query (without isActive filter - we'll check it explicitly)
        const user = await RepositoryUtils.getEntityByQueryBuilder<User>({
          queryBuilder,
        });

        if (!user) {
          throw new UnauthorizedException('User not found');
        }

        // Validate that user is active
        if (!user.isActive) {
          throw new UnauthorizedException('User account is inactive');
        }

        // Update request.user with full user data from database
        request.user = {
          ...userPayload,
          ...user,
          authType: 'jwt',
        };
      } catch (error) {
        if (error instanceof UnauthorizedException) {
          throw error;
        }
        throw new UnauthorizedException(
          `Invalid token or user not found: ${error.message}`,
        );
      }
    }

    // Continue with the request
    return next.handle();
  }
}
