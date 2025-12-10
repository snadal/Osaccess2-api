import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Role } from '../../entities/roles.entity';
import { CreateRoleDto } from './create-role.dto';

@Injectable({ scope: Scope.REQUEST })
export class createRoleUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    createRoleDto: CreateRoleDto,
  ): Promise<CommonSingleResponseDto<Role>> {
    // INPUT DESTRUCTURING

    const { name, ...rest } = createRoleDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      name,
    });

    // REPOSITORY

    const roleRepository: Repository<Role> =
      await this.repositoryService.getRepository(Role);

    // CONFLICT VALIDATION

    await RepositoryUtils.checkConflictByFieldName({
      repository: roleRepository,
      value: name,
      fieldName: 'name',
      logger: this.logger,
    });

    // CREATE MODEL

    const createdRoleModel = roleRepository.create({
      name,
      ...rest,
    });

    // SAVE NEW MODEL TO DATABASE

    const savedRole = await RepositoryUtils.save({
      repository: roleRepository,
      entity: createdRoleModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE

    return { data: savedRole };
  }
}
