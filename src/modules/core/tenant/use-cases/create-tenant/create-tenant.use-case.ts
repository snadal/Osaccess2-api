import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Tenant } from 'src/modules/core/tenant/entities/tenant.entity';
import { GetTenantUseCase } from 'src/modules/core/tenant/use-cases/get-tenant/get-tenant.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { CreateTenantDto } from './create-tenant.dto';

/**
 * This use case is used to create a tenant.
 * Only used by Root extension, called by OSAdmin Service.
 */

@Injectable({ scope: Scope.REQUEST })
export class CreateTenantUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getTenantUseCase: GetTenantUseCase,
  ) {}

  async execute(
    createTenantDto: CreateTenantDto,
  ): Promise<CommonSingleResponseDto<Tenant>> {
    // INPUT DESTRUCTURING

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
    } = createTenantDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      name,
      subdomain,
      timeZone,
      osaccessServiceUrl,
      osaccessWebUrl,
      omnilockServiceUrl,
      omnilockId,
      omnilockUsername,
      omnilockPassword,
    });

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

    const createdTenantModel = tenantRepository.create(createTenantDto);

    // SAVE MODEL TO DATABASE

    const savedTenant = await RepositoryUtils.save({
      repository: tenantRepository,
      entity: createdTenantModel,
      operation: 'creating',
      logger: this.logger,
    });

    // REMOVE SENSITIVE DATA FROM RESPONSE

    delete savedTenant.omnilockId;
    delete savedTenant.omnilockUsername;
    delete savedTenant.omnilockPassword;
    delete savedTenant.omnilockHotelData;

    // RESPONSE

    return {
      data: savedTenant,
    };
  }
}
