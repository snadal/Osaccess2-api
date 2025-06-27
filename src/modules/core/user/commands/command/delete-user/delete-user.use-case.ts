import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { DeleteUserDto } from './delete-user.dto';
import { Permission } from 'src/modules/core/permission/entities/permission.entity';
import { Method } from 'src/modules/core/method/entities/method.entity';
import { AppLoggerUseCase } from 'src/modules/core/log/app-logger/app-logger.use-case';
import { User } from '../../../entities/user.entity';
import { GetUserUseCase } from '../../../queries/get-user/get-user.use-case';
import { USER_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';

@Injectable({ scope: Scope.REQUEST })
export class DeleteUserUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly logger: AppLoggerUseCase,
    private readonly getUserUseCase: GetUserUseCase,
  ) {}

  async execute(deleteUserDto: DeleteUserDto): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id, cascade = true } = deleteUserDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException('User ID is required.');
      }

      // VALIDATE USER EXISTS AND GET WITH RELATIONS

      const include = [
        USER_ENTITY_INCLUDE_ENUM.CREATED_PERMISSIONS,
        USER_ENTITY_INCLUDE_ENUM.OWN_PERMISSIONS,
        USER_ENTITY_INCLUDE_ENUM.CREATED_METHODS,
      ];

      const user = await this.getUserUseCase.execute({
        id,
        include,
      });

      // REPOSITORIES

      const userRepository: Repository<User> =
        await this.tenantRepositoryService.getRepository(User);

      const permissionRepository: Repository<Permission> =
        await this.tenantRepositoryService.getRepository(Permission);

      const methodRepository: Repository<Method> =
        await this.tenantRepositoryService.getRepository(Method);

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
