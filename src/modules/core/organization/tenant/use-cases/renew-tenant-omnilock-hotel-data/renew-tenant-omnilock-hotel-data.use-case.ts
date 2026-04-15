import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { ScienerTTLockHotel } from 'src/lib/sciener/tt-lock/scienet-tt-lock-hotel-data.lib';
import { Tenant } from 'src/modules/core/organization/tenant/entities/tenant.entity';
import { UpdateTenantUseCase } from 'src/modules/core/organization/tenant/use-cases/update-tenant/update-tenant.use-case';
import { OmnilockGetClientHotelInfoUseCase } from 'src/modules/integrations/omnilock/modules/clients/use-cases/omnilock-get-client-hotel-info/omnilock-get-client-hotel-info.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

@Injectable({ scope: Scope.REQUEST })
export class RenewTenantOmnilockHotelDataUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly logger: ConsoleLoggerService,
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockGetClientHotelInfoUseCase: OmnilockGetClientHotelInfoUseCase,
    private readonly updateTenantUseCase: UpdateTenantUseCase,
  ) {}

  async execute(): Promise<CommonSingleResponseDto<Tenant>> {
    // GET TENANT FROM REQUEST (injected by middleware)

    const tenant = this.requestContext.tenant;

    if (!tenant) {
      throw new BadRequestException(
        'Tenant not found in request. Ensure tenant middleware is active.',
      );
    }

    this.logger.info(
      `GET /tenant/renew-omnilock-hotel-data`,
      `Renewing Omnilock hotel data for tenant: ${tenant.id}`,
    );

    // VALIDATE OMNILOCK CONFIGURATION

    const { omnilockServiceUrl, omnilockId } = tenant;

    if (!omnilockServiceUrl || !omnilockId) {
      throw new BadRequestException(
        'Tenant does not have Omnilock configuration (omnilockServiceUrl and omnilockId required)',
      );
    }

    // GET OMNILOCK ACCESS_CREDENTIALS

    const { data: omnilockAccessCredentials } =
      await this.omnilockGetCredentialsUseCase.execute({
        omnilockServiceUrl,
        omnilockId,
      });

    this.logger.info(
      `GET /tenant/renew-omnilock-hotel-data`,
      `Retrieved Omnilock access-credentials for tenant ${tenant.id}`,
    );

    // GET OMNILOCK HOTEL INFO

    const omnilockHotelInfo =
      await this.omnilockGetClientHotelInfoUseCase.execute({
        omnilockServiceUrl,
        ...omnilockAccessCredentials,
      });

    if (!omnilockHotelInfo.data.hotelInfo) {
      throw new BadRequestException(
        'Failed to retrieve Omnilock hotel data. Error: ' +
          omnilockHotelInfo.data.error,
      );
    }

    this.logger.info(
      `GET /tenant/renew-omnilock-hotel-data`,
      `Retrieved Omnilock hotel info for tenant ${tenant.id}`,
    );

    // CONVERT TO SCIENER TTLOCK HOTEL DATA

    const scienerTTLockHotel = ScienerTTLockHotel.newInstanceByHotelInfo(
      omnilockHotelInfo.data.hotelInfo,
    );
    const scienerTTLockHotelData = scienerTTLockHotel.getHotelData();

    // UPDATE TENANT WITH NEW OMNILOCK HOTEL DATA (stored as JSON string)

    tenant.omnilockHotelData = JSON.stringify(scienerTTLockHotelData);

    try {
      const updateResponse = await this.updateTenantUseCase.execute(tenant);
      this.logger.info(
        `GET /tenant/renew-omnilock-hotel-data`,
        `Successfully updated tenant ${tenant.id} with new Omnilock hotel data`,
      );
      return updateResponse;
    } catch (error) {
      this.logger.error(
        `GET /tenant/renew-omnilock-hotel-data`,
        `Error updating tenant with Omnilock Hotel Data: ${error.message}`,
      );
      throw new BadRequestException(
        'Failed to update tenant with Omnilock hotel data: ' + error.message,
      );
    }
  }
}
