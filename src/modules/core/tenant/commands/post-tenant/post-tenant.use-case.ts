import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Tenant } from '../../entities/tenant.entity';
import { PostTenantDto } from './post-tenant.dto';
import { GetTenantUseCase } from '../../queries/get-tenant/get-tenant.use-case';
import { PostTenantSeedUseCase } from '../post-tenant-seed/post-tenant-seed.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

/**
 * This use case is used to create a new tenant from DOSAdminService.
 * It is a public endpoint.
 * In Future, it will be used to create the first user of the tenant.
 * Also launch the seed.
 */

@Injectable({ scope: Scope.REQUEST })
export class PostTenantUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly getTenantUseCase: GetTenantUseCase,
    private readonly postTenantSeedUseCase: PostTenantSeedUseCase,
    private readonly logger: ConsoleLoggerUseCase,
  ) {}
  async execute(postTenantDto: PostTenantDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const {
        name,
        subdomain,
        masterUserName,
        masterUserEmail,
        masterUserPassword,
        adminUserEmail,
        adminUserPassword,
        adminUserName,
        timeZone,
      } = postTenantDto;

      // INPUT VALIDATION

      if (!name || !subdomain) {
        throw new BadRequestException(
          `Missing required fields: name, subdomain. ${this.request.requestId}`,
        );
      }

      if (!masterUserName || !masterUserEmail || !masterUserPassword) {
        throw new BadRequestException(
          `Missing required fields: masterUserName, masterUserEmail, masterUserPassword. ${this.request.requestId}`,
        );
      }

      if (!adminUserName || !adminUserEmail || !adminUserPassword) {
        throw new BadRequestException(
          `Missing required fields: adminUserName, adminUserEmail, adminUserPassword. ${this.request.requestId}`,
        );
      }

      if (!timeZone) {
        throw new BadRequestException(
          `Missing required fields: timeZone. ${this.request.requestId}`,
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
        throw new ConflictException(
          `Tenant already exist.  ${this.request.requestId} `,
        );
      }

      // REPOSITORY

      const tenantRepository: Repository<Tenant> =
        await this.repositoryService.getRepository(Tenant);

      // CREATE MODEL

      const createdTenantModel = tenantRepository.create(postTenantDto);

      // SAVE MODEL TO DATABASE

      const savedTenant = await tenantRepository.save(createdTenantModel);

      // LAUNCH SEED.

      const seedResponse = await this.postTenantSeedUseCase.execute({
        masterUserName: postTenantDto.masterUserName,
        masterUserEmail: postTenantDto.masterUserEmail,
        masterUserPassword: postTenantDto.masterUserPassword,
        adminUserName: postTenantDto.adminUserName,
        adminUserEmail: postTenantDto.adminUserEmail,
        adminUserPassword: postTenantDto.adminUserPassword,
      });

      this.logger.info(
        'Successfully created tenant',
        JSON.stringify({
          tenant: savedTenant,
          seedResponse: seedResponse,
        }),
      );

      // RESPONSE.

      return {
        tenant: savedTenant,
        seedResponse: seedResponse,
      };
    } catch (error) {
      throw error;
    }
  }
}
