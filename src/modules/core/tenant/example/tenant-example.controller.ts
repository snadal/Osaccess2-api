import { Controller, Get, Req } from '@nestjs/common';
import { Roles } from '../../../extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { TenantExampleUseCase } from './tenant-example.use-case';
import { ApiExcludeEndpoint } from '@nestjs/swagger';

@Controller()
export class TenantExampleController {
  constructor(private readonly tenantExampleUseCase: TenantExampleUseCase) {}

  @ApiExcludeEndpoint()
  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/tenant/example')
  async getTenantInfoWithUseCase() {
    return await this.tenantExampleUseCase.execute();
  }
}
