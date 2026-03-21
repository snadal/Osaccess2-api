import {
  BadRequestException,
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

import { UpdateTenantDto } from './update-tenant.dto';

/**
 * This use case is used to update an existing tenant.
 * It validates the tenant exists and updates the provided fields.
 */

@Injectable({ scope: Scope.REQUEST })
export class UpdateTenantUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly getTenantUseCase: GetTenantUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    updateTenantDto: UpdateTenantDto,
  ): Promise<CommonSingleResponseDto<Tenant>> {
    // INPUT DESTRUCTURING

    const { id, ...updateData } = updateTenantDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING TENANT

    let _existingTenant: Tenant;
    try {
      const response = await this.getTenantUseCase.execute({});
      _existingTenant = response.data;
    } catch (error) {
      this.logger.warn('PUT /tenant', error.message);
      throw new NotFoundException(`Tenant with ID ${id} not found.`);
    }

    // VALIDATE OMNILOCK CREDENTIALS IF PROVIDED

    const { omnilockId, omnilockUsername, omnilockPassword } = updateData;
    if (omnilockId !== undefined) {
      if (!omnilockUsername || !omnilockPassword) {
        throw new BadRequestException(
          `Missing required fields: omnilockUsername, omnilockPassword for omnilockId ${omnilockId}.`,
        );
      }
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    if (Object.keys(updateData).length === 0) {
      throw new BadRequestException(`No data was provided for updating.`);
    }

    // REPOSITORY

    const tenantRepository: Repository<Tenant> =
      await this.repositoryService.getRepository(Tenant);

    // UPDATE

    await RepositoryUtils.update({
      repository: tenantRepository,
      criteria: id,
      partialEntity: updateData,
      operation: 'updating',
      logger: this.logger,
    });

    // GET UPDATED TENANT
    const updatedTenantResponse = await this.getTenantUseCase.execute({});
    const updatedTenant = updatedTenantResponse.data;

    // REMOVE SENSITIVE DATA FROM RESPONSE

    delete updatedTenant.omnilockId;
    delete updatedTenant.omnilockUsername;
    delete updatedTenant.omnilockPassword;
    delete updatedTenant.omnilockHotelData;

    // RESPONSE

    return { data: updatedTenant };
  }
}
