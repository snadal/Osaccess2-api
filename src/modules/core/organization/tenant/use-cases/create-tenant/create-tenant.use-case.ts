import { Injectable, Scope } from '@nestjs/common';
import { Tenant } from 'src/modules/core/organization/tenant/entities/tenant.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { assertNoActiveTenantExist } from '../../shared/tenant-singleton.util';
import { CreateTenantDto } from './create-tenant.dto';

/**
 * This use case is used to create a tenant.
 * Only used by Root extension, called by OSAdmin Service.
 */

@Injectable({ scope: Scope.REQUEST })
export class CreateTenantUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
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

    // REPOSITORY

    const tenantRepository: Repository<Tenant> =
      await this.repositoryService.getRepository(Tenant);

    await assertNoActiveTenantExist(tenantRepository);

    // CREATE MODEL

    const createdTenantModel = tenantRepository.create({
      ...createTenantDto,
      isActive: true,
    });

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
