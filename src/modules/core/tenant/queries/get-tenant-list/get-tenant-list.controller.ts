import { Controller, Get, Query, UseGuards } from '@nestjs/common';

import { GetTenantListDto } from './get-tenant.list.dto';
import { GetTenantListUserCase } from './get-tenant-list.user-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

@Controller('tenants')
export class GetTenantListController {
  constructor(private readonly getTenantListUserCase: GetTenantListUserCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get()
  async getTenantList(@Query() getTenantListDto: GetTenantListDto) {
    return this.getTenantListUserCase.execute(getTenantListDto);
  }
}
