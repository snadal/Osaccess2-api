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
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class PostTenantUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: any,
    private readonly logger: ConsoleLoggerUseCase,
    private readonly repositoryService: RepositoryService,
    private readonly getTenantUseCase: GetTenantUseCase,
  ) {}
  async execute(postTenantDto: PostTenantDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const {
        // MAIN PROPERTIES

        name = null,
        subdomain = null,
        timeZone = null,

        // OMNILOCK

        omnilockServiceUrl = null,
        omnilockId = null,
        omnilockUsername = null,
        omnilockPassword = null,
        omnilockHotelData = null,

        // LOCAL LOG SERVICE
        //useLocalLogService = true,

        // EXTERNAL LOG SERVICE
        //useExternalLogService = false,
        //externalLogServiceUrl = null,

        // SETTINGS
        //preferredLanguage = LANG_ENUM.EN, // No se valida.
        //infrastructureCodeDigitsForRoomSpaces = 4, // No se valida.
      } = postTenantDto;

      // INPUT VALIDATION

      if (!name || !subdomain || !timeZone) {
        throw new BadRequestException(
          `Missing required fields: name, subdomain, timeZone. `,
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

      createdTenantModel.omnilockServiceUrl = omnilockServiceUrl;
      createdTenantModel.omnilockId = omnilockId;
      createdTenantModel.omnilockUsername = omnilockUsername;
      createdTenantModel.omnilockPassword = omnilockPassword;
      createdTenantModel.omnilockHotelData = omnilockHotelDataValidated;

      // SAVE MODEL TO DATABASE

      const savedTenant = await tenantRepository.save(createdTenantModel);

      // RESPONSE

      this.logger.info(
        'Successfully created tenant',
        JSON.stringify({
          tenant: savedTenant,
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
