import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Permission } from '../../entities/permission.entity';
import { DeletePermissionDto } from './delete-permission.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeletePermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deletePermissionDto: DeletePermissionDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deletePermissionDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const permissionRepository: Repository<Permission> =
      await this.repositoryService.getRepository(Permission);

    // FIND EXISTING MODEL (only active permissions)

    const existingPermission = await permissionRepository.findOne({
      where: { id, isActive: true },
    });

    if (!existingPermission) {
      throw new NotFoundException(`Permission with id ${id} not found.`);
    }

    // SOFT DELETE MODEL

    existingPermission.isActive = false;
    existingPermission.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: permissionRepository,
      entity: existingPermission,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE

    return { data: { message: 'Permission deleted successfully' } };
  }
}
