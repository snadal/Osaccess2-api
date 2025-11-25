import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { GetSystemPermissionUseCase } from 'src/modules/core/system-permissions/use-cases/get-system-permission/get-system-permission.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { SystemPermission } from '../../entities/system-permission.entity';
import { UpdateSystemPermissionDto } from './update-system-permission.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateSystemPermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly getSystemPermissionUseCase: GetSystemPermissionUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    updateSystemPermissionDto: UpdateSystemPermissionDto,
  ): Promise<CommonSingleResponseDto<SystemPermission>> {
    // INPUT DESTRUCTURING

    const { id } = updateSystemPermissionDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING SYSTEM PERMISSION

    let existingSystemPermission: SystemPermission;
    try {
      const response = await this.getSystemPermissionUseCase.execute({ id });
      existingSystemPermission = response.data;
    } catch (error) {
      this.logger.warn('PUT /system-permissions', error.message);
      throw new NotFoundException(`SystemPermission not found.`);
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    const { id: _, ...updateData } = updateSystemPermissionDto;
    if (Object.keys(updateData).length === 0) {
      return {
        data: existingSystemPermission,
      };
    }

    // REPOSITORY

    const systemPermissionRepository: Repository<SystemPermission> =
      await this.repositoryService.getRepository(SystemPermission);

    // UPDATE

    const updatedSystemPermission = await RepositoryUtils.save({
      repository: systemPermissionRepository,
      entity: {
        ...existingSystemPermission,
        ...updateSystemPermissionDto,
      } as SystemPermission,
      operation: 'updating',
      logger: this.logger,
    });

    // RESPONSE

    return {
      data: updatedSystemPermission,
    };
  }
}

