import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ScienerTTLockHotel } from 'src/lib/sciener/tt-lock/scienet-tt-lock-hotel-data.utils';
import { Tenant } from 'src/modules/core/tenant/entities/tenant.entity';
import { CreateTenantUseCase } from 'src/modules/core/tenant/use-cases/create-tenant/create-tenant.use-case';
import { GetTenantUseCase } from 'src/modules/core/tenant/use-cases/get-tenant/get-tenant.use-case';
import { LaunchTenantSeedUseCase } from 'src/modules/core/tenant/use-cases/launch-tenant-seed/launch-tenant-seed.use-case';
import { UpdateTenantUseCase } from 'src/modules/core/tenant/use-cases/update-tenant/update-tenant.use-case';
import { PostRootTenantInitializeDto } from 'src/modules/extensions/root/commands/post-root-tenant-initialize/post-root-tenant-initialize.dto';
import { OmnilockGetClientHotelInfoUseCase } from 'src/modules/integrations/omnilock/modules/clients/use-cases/omnilock-get-client-hotel-info/omnilock-get-client-hotel-info.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

/**
 * This use case is used to create and initialize a tenant.
 * Called by OSAdmin Service.
 */

@Injectable()
export class PostRootTenantInitializeUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly getTenantUseCase: GetTenantUseCase,
    private readonly createTenantUseCase: CreateTenantUseCase,
    private readonly updateTenantUseCase: UpdateTenantUseCase,
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockGetClientHotelInfoUseCase: OmnilockGetClientHotelInfoUseCase,
    private readonly launchTenantSeedUseCase: LaunchTenantSeedUseCase,
  ) {}

  async execute(
    postRootTenantInitializeDto: PostRootTenantInitializeDto,
  ): Promise<any> {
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

      // USER CREDENTIALS

      rootUserName,
      rootUserEmail,
      adminUserName,
      adminUserEmail,
    } = postRootTenantInitializeDto;

    // INPUT VALIDATION

    if (!name || !subdomain || !timeZone) {
      throw new BadRequestException(
        'Missing required fields name, subdomain, timeZone',
      );
    }
    if (
      !osaccessServiceUrl ||
      !osaccessWebUrl ||
      !rootUserName ||
      !rootUserEmail ||
      !adminUserName ||
      !adminUserEmail
    ) {
      throw new BadRequestException(
        'Missing required fields osaccessServiceUrl, osaccessWebUrl, rootUserName, rootUserEmail, adminUserName, adminUserEmail',
      );
    }
    if (
      !omnilockServiceUrl ||
      !omnilockId ||
      !omnilockUsername ||
      !omnilockPassword
    ) {
      throw new BadRequestException(
        `Missing required fields: omnilockServiceUrl, omnilockId, omnilockUsername, omnilockPassword .`,
      );
    }

    // CONFLICT VALIDATION
    // Create tenant if not exists.
    // if exists, verify if it is initialized. If not, initialize it.

    let tenant: Tenant | null = null;

    try {
      const response = await this.getTenantUseCase.execute({});
      tenant = response.data;

      this.logger.info(
        'PostRootTenantInitializeUseCase',
        `Tenant found: ${JSON.stringify(tenant)} with isFullInitialized: ${tenant.isFullInitialized}`,
      );
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.error('/v1/root/tenant/initialize', error);
      }
    }

    if (tenant?.isFullInitialized) {
      throw new ConflictException('Tenant is already initialized');
    }

    if (!tenant) {
      // Create tenant.
      const response = await this.createTenantUseCase.execute(
        postRootTenantInitializeDto,
      );
      tenant = response.data;

      this.logger.info(
        'PostRootTenantInitializeUseCase',
        `Tenant created: ${JSON.stringify(tenant)}`,
      );
    }

    // Here we have a tenant created or retrieved.
    // But remember that though the request. tenant.tenant is NOT updated yet.
    // We need to pass the tenant to the next steps.

    // OMNILOCK

    // Get Omnilock hotel data from Omnilock.
    if (!tenant.omnilockHotelData) {
      const { data: omnilockCredentials } =
        await this.omnilockGetCredentialsUseCase.execute({
          omnilockServiceUrl,
          omnilockId,
        });

      const omnilockHotelInfo =
        await this.omnilockGetClientHotelInfoUseCase.execute({
          omnilockServiceUrl,
          ...omnilockCredentials,
        });

      if (!omnilockHotelInfo.data.hotelInfo) {
        throw new BadRequestException(
          'Failed to retrieve Omnilock hotel data. Error: ' +
            omnilockHotelInfo.data.error,
        );
      }

      const scienerTTLockHotel = ScienerTTLockHotel.newInstanceByHotelInfo(
        omnilockHotelInfo.data.hotelInfo,
      );
      const scienerTTLockHotelData = scienerTTLockHotel.getHotelData();

      // Store as JSON string (entity field is string type)
      tenant.omnilockHotelData = JSON.stringify(scienerTTLockHotelData);

      try {
        await this.updateTenantUseCase.execute(tenant);
      } catch (error) {
        this.logger.error(
          'Error updating tenant with Omnilock Hotel Data',
          error,
        );
      }
    }

    // TENANT - INITIAL SETUP - SEED

    // Launch seed.

    let seedResponse: any = null;

    try {
      seedResponse = await this.launchTenantSeedUseCase.execute({
        rootUserName,
        rootUserEmail,
        adminUserName,
        adminUserEmail,
      });
    } catch (error) {
      this.logger.error(
        'PostRootTenantInitializeUseCase',
        'Error launching seed',
        error,
      );
    }
    if (
      seedResponse.data.rootUserPassword &&
      seedResponse.data.adminUserPassword &&
      seedResponse.data.infrastructure
    ) {
      tenant.isFullInitialized = true;
      await this.updateTenantUseCase.execute(tenant);
    }

    this.logger.info(
      'PostRootTenantInitializeUseCase',
      `Tenant fully initialized with root user, admin user and infrastructure samples.`,
    );

    // RESPONSE

    return {
      message:
        'Tenant fully initialized with root user, admin user and infrastructure samples.',
      tenant,
      seedResponse,
    };
  }
}
