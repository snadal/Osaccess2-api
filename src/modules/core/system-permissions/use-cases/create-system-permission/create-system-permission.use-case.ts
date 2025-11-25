import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { SystemPermission } from '../../entities/system-permission.entity';
import { CreateSystemPermissionDto } from './create-system-permission.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateSystemPermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    createSystemPermissionDto: CreateSystemPermissionDto,
  ): Promise<CommonSingleResponseDto<SystemPermission>> {
    // INPUT DESTRUCTURING

    const { role, ...rest } = createSystemPermissionDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      role,
    });

    // REPOSITORY

    const systemPermissionRepository: Repository<SystemPermission> =
      await this.repositoryService.getRepository(SystemPermission);

    // CONFLICT VALIDATION

    await RepositoryUtils.checkConflictByFieldName({
      repository: systemPermissionRepository,
      value: role,
      fieldName: 'role',
      logger: this.logger,
    });

    // CREATE MODEL

    const createdSystemPermissionModel = systemPermissionRepository.create({
      role,
      ...rest,
    });

    // SAVE NEW MODEL TO DATABASE

    const savedSystemPermission = await RepositoryUtils.save({
      repository: systemPermissionRepository,
      entity: createdSystemPermissionModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE

    return { data: savedSystemPermission };
  }
}

