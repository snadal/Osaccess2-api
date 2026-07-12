import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Tenant } from '../../entities/tenant.entity';
import { applyActiveTenantFilter } from '../../shared/tenant-singleton.util';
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

    // WHERE CONDITIONS — singleton: one active row per tenant DB

    applyActiveTenantFilter(queryBuilder);
    queryBuilder.orderBy('tenant.id', 'ASC').take(1);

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
        `Tenant singleton record not found. Please ensure a default record exists.`,
      );
    }

    // RESPONSE

    return {
      data: tenant,
    };
  }
}
