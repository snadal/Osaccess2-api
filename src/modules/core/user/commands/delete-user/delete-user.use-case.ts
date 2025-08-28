import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { DeleteUserDto } from './delete-user.dto';
import { Permission } from 'src/modules/core/permission/entities/permission.entity';
import { Method } from 'src/modules/core/method/entities/method.entity';
import { User } from '../../entities/user.entity';
import { GetUserUseCase } from '../../queries/get-user/get-user.use-case';
import { USER_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class DeleteUserUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly getUserUseCase: GetUserUseCase,
  ) {}

  async execute(deleteUserDto: DeleteUserDto): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id, cascade = true } = deleteUserDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(
          `User ID is required. ${this.request.requestId}`,
        );
      }

      // VALIDATE USER EXISTS AND GET WITH RELATIONS

      const include = [
        USER_ENTITY_INCLUDE_ENUM.CREATED_PERMISSIONS,
        USER_ENTITY_INCLUDE_ENUM.OWN_PERMISSIONS,
        USER_ENTITY_INCLUDE_ENUM.CREATED_METHODS,
      ];

      //VALIDATE USER EXISTS
      const user = await this.getUserUseCase.execute({
        id,
        include,
      });

      // REPOSITORIES

      const userRepository: Repository<User> =
        await this.repositoryService.getRepository(User);

      const permissionRepository: Repository<Permission> =
        await this.repositoryService.getRepository(Permission);

      const methodRepository: Repository<Method> =
        await this.repositoryService.getRepository(Method);

      // SOFT DELETE USER

      user.isActive = false;
      await userRepository.save(user);

      // CASCADE DELETE RELATED ENTITIES

      if (cascade) {
        // Soft delete created permissions
        if (user.createdPermissions?.length > 0) {
          for (const permission of user.createdPermissions) {
            if (permission.isActive) {
              permission.isActive = false;
              await permissionRepository.save(permission);
            }
          }
        }

        // Soft delete own permissions
        if (user.ownPermissions?.length > 0) {
          for (const permission of user.ownPermissions) {
            if (permission.isActive) {
              permission.isActive = false;
              await permissionRepository.save(permission);
            }
          }
        }

        // Soft delete created methods
        if (user.createdMethods?.length > 0) {
          for (const method of user.createdMethods) {
            if (method.isActive) {
              method.isActive = false;
              await methodRepository.save(method);
            }
          }
        }
      }

      // RESPONSE

      return {
        message: `User with id ${id} has been successfully deleted${cascade ? ' along with its related entities' : ''}.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /users', error.message);
      throw error;
    }
  }
}
