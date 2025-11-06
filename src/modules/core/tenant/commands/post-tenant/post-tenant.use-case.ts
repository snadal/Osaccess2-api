import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { PostTenantDto } from 'src/modules/core/tenant/commands/post-tenant/post-tenant.dto';
import { Tenant } from 'src/modules/core/tenant/entities/tenant.entity';
import { GetTenantUseCase } from 'src/modules/core/tenant/queries/get-tenant/get-tenant.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

/**
 * This use case is used to create a tenant.
 * Only used by Root extension, called by OSAdmin Service.
 */

@Injectable({ scope: Scope.REQUEST })
export class PostTenantUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getTenantUseCase: GetTenantUseCase,
  ) {}
  async execute(
    postTenantDto: PostTenantDto,
  ): Promise<CommonSingleResponseDto<Tenant>> {
    // INPUT DESTRUCTURE

    const {
      // MAIN PROPERTIES

      name,
      subdomain,
      timeZone,

      // OSACCESS

      osaccessServiceUrl,
      osaccessWebUrl,

      // OMNILOCK

      omnilockServiceUrl,
      omnilockId,
      omnilockUsername,
      omnilockPassword,
    } = postTenantDto;

    // INPUT VALIDATION

    if (!name || !subdomain || !timeZone) {
      throw new BadRequestException(
        `Missing required fields: name, subdomain, timeZone. `,
      );
    }
    if (!osaccessServiceUrl || !osaccessWebUrl) {
      throw new BadRequestException(
        `Missing required fields: osaccessServiceUrl, osaccessWebUrl.`,
      );
    }
    if (
      !omnilockServiceUrl ||
      !omnilockId ||
      !omnilockUsername ||
      !omnilockPassword
    ) {
      throw new BadRequestException(
        `Missing required fields: omnilockServiceUrl, omnilockId, omnilockUsername, omnilockPassword.`,
      );
    }

    // CONFLICT VALIDATION

    let tenant: Tenant = null;

    try {
      const response = await this.getTenantUseCase.execute({});
      tenant = response.data;
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        throw error;
      }
    }
    if (tenant) {
      throw new ConflictException(`Tenant already exist.`);
    }

    // REPOSITORY

    const tenantRepository: Repository<Tenant> =
      await this.repositoryService.getRepository(Tenant);

    // CREATE MODEL

    const createdTenantModel = tenantRepository.create(postTenantDto);

    // SAVE MODEL TO DATABASE

    const savedTenant = await tenantRepository.save(createdTenantModel);

    // RESPONSE

    return {
      data: savedTenant,
    };
  }
}
