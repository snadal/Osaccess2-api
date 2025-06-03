import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetTenantDto } from './get-tenant.dto';
import { GetTenantUseCase } from './get-tenant.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Core - Tenants')
@Controller()
export class GetTenantController {
  constructor(private readonly getTenantUseCase: GetTenantUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('tenant')
  async getTenant(@Query() getTenantDto: GetTenantDto): Promise<any> {
    return await this.getTenantUseCase.execute(getTenantDto);
  }
}
