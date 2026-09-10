import {
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { RenewTenantOmnilockHotelDataUseCase } from 'src/modules/core/organization/tenant/use-cases/renew-tenant-omnilock-hotel-data/renew-tenant-omnilock-hotel-data.use-case';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

@Injectable({ scope: Scope.REQUEST })
export class EnsureTenantOmnilockHotelDataUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly renewTenantOmnilockHotelDataUseCase: RenewTenantOmnilockHotelDataUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(): Promise<void> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new NotFoundException('Tenant not found on request.');
    }

    if (tenant.omnilockHotelData) {
      return;
    }

    this.logger.info(
      'EnsureTenantOmnilockHotelDataUseCase',
      `omnilockHotelData missing for tenant ${tenant.id}; renewing from Omnilock.`,
    );

    await this.renewTenantOmnilockHotelDataUseCase.execute();

    if (!this.requestContext.tenant?.omnilockHotelData) {
      throw new UnprocessableEntityException(
        'omnilockHotelData is not defined in tenant.',
      );
    }
  }
}
