import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { Tenant } from '../../entities/tenant.entity';
import { PutTenantDto } from './put-tenant.dto';
import { GetTenantUseCase } from '../../queries/get-tenant/get-tenant.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { GetOmnilockClientHotelInfoUseCase } from 'src/modules/services/omnilock/client/queries/get-omnilock-client-hotel-info/get-omnilock-client-hotel-info.use-case';
import { ScienerTTLockHotel } from 'src/lib/sciener/tt-lock/scienet-tt-lock-hotel-data.utils';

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
    private readonly logger: ConsoleLoggerUseCase,
    private readonly getOmnilockClientHotelInfoUseCase: GetOmnilockClientHotelInfoUseCase,
  ) {}

  async execute(putTenantDto: PutTenantDto): Promise<{ data: Tenant }> {
    try {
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

      // OMNILOCK HOTEL DATA UPDATE
      let omnilockHotelData = null;
      if (omnilockId && omnilockUsername && omnilockPassword) {
        try {
          const omnilockHotelInfo =
            await this.getOmnilockClientHotelInfoUseCase.execute({});

          const hotel = ScienerTTLockHotel;
          omnilockHotelData = hotel.newInstanceByHotelInfo(omnilockHotelInfo);
        } catch (error) {
          this.logger.error('Error getting Omnilock hotel data', error);
        }
      }

      // UPDATE
      const updatedTenant = await tenantRepository.save({
        ...existingTenant,
        ...updateData,
        ...(omnilockHotelData && { omnilockHotelData }),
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
    } catch (error) {
      throw error;
    }
  }
}
