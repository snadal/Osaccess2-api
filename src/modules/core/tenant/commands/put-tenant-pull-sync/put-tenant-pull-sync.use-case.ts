import { Injectable, Scope } from '@nestjs/common';
import { PutTenantPullSyncDto } from './put-tenant-pull-sync.dto';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { Tenant } from '../../entities/tenant.entity';

@Injectable({ scope: Scope.REQUEST })
export class PutTenantPullSyncUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    // private readonly getTenantUseCase: GetTenantUseCase,
    // private readonly getOSAdminTenantUseCase: GetOSAdminTenantUseCase,
  ) {}

  async execute(putTenantPullSyncDto: PutTenantPullSyncDto): Promise<Tenant> {
    try {
      console.log(
        'PutTenantPullSyncUseCase with PutTenantPullSyncDto:',
        putTenantPullSyncDto,
      );

      // Retrieve the tenant from the database.
      let tenant: Tenant = null;
      // tenant = await getTenantUseCase.execute();

      if (!tenant) {
        throw new Error('Error pulling sync tenant: Tenant not found.');
      }

      // Retrieve the tenant from OSAdmin.
      let osAdminTenant: Tenant = null;
      // osAdminTenant = await getOSAdminTenantUseCase.execute({ subdomain: tenant.subdomain });

      if (!osAdminTenant) {
        throw new Error('Error retrieving OSAdmin tenant.');
      }

      // Retrieve the repository dynamically.
      const tenantRepository: Repository<Tenant> =
        await this.tenantRepositoryService.getRepository(Tenant);

      // Overwrite tenant values with osAdminTenant
      const updatedTenant = { ...tenant, ...osAdminTenant };

      // Save the updated tenant
      const savedTenant = await tenantRepository.save(updatedTenant);

      console.log('Tenant updated successfully:', savedTenant);

      return savedTenant;
    } catch (error) {
      throw error;
    }
  }
}
