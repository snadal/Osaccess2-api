import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { DeletePermissionDto } from './delete-permission.dto';
import { Permission } from '../../entities/permission.entity';
import { Method } from 'src/modules/core/method/entities/method.entity';
import { AppLoggerUseCase } from 'src/modules/core/log/app-logger/app-logger.use-case';
import { PERMISSION_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { GetPermissionUseCase } from '../../queries/get-permission/get-permission.use-case';

@Injectable({ scope: Scope.REQUEST })
export class DeletePermissionUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly logger: AppLoggerUseCase,
    private readonly getPermissionUseCase: GetPermissionUseCase,
  ) {}

  async execute(
    deletePermissionDto: DeletePermissionDto,
  ): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id, cascade = true } = deletePermissionDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException('Permission ID is required.');
      }

      // REPOSITORIES

      const permissionRepository: Repository<Permission> =
        await this.tenantRepositoryService.getRepository(Permission);

      // VALIDATE PERMISSION EXISTS

      const permission = await this.getPermissionUseCase.execute({
        id,
        include: [PERMISSION_ENTITY_INCLUDE_ENUM.METHODS],
      });

      if (!permission) {
        throw new NotFoundException(
          `Permission with id ${id} not found or already deleted.`,
        );
      }

      // SOFT DELETE PERMISSION

      permission.isActive = false;
      await permissionRepository.save(permission);

      // CASCADE DELETE RELATED ENTITIES

      if (cascade && permission.methods && permission.methods.length > 0) {
        // Soft delete associated methods
        const methodRepository: Repository<Method> =
          await this.tenantRepositoryService.getRepository(Method);

        for (const method of permission.methods) {
          const methodEntity = await methodRepository.findOne({
            where: { id: method.id, isActive: true },
          });

          if (methodEntity) {
            methodEntity.isActive = false;
            await methodRepository.save(methodEntity);
          }
        }
      }

      // RESPONSE

      return {
        message: `Permission with id ${id} has been successfully deleted${cascade ? ' along with its related entities' : ''}.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /permissions', error.message);
      throw error;
    }
  }
}
