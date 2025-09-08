import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  Inject,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { DeletePermissionDto } from './delete-permission.dto';
import { Permission } from '../../entities/permission.entity';
import { Method } from 'src/modules/core/method/entities/method.entity';
import { PERMISSION_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { GetPermissionUseCase } from '../../queries/get-permission/get-permission.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class DeletePermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerUseCase,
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
        throw new BadRequestException(
          `Permission ID is required. ${this.request.requestId}`,
        );
      }

      // REPOSITORIES

      const permissionRepository: Repository<Permission> =
        await this.repositoryService.getRepository(Permission);

      // VALIDATE PERMISSION EXISTS

      const permission = await this.getPermissionUseCase.execute({
        id,
        include: [PERMISSION_ENTITY_INCLUDE_ENUM.METHODS],
      });

      if (!permission) {
        throw new NotFoundException(
          `Permission with id ${id} not found or already deleted. ${this.request.requestId}`,
        );
      }

      // SOFT DELETE PERMISSION

      permission.isActive = false;
      await permissionRepository.save(permission);

      // CASCADE DELETE RELATED ENTITIES

      if (cascade && permission.methods && permission.methods.length > 0) {
        // Soft delete associated methods
        const methodRepository: Repository<Method> =
          await this.repositoryService.getRepository(Method);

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
