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
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Permission } from '../../entities/permission.entity';
import { GetPermissionDto } from './get-permission.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetPermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getPermissionDto: GetPermissionDto,
  ): Promise<CommonSingleResponseDto<Permission>> {
    // INPUT DESTRUCTURING

    const { id, includeDeleted, fields, includeRelations } = getPermissionDto;

    // INPUT VALIDATION

    if (!id) {
      throw new BadRequestException(
        'Missing required fields. Please provide id.',
      );
    }

    // REPOSITORY

    const permissionRepository: Repository<Permission> =
      await this.repositoryService.getRepository(Permission);

    // BUILD QUERY

    const queryBuilder = permissionRepository.createQueryBuilder('permission');

    // WHERE CONDITIONS

    queryBuilder.where('permission.id = :id', { id });

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'permission',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: permissionRepository,
      alias: 'permission',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: permissionRepository,
      alias: 'permission',
      relations: includeRelations,
    });

    // QUERY EXECUTION

    const permission =
      await RepositoryUtils.getEntityByQueryBuilder<Permission>({
        queryBuilder,
        logger: this.logger,
      });

    if (!permission) {
      throw new NotFoundException(
        `Permission with ID ${id} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE

    return { data: permission };
  }
}
