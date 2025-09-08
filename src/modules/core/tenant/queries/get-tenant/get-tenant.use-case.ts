import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Tenant } from '../../entities/tenant.entity';
import { GetTenantDto } from './get-tenant.dto';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class GetTenantUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  async execute(getTenantDto: GetTenantDto): Promise<Tenant> {
    try {
      // INPUT DESTRUCTURE

      // INPUT VALIDATION

      // REPOSITORY

      const tenantRepository: Repository<Tenant> =
        await this.repositoryService.getRepository(Tenant);

      // QUERY BUILDER

      const queryBuilder = tenantRepository.createQueryBuilder('Tenant');

      // FILTERS

      // QUERY EXECUTION

      const tenant: Tenant | null = await queryBuilder.getOne();

      if (!tenant) {
        throw new NotFoundException(
          `Tenant not found on OSAccess database. ${this.request.requestId}`,
        );
      }

      // RESPONSE

      return tenant;
    } catch (error) {
      throw error;
    }
  }
}
