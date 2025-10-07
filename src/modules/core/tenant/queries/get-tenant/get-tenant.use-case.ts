import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/repository/repository.service';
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

      const { fields, includeSensitiveData } = getTenantDto;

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

      // FOR ADMIN/INTERNAL ACCESS

      if (includeSensitiveData) {
        queryBuilder.select('Tenant');
        // Check that the fields exist in the entity before adding to select
        const hiddenFields = [
          'omnilockId',
          'omnilockUsername',
          'omnilockPassword',
          'omnilockHotelData',
        ];
        const entityFields = Object.keys(
          tenantRepository.metadata.propertiesMap,
        );

        const missingFields = hiddenFields.filter(
          field => !entityFields.includes(field),
        );
        if (missingFields.length > 0) {
          throw new Error(
            `The following sensitive fields do not exist in the Tenant entity: ${missingFields.join(', ')}`,
          );
        }

        const validHiddenFields = hiddenFields.map(field => `Tenant.${field}`);

        if (validHiddenFields.length > 0) {
          queryBuilder.addSelect(validHiddenFields);
        }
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
