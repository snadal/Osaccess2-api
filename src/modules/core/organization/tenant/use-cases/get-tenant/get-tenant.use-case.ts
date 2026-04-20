import { Injectable, NotFoundException, Scope } from '@nestjs/common';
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
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getTenantDto: GetTenantDto,
  ): Promise<CommonSingleResponseDto<Tenant>> {
    // INPUT DESTRUCTURING

    const { fields, includeSensitiveData } = getTenantDto;

    // INPUT VALIDATION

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
