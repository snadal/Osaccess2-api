import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { SystemPermission } from '../../entities/system-permission.entity';
import { DeleteSystemPermissionDto } from './delete-system-permission.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteSystemPermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteSystemPermissionDto: DeleteSystemPermissionDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING
    const { id } = deleteSystemPermissionDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY
    const systemPermissionRepository: Repository<SystemPermission> =
      await this.repositoryService.getRepository(SystemPermission);

    // FIND EXISTING MODEL
    const existingSystemPermission = await RepositoryUtils.getEntityByFieldName(
      {
        repository: systemPermissionRepository,
        id,
        logger: this.logger,
      },
    );

    // SOFT DELETE MODEL
    if (existingSystemPermission.isActive) {
      existingSystemPermission.isActive = false;
      await RepositoryUtils.save({
        repository: systemPermissionRepository,
        entity: existingSystemPermission,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    // RESPONSE
    return { data: { message: 'SystemPermission deleted successfully' } };
  }
}
