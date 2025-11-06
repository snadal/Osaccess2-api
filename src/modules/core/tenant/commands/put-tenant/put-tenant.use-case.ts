import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { PutTenantDto } from 'src/modules/core/tenant/commands/put-tenant/put-tenant.dto';
import { Tenant } from 'src/modules/core/tenant/entities/tenant.entity';
import { GetTenantUseCase } from 'src/modules/core/tenant/queries/get-tenant/get-tenant.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

/**
 * This use case is used to update an existing tenant.
 * It validates the tenant exists and updates the provided fields.
 */

@Injectable({ scope: Scope.REQUEST })
export class PutTenantUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly repositoryService: RepositoryService,
    private readonly getTenantUseCase: GetTenantUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    putTenantDto: PutTenantDto,
  ): Promise<CommonSingleResponseDto<Tenant>> {
    // INPUT DESTRUCTURE
    const { id, ...updateData } = putTenantDto;

    // INPUT VALIDATION
    if (!id) {
      throw new BadRequestException(
        `No identifier was provided. Please provide id.`,
      );
    }

    // GET EXISTING TENANT
    let existingTenant: Tenant;
    try {
      const response = await this.getTenantUseCase.execute({});
      existingTenant = response.data;
    } catch (error) {
      this.logger.warn('PUT /tenant', error.message);
      throw new NotFoundException(`Tenant with ID ${id} not found.`);
    }

    // CHECK THAT THERE IS DATA TO UPDATE
    if (Object.keys(updateData).length === 0) {
      throw new BadRequestException(`No data was provided for updating.`);
    }

    // VALIDATE OMNILOCK CREDENTIALS IF PROVIDED
    const { omnilockId, omnilockUsername, omnilockPassword } = updateData;
    if (omnilockId) {
      if (!omnilockUsername || !omnilockPassword) {
        throw new BadRequestException(
          `Missing required fields: omnilockUsername, omnilockPassword for omnilockId ${omnilockId}. ${this.request.requestId}`,
        );
      }
    }

    // REPOSITORY
    const tenantRepository: Repository<Tenant> =
      await this.repositoryService.getRepository(Tenant);

    // UPDATE
    const updatedTenant = await tenantRepository.save({
      ...existingTenant,
      ...updateData,
    } as Tenant);

    this.logger.info(
      'Successfully updated tenant',
      JSON.stringify({
        tenantId: id,
        updatedFields: updateData,
        updatedTenant: updatedTenant,
      }),
    );

    // RESPONSE
    return { data: updatedTenant };
  }
}
