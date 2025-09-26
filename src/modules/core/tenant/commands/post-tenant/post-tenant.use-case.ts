import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Tenant } from '../../entities/tenant.entity';
import { PostTenantDto } from './post-tenant.dto';
import { GetTenantUseCase } from '../../queries/get-tenant/get-tenant.use-case';
import { PostTenantSeedUseCase } from '../post-tenant-seed/post-tenant-seed.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';
import { GetOmnilockClientHotelInfoUseCase } from 'src/modules/integration/omnilock/client/queries/get-omnilock-client-hotel-info/get-omnilock-client-hotel-info.use-case';
import { TimeZone } from 'src/lib/constants/time-zones.constant';
import { LANG_ENUM } from 'src/lib/constants/enum.constant';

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
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getTenantUseCase: GetTenantUseCase,
    private readonly postTenantSeedUseCase: PostTenantSeedUseCase,
    private readonly getOmnilockClientHotelInfoUseCase: GetOmnilockClientHotelInfoUseCase,
  ) {}
  async execute(postTenantDto: PostTenantDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const {
        // MAIN PROPERTIES

        name = null,
        subdomain = null,

        // SETTINGS

        timeZone = TimeZone.EUROPE_MADRID,
        //preferredLanguage = LANG_ENUM.EN, // No se valida.
        //infrastructureCodeDigitsForRoomSpaces = 4, // No se valida.

        // OMNILOCK

        omnilockId = null,
        omnilockUsername = null,
        omnilockPassword = null,
        omnilockHotelData = null,
      } = postTenantDto;

      // INPUT VALIDATION

      if (!name || !subdomain || !timeZone) {
        throw new BadRequestException(
          `Missing required fields: name, subdomain, timeZone. `,
        );
      }

      if (omnilockId) {
        if (!omnilockUsername || !omnilockPassword) {
          throw new BadRequestException(
            `Missing required fields: omnilockUsername, omnilockPassword for omnilockId ${omnilockId}.`,
          );
        }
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

      // OMNILOCK ADMIN CREDENTIALS FOR CLIENT

      let omnilockHotelDataValidated: string = null;

      if (omnilockHotelData) {
        omnilockHotelDataValidated = omnilockHotelData;
      } else {
        /* // Get next omnilockId from API Omnilock.
        const omnilockClientHotelInfo =
          await this.getOmnilockClientHotelInfoUseCase.execute({});
        omnilockHotelDataValidated = omnilockClientHotelInfo.data;
        omnilockHotelDataValidated = null; */
      }

      createdTenantModel.omnilockId = omnilockId;
      createdTenantModel.omnilockUsername = omnilockUsername;
      createdTenantModel.omnilockPassword = omnilockPassword;
      createdTenantModel.omnilockHotelData = omnilockHotelDataValidated;

      // SAVE MODEL TO DATABASE

      const savedTenant = await tenantRepository.save(createdTenantModel);

      // LAUNCH SEED

      /* const seedResponse = await this.postTenantSeedUseCase.execute({
        rootUserName: postTenantDto.rootUserName,
        rootUserEmail: postTenantDto.rootUserEmail,
        rootUserPassword: postTenantDto.rootUserPassword,
        adminUserName: postTenantDto.adminUserName,
        adminUserEmail: postTenantDto.adminUserEmail,
        adminUserPassword: postTenantDto.adminUserPassword,
      }); */

      this.logger.info(
        'Successfully created tenant',
        JSON.stringify({
          tenant: savedTenant,
          //seedResponse: seedResponse,
        }),
      );

      // RESPONSE.

      return {
        data: savedTenant,
      };
    } catch (error) {
      throw error;
    }
  }
}
