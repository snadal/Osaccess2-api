import { Controller, Get, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Tenant } from 'src/modules/core/tenant/entities/tenant.entity';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { RenewTenantOmnilockHotelDataUseCase } from './renew-tenant-omnilock-hotel-data.use-case';

@SwaggerDecorator('Core - Tenant')
@Controller()
export class RenewTenantOmnilockHotelDataController {
  constructor(
    private readonly renewTenantOmnilockHotelDataUseCase: RenewTenantOmnilockHotelDataUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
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
