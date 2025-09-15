import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Tenant } from '../../entities/tenant.entity';
import { GetTenantDto } from './get-tenant.dto';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';

@Injectable({ scope: Scope.REQUEST })
export class GetTenantUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(getTenantDto: GetTenantDto): Promise<{ data: Tenant }> {
    try {
      // INPUT DESTRUCTURE

      const { fields, isForRequest } = getTenantDto;

      // INPUT VALIDATION

      // REPOSITORY

      const tenantRepository: Repository<Tenant> =
        await this.repositoryService.getRepository(Tenant);

      // QUERY BUILDER

      const queryBuilder = tenantRepository.createQueryBuilder('Tenant');

      // FILTERS

      // FIELDS

      if (fields?.length) {
        const selectedFields = fields.map(field => `Tenant.${field}`);
        queryBuilder.select(selectedFields);

        if (!selectedFields.includes('Tenant.id')) {
          queryBuilder.addSelect('Tenant.id');
        }
      } else {
        queryBuilder.select('Tenant');
      }

      // FOR REQUEST

      if (isForRequest) {
        queryBuilder.select('Tenant');
        // Include hidden fields for request context
        queryBuilder.addSelect([
          'Tenant.masterUserEmail',
          'Tenant.masterUserPassword',
          'Tenant.apiKey',
          'Tenant.omnilockId',
          'Tenant.omnilockUsername',
          'Tenant.omnilockPassword',
          'Tenant.omnilockHotelData',
        ]);
      }

      // QUERY EXECUTION

      const tenant: Tenant | null =
        (await queryBuilder.getOne()) as Tenant | null;

      if (!tenant) {
        throw new NotFoundException(`Tenant not found on OSAccess database.`);
      }

      // RESPONSE

      return {
        data: tenant,
      };
    } catch (error) {
      throw error;
    }
  }
}
