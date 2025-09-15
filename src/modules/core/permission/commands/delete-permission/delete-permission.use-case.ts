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
import { PERMISSION_ENTITY_INCLUDE_ENUM } from 'src/lib/constants/enum.constant';
import { GetPermissionUseCase } from '../../queries/get-permission/get-permission.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class DeletePermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getPermissionUseCase: GetPermissionUseCase,
  ) {}

  async execute(
    deletePermissionDto: DeletePermissionDto,
  ): Promise<{ message: string }> {
    try {
      // INPUT DESTRUCTURE

      const { id } = deletePermissionDto;

      // INPUT VALIDATION

      if (!id) {
        throw new BadRequestException(`Permission ID is required. `);
      }

      // REPOSITORIES

      const permissionRepository: Repository<Permission> =
        await this.repositoryService.getRepository(Permission);

      // VALIDATE PERMISSION EXISTS

      const response = await this.getPermissionUseCase.execute({
        id,
        include: [PERMISSION_ENTITY_INCLUDE_ENUM.METHODS],
      });

      const permission = response.data;

      if (!permission) {
        throw new NotFoundException(
          `Permission with id ${id} not found or already deleted. `,
        );
      }

      // SOFT DELETE PERMISSION

      permission.isActive = false;
      await permissionRepository.save(permission);

      // RESPONSE

      return {
        message: `Permission with id ${id} has been successfully deleted.`,
      };
    } catch (error) {
      this.logger.warn('DELETE /permissions', error.message);
      throw error;
    }
  }
}
