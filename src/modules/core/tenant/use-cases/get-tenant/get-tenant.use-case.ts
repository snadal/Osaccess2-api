import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Tenant } from '../../entities/tenant.entity';
import { GetTenantDto } from './get-tenant.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetTenantUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getTenantDto: GetTenantDto,
  ): Promise<CommonSingleResponseDto<Tenant>> {
    // INPUT DESTRUCTURING

    const { fields, includeSensitiveData } = getTenantDto;

    // INPUT VALIDATION

    // ROLE VALIDATION

    /* if (includeSensitiveData) {
      const user = this.request.user;
      if (user.role !== USER_ENTITY_ROLE_ENUM.ADMIN) {
        throw new ForbiddenException(
          'You are not authorized to access this resource.',
        );
      }
    } */

    // REPOSITORY

    const tenantRepository: Repository<Tenant> =
      await this.repositoryService.getRepository(Tenant);

    // BUILD QUERY

    const queryBuilder = tenantRepository.createQueryBuilder('tenant');

    // WHERE CONDITIONS

    // No specific where conditions - get the single tenant

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'tenant',
      includeDeleted: false, // Tenant is always active
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: tenantRepository,
      alias: 'tenant',
      fields,
    });

    // INCLUDE SENSITIVE FIELDS

    if (includeSensitiveData) {
      const sensitiveFields = [
        'omnilockId',
        'omnilockUsername',
        'omnilockPassword',
        'omnilockHotelData',
        'cardEncoderSectors',
      ]; // Define per entity
      RepositoryUtils.applySensitiveFields({
        queryBuilder,
        repository: tenantRepository,
        alias: 'tenant',
        sensitiveFields,
      });
    }

    // QUERY EXECUTION

    const tenant = await RepositoryUtils.getEntityByQueryBuilder<Tenant>({
      queryBuilder,
      logger: this.logger,
    });

    if (!tenant) {
      throw new NotFoundException(
        `Tenant not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE

    return {
      data: tenant,
    };
  }
}
