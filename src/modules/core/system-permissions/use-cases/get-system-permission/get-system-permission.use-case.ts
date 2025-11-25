import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { SystemPermission } from '../../entities/system-permission.entity';
import { GetSystemPermissionDto } from './get-system-permission.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetSystemPermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getSystemPermissionDto: GetSystemPermissionDto,
  ): Promise<CommonSingleResponseDto<SystemPermission>> {
    // INPUT DESTRUCTURING

    const { id, role, includeDeleted } = getSystemPermissionDto;

    // INPUT VALIDATION

    // At least one of id or role must be provided
    if (!id && !role) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or role.',
      );
    }

    // REPOSITORY

    const systemPermissionRepository: Repository<SystemPermission> =
      await this.repositoryService.getRepository(SystemPermission);

    // BUILD QUERY

    const queryBuilder =
      systemPermissionRepository.createQueryBuilder('systemPermission');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('systemPermission.id = :id', { id });
    } else if (role) {
      queryBuilder.where('systemPermission.role = :role', { role });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'systemPermission',
      includeDeleted,
    });

    // QUERY EXECUTION

    const systemPermission =
      await RepositoryUtils.getEntityByQueryBuilder<SystemPermission>({
        queryBuilder,
        logger: this.logger,
      });

    if (!systemPermission) {
      const identifier = id ? `ID ${id}` : `role ${role}`;
      throw new NotFoundException(
        `SystemPermission with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE
    return { data: systemPermission };
  }
}

