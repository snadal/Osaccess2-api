import {
  ConflictException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { TenantRepositoryService } from 'src/modules/core/tenant/repository/tenant-repository.service';
import { Tenant } from '../../entities/tenant.entity';
import { PostTenantDto } from './post-tenant.dto';
import { GetTenantUseCase } from '../../queries/get-tenant/get-tenant.use-case';

@Injectable({ scope: Scope.REQUEST })
export class PostTenantUseCase {
  constructor(
    private readonly tenantRepositoryService: TenantRepositoryService,
    private readonly getTenantUseCase: GetTenantUseCase,
  ) {}
  async execute(postTenantDto: PostTenantDto): Promise<Tenant> {
    try {
      // DTO VALIDATION.

      // console.log('PostTenantUseCase with PostTenantDto:', postTenantDto);

      // Get existing tenant in this db. If exist, trhow conflict error.
      let tenant: Tenant = null;

      try {
        tenant = await this.getTenantUseCase.execute({});
      } catch (error) {
        if (!(error instanceof NotFoundException)) {
          throw error;
        }
      }

      if (tenant) {
        throw new ConflictException('Tenant already exist.');
      }

      // REPOSITORY.

      // Retrieve the repository dynamically.
      const tenantRepository: Repository<Tenant> =
        await this.tenantRepositoryService.getRepository(Tenant);

      // Create the new Tenant.
      const createdTenant = tenantRepository.create(postTenantDto);

      // Save the new Tenant.
      const savedTenant = await tenantRepository.save(createdTenant);

      // RESPONSE.

      // Return the saved Tenant.
      return savedTenant;
    } catch (error) {
      throw error;
    }
  }
}
