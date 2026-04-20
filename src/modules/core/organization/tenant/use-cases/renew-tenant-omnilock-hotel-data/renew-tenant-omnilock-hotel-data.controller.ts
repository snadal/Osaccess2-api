import { Controller, Get, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Tenant } from 'src/modules/core/organization/tenant/entities/tenant.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { RenewTenantOmnilockHotelDataUseCase } from './renew-tenant-omnilock-hotel-data.use-case';

@SwaggerDecorator('Core - Tenant')
@Controller()
export class RenewTenantOmnilockHotelDataController {
  constructor(
    private readonly renewTenantOmnilockHotelDataUseCase: RenewTenantOmnilockHotelDataUseCase,
  ) {}

  @Get('tenant/renew-omnilock-hotel-data')
  @Version('1')
  @ApiOperation({
    summary: 'Renew tenant Omnilock hotel data',
    description:
      'Fetches fresh Omnilock hotel data and updates the tenant. Tenant is obtained from request middleware.',
  })
  async renewOmnilockHotelData(): Promise<CommonSingleResponseDto<Tenant>> {
    return await this.renewTenantOmnilockHotelDataUseCase.execute();
  }
}
