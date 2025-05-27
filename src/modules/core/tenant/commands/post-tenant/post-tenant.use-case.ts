import {
  BadRequestException,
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
      // INPUT DESTRUCTURE

      const { name, subdomain, masterUserEmail, masterUserPassword } =
        postTenantDto;

      // INPUT VALIDATION

      if (!name || !subdomain || !masterUserEmail || !masterUserPassword) {
        throw new BadRequestException(
          'Missing required fields: name, subdomain, masterUserEmail, masterUserPassword.',
        );
      }

      // CONFLICT VALIDATION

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

      // REPOSITORY

      const tenantRepository: Repository<Tenant> =
        await this.tenantRepositoryService.getRepository(Tenant);

      // CREATE MODEL

      const createdTenantModel = tenantRepository.create(postTenantDto);

      // SAVE MODEL TO DATABASE

      const savedTenant = await tenantRepository.save(createdTenantModel);

      // RESPONSE.

      return savedTenant;
    } catch (error) {
      throw error;
    }
  }
}
