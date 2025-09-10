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
import { GetOmnilockClientHotelInfoUseCase } from 'src/modules/services/omnilock/client/queries/get-omnilock-client-hotel-info/get-omnilock-client-hotel-info.use-case';
import { ScienerTTLockHotel } from 'src/lib/sciener/tt-lock/scienet-tt-lock-hotel-data.utils';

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
    private readonly getOmnilockClientHotelInfoUseCase: GetOmnilockClientHotelInfoUseCase,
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
        omnilockId,
        omnilockUsername,
        omnilockPassword,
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

      if (omnilockId) {
        if (!omnilockUsername || !omnilockPassword) {
          throw new BadRequestException(
            `Missing required fields: omnilockUsername, omnilockPassword for omnilockId ${omnilockId}. ${this.request.requestId}`,
          );
        }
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

      // OMNILOCK ADMIN CREDENTIALS FOR CLIENT

      if (omnilockId && omnilockUsername && omnilockPassword) {
        createdTenantModel.omnilockId = omnilockId;
        createdTenantModel.omnilockUsername = omnilockUsername;
        createdTenantModel.omnilockPassword = omnilockPassword;
      } else {
        // Get next omnilockId from OSAdminService.
        // TODO: Implement this.
        // If no omnilcockUsername, use same subdomain for Omnilock User and generate password (6 numbers).
        // TODO: Implement this.
        // Register new Omnilock User for Client in Omnilock Service.
        // TODO: Implement this.
      }

      // OMNILOCK HOTEL DATA

      let omnilockHotelData = null;
      try {
        const omnilockHotelInfo =
          await this.getOmnilockClientHotelInfoUseCase.execute({});

        const hotel = ScienerTTLockHotel;

        omnilockHotelData = hotel.newInstanceByHotelInfo(omnilockHotelInfo);
      } catch (error) {
        this.logger.error('Error getting Omnilock hotel data', error);
      }

      if (omnilockHotelData) {
        createdTenantModel.omnilockHotelData = omnilockHotelData;
      }

      // SAVE MODEL TO DATABASE

      const savedTenant = await tenantRepository.save(createdTenantModel);

      // LAUNCH SEED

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
        omnilockHotelData: omnilockHotelData,
      };
    } catch (error) {
      throw error;
    }
  }
}
