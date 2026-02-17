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

    const { id, code, includeDeleted, fields, includeRelations } =
      getPermissionDto;

    // INPUT VALIDATION

    if (!id && (!code || String(code).trim().length === 0)) {
      throw new BadRequestException(`Either 'id' or 'code' is required.`);
    }

    // REPOSITORY

    const permissionRepository: Repository<Permission> =
      await this.repositoryService.getRepository(Permission);

    const normalizedCode = code ? String(code).trim().toUpperCase() : undefined;

    // BUILD QUERY

    const queryBuilder = permissionRepository.createQueryBuilder('permission');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('permission.id = :id', { id });
    } else {
      queryBuilder.where('TRIM(UPPER(permission.code)) = :code', {
        code: normalizedCode,
      });
    }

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
      if (id) {
        throw new NotFoundException(
          `Permission with ID ${id} not found. Please provide a valid identifier.`,
        );
      }
      throw new NotFoundException(
        `Permission with code '${normalizedCode}' not found. Please provide a valid reservation code.`,
      );
    }

    // RESPONSE

    return { data: permission };
  }
}
