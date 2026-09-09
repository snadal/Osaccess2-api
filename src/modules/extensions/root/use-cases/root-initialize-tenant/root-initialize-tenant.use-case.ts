import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { NODE_ENV } from 'src/config';
import { ScienerTTLockHotel } from 'src/lib/sciener/tt-lock/scienet-tt-lock-hotel-data.lib';
import { Tenant } from 'src/modules/core/organization/tenant/entities/tenant.entity';
import { CreateTenantUseCase } from 'src/modules/core/organization/tenant/use-cases/create-tenant/create-tenant.use-case';
import { GetTenantUseCase } from 'src/modules/core/organization/tenant/use-cases/get-tenant/get-tenant.use-case';
import { LaunchTenantSeedUseCase } from 'src/modules/core/organization/tenant/use-cases/launch-tenant-seed/launch-tenant-seed.use-case';
import { UpdateTenantUseCase } from 'src/modules/core/organization/tenant/use-cases/update-tenant/update-tenant.use-case';
import { OmnilockGetClientHotelInfoUseCase } from 'src/modules/integrations/omnilock/modules/clients/use-cases/omnilock-get-client-hotel-info/omnilock-get-client-hotel-info.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { RootInitializeTenantDto } from './root-initialize-tenant.dto';

/**
 * This use case is used to create and initialize a tenant.
 * Called by OSAdmin Service.
 */

@Injectable({ scope: Scope.REQUEST })
export class RootInitializeTenantUseCase {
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
    rootInitializeTenantDto: RootInitializeTenantDto,
  ): Promise<any> {
    const {
      name,
      subdomain,
      timeZone,
      osaccessServiceUrl,
      osaccessWebUrl,
      omnilockServiceUrl,
      omnilockId,
      omnilockUsername,
      omnilockPassword,
      rootUserName,
      rootUserEmail,
      adminUserName,
      adminUserEmail,
      migratedAt,
    } = rootInitializeTenantDto;

    const isFromMigration = Boolean(migratedAt);

    this.logger.info(
      this.constructor.name,
      `Starting root tenant initialization. name=${name}, subdomain=${subdomain}, timeZone=${timeZone}, migratedAt=${migratedAt ? new Date(migratedAt).toISOString() : 'null'}, hasOmnilockServiceUrl=${Boolean(
        omnilockServiceUrl,
      )}, hasOmnilockId=${Boolean(omnilockId)}, hasOmnilockUsername=${Boolean(
        omnilockUsername,
      )}, hasOmnilockPassword=${Boolean(omnilockPassword)}`,
    );

    if (!name || !subdomain || !timeZone) {
      this.logger.warn(
        this.constructor.name,
        `Validation failed: missing one of required fields [name, subdomain, timeZone].`,
      );
      throw new BadRequestException(
        'Missing required fields name, subdomain, timeZone',
      );
    }
    if (
      !osaccessServiceUrl ||
      !osaccessWebUrl ||
      !rootUserName ||
      !rootUserEmail ||
      (!isFromMigration && (!adminUserName || !adminUserEmail))
    ) {
      this.logger.warn(
        this.constructor.name,
        `Validation failed: missing one of required fields [osaccessServiceUrl, osaccessWebUrl, rootUserName, rootUserEmail, adminUserName, adminUserEmail].`,
      );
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
      this.logger.warn(
        this.constructor.name,
        `Validation failed: missing one of required fields [omnilockServiceUrl, omnilockId, omnilockUsername, omnilockPassword].`,
      );
      throw new BadRequestException(
        `Missing required fields: omnilockServiceUrl, omnilockId, omnilockUsername, omnilockPassword .`,
      );
    }

    let tenant: Tenant | null = null;

    try {
      const response = await this.getTenantUseCase.execute({});
      tenant = response.data;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      if (!(error instanceof NotFoundException)) {
        this.logger.error(
          this.constructor.name,
          `Unexpected error while loading tenant: ${errorMessage}`,
          error instanceof Error ? error.stack : undefined,
        );
      } else {
        this.logger.info(
          this.constructor.name,
          `Tenant was not found in database. A new tenant will be created.`,
        );
      }
    }

    if (tenant?.isFullInitialized) {
      this.logger.warn(
        this.constructor.name,
        `Tenant '${tenant.subdomain}' is already fully initialized.`,
      );
      throw new ConflictException('Tenant is already initialized');
    }

    if (!tenant) {
      const response = await this.createTenantUseCase.execute(
        rootInitializeTenantDto,
      );
      tenant = response.data;
    }

    if (!tenant.omnilockHotelData) {
      this.logger.info(
        this.constructor.name,
        `Tenant has no omnilockHotelData. Starting Omnilock access-credential and hotel sync.`,
      );

      const { data: omnilockAccessCredentials } =
        await this.omnilockGetCredentialsUseCase.execute({
          omnilockServiceUrl,
          omnilockId,
        });

      const omnilockHotelInfo =
        await this.omnilockGetClientHotelInfoUseCase.execute({
          omnilockServiceUrl,
          clientId: omnilockAccessCredentials.omnilockClientId,
          clientSecret: omnilockAccessCredentials.omnilockClientSecret,
        });

      if (!omnilockHotelInfo.data.hotelInfo) {
        this.logger.error(
          this.constructor.name,
          `Failed to retrieve Omnilock hotel data. error=${omnilockHotelInfo.data.error}`,
        );
        throw new BadRequestException(
          'Failed to retrieve Omnilock hotel data. Error: ' +
            omnilockHotelInfo.data.error,
        );
      }

      const scienerTTLockHotel = ScienerTTLockHotel.newInstanceByHotelInfo(
        omnilockHotelInfo.data.hotelInfo,
      );
      const scienerTTLockHotelData = scienerTTLockHotel.getHotelData();

      tenant.omnilockHotelData = JSON.stringify(scienerTTLockHotelData);

      try {
        await this.updateTenantUseCase.execute(tenant);
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : String(error);
        this.logger.error(
          this.constructor.name,
          `Error updating tenant with Omnilock Hotel Data: ${errorMessage}`,
          error instanceof Error ? error.stack : undefined,
        );
      }
    } else {
      this.logger.info(
        this.constructor.name,
        `Omnilock sync skipped: hotel data already set.`,
      );
    }

    let seedResponse: any = null;

    try {
      this.logger.info(
        this.constructor.name,
        isFromMigration
          ? `Launching tenant seed for migration origin (root only, no admin/sample).`
          : `Launching tenant seed process.`,
      );
      seedResponse = await this.launchTenantSeedUseCase.execute({
        rootUserName,
        rootUserEmail,
        adminUserName,
        adminUserEmail,
        skipAdminAndSample: isFromMigration,
        preferredLanguage: rootInitializeTenantDto.preferredLanguage,
        infrastructureCodeDigitsForRoomSpaces:
          rootInitializeTenantDto.infrastructureCodeDigitsForRoomSpaces,
      });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);
      this.logger.error(
        this.constructor.name,
        `Error launching seed: ${errorMessage}`,
        error instanceof Error ? error.stack : undefined,
      );
      throw error instanceof BadRequestException ||
        error instanceof ConflictException ||
        error instanceof NotFoundException
        ? error
        : new BadRequestException(
            `Tenant seed failed: ${errorMessage}. Root/admin may be missing.`,
          );
    }

    const seedData = seedResponse?.data;
    const seedComplete = isFromMigration
      ? Boolean(seedData?.rootUserPassword && seedData?.infrastructure)
      : Boolean(
          seedData?.rootUserPassword &&
            seedData?.adminUserPassword &&
            seedData?.infrastructure,
        );

    if (!seedComplete) {
      this.logger.warn(
        this.constructor.name,
        `Seed did not return all required outputs. Tenant will remain partially initialized.`,
      );
      throw new BadRequestException(
        'Tenant seed incomplete: missing rootUserPassword and/or infrastructure in seedResponse.',
      );
    }

    if (isFromMigration) {
      tenant.migratedAt = migratedAt;
    }
    tenant.isFullInitialized = true;
    await this.updateTenantUseCase.execute(tenant);

    this.logger.info(
      this.constructor.name,
      isFromMigration
        ? `Tenant initialized from migration (root user, no example admin/seed).`
        : `Tenant fully initialized with root user, admin user, Master Access and card reader.`,
    );

    if (NODE_ENV === 'development' && seedData?.rootUserPassword) {
      this.logger.warn(
        this.constructor.name,
        `[DEV ONLY] Login credentials after seed — Root: ${rootUserEmail} / ${seedData.rootUserPassword}; Admin: ${adminUserEmail} / ${seedData.adminUserPassword ?? 'n/a'}`,
      );
    }

    return {
      message: isFromMigration
        ? 'Tenant initialized from migration (no admin user or sample seed).'
        : 'Tenant fully initialized with root user, admin user, Master Access and card reader.',
      tenant,
      seedResponse,
    };
  }
}
