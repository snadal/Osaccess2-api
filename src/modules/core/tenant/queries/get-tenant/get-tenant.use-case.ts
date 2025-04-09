import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { Tenant } from '../../entities/tenant.entity';
import { GetTenantDto } from './get-tenant.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetTenantUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
  ) {}

  async execute(getTenantDto: GetTenantDto): Promise<Tenant> {
    try {
      // DTO VALIDATION.

      // REPOSITORY.
      // Retrieve the repository dynamically.
      const tenantRepository: Repository<Tenant> =
        await this.tenantRepositoryService.getRepository(Tenant);

      let tenantList: Tenant[] = [];

      tenantList = await tenantRepository.find();

      if (tenantList && tenantList.length == 0) {
        throw new NotFoundException('Tenant not found on OSAccess database.');
      }

      const tenant = tenantList[0];

      return tenant;
    } catch (error) {
      throw error;
    }
  }
}
