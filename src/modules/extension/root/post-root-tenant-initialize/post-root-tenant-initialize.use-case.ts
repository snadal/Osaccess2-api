import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PostRootTenantInitializeDto } from './post-root-tenant-initialize.dto';
import { PostTenantUseCase } from 'src/modules/core/tenant/commands/post-tenant/post-tenant.use-case';
import { Tenant } from 'src/modules/core/tenant/entities/tenant.entity';
import { GetTenantUseCase } from 'src/modules/core/tenant/queries/get-tenant/get-tenant.use-case';
import { ConsoleLoggerUseCase } from 'src/modules/core/log/console-logger/console-logger.use-case';
import { LANG_ENUM } from 'src/lib/constants/enum.constant';
import { TimeZone } from 'src/lib/constants/time-zones.constant';
import { PostTenantSeedUseCase } from 'src/modules/core/tenant/commands/post-tenant-seed/post-tenant-seed.use-case';
import { PutTenantUseCase } from 'src/modules/core/tenant/commands/put-tenant/put-tenant.use-case';
import { GetOmnilockClientHotelInfoUseCase } from 'src/modules/integration/omnilock/client/queries/get-omnilock-client-hotel-info/get-omnilock-client-hotel-info.use-case';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integration/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { ScienerTTLockHotel } from 'src/lib/sciener/tt-lock/scienet-tt-lock-hotel-data.utils';

@Injectable()
export class PostRootTenantInitializeUseCase {
  constructor(
    private readonly logger: ConsoleLoggerUseCase,
    private readonly getTenantUseCase: GetTenantUseCase,
    private readonly postTenantUseCase: PostTenantUseCase,
    private readonly postTenantSeedUseCase: PostTenantSeedUseCase,
    private readonly putTenantUseCase: PutTenantUseCase,
    private readonly getOmnilockHotelInfoUseCase: GetOmnilockClientHotelInfoUseCase,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
  ) {}

  async execute(
    postRootTenantInitializeDto: PostRootTenantInitializeDto,
  ): Promise<any> {
    const {
      // MAIN PROPERTIES

      name = null,
      subdomain = null,

      // SETTINGS

      timeZone = TimeZone.EUROPE_MADRID,
      preferredLanguage = LANG_ENUM.EN,
      infrastructureCodeDigitsForRoomSpaces = 4,

      // USER CREDENTIALS

      rootUserName = null,
      rootUserEmail = null,
      rootUserPassword = null,
      adminUserName = null,
      adminUserEmail = null,
      adminUserPassword = null,

      // LOCAL LOG SERVICE

      useLocalLogService = true,
      useExternalLogService = false,
      externalLogServiceUrl = null,

      // OMNILOCK - COMES FROM OSADMIN SERVICE

      omnilockId = null,
      omnilockUsername = null,
      omnilockPassword = null,
      omnilockHotelData = null,
    } = postRootTenantInitializeDto;

    if (!name || !subdomain || !timeZone) {
      throw new BadRequestException(
        'Missing required fields name, subdomain, timeZone',
      );
    }

    if (
      !rootUserName ||
      !rootUserEmail ||
      !rootUserPassword ||
      !adminUserName ||
      !adminUserEmail ||
      !adminUserPassword
    ) {
      throw new BadRequestException(
        'Missing required fields rootUserName, rootUserEmail, rootUserPassword, adminUserName, adminUserEmail, adminUserPassword',
      );
    }

    if (omnilockId) {
      if (!omnilockUsername || !omnilockPassword) {
        throw new BadRequestException(
          `Missing required fields: omnilockUsername, omnilockPassword for omnilockId ${omnilockId}.`,
        );
      }
    }

    // Search tenant, if not exists, create it. If exists, verify if it is initialized.

    let tenant: Tenant | null = null;

    try {
      const response = await this.getTenantUseCase.execute({});
      tenant = response.data;
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.error('/v1/root/tenant/initialize', error);
      }
    }

    if (tenant && tenant.isFullInitialized) {
      throw new ConflictException('Tenant is already initialized');
    }

    if (!tenant) {
      // Create tenant.
      const response = await this.postTenantUseCase.execute({
        isFullInitialized: false,
        name,
        subdomain,
        timeZone,
        preferredLanguage,
        infrastructureCodeDigitsForRoomSpaces,
        useLocalLogService,
        useExternalLogService,
        externalLogServiceUrl,
        omnilockId,
        omnilockUsername,
        omnilockPassword,
        omnilockHotelData, // Commonly null. OSAdminService does not send it.
      });
      tenant = response.data;
    }

    // Here we have a tenant created or retrieved.
    // But remember that request.tenant is NOT updated yet.

    // Get Omnilock hotel data.
    if (!tenant?.omnilockHotelData) {
      // Get from Omnilock.
      const omnilockCredentials =
        await this.getOmnilockCredentialsUseCase.execute({ omnilockId });

      const omnilockHotelInfo =
        await this.getOmnilockHotelInfoUseCase.execute(omnilockCredentials);

      if (!omnilockHotelInfo.hotelInfo) {
        throw new BadRequestException(
          'Failed to retrieve Omnilock hotel data. Error: ' +
            omnilockHotelInfo.error,
        );
      }

      const scienerTTLockHotel = ScienerTTLockHotel.newInstanceByHotelInfo(
        omnilockHotelInfo.hotelInfo,
      );
      const scienerTTLockHotelData = scienerTTLockHotel.getHotelData();

      tenant.omnilockHotelData = scienerTTLockHotelData;

      try {
        await this.putTenantUseCase.execute(tenant);
      } catch (error) {
        this.logger.error(
          'Error updating tenant with Omnilock hotel data',
          error,
        );
      }
    }

    // Initialize tenant.

    // Launch seed.

    let seedResponse: any = null;

    try {
      seedResponse = await this.postTenantSeedUseCase.execute({
        rootUserName,
        rootUserEmail,
        rootUserPassword,
        adminUserName,
        adminUserEmail,
        adminUserPassword,
      });
    } catch (error) {
      this.logger.error('Error launching seed', error);
    }

    console.log('seedResponse', seedResponse);

    if (seedResponse) {
      tenant.isFullInitialized = true;
      await this.putTenantUseCase.execute(tenant);
    }

    return {
      message: 'Root tenant initialized',
      tenant,
      seedResponse,
    };
  }
}
