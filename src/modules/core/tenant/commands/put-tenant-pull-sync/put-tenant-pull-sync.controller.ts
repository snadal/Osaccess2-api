import { Controller, Body, Put } from '@nestjs/common';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { PutTenantPullSyncDto } from './put-tenant-pull-sync.dto';
import { PutTenantPullSyncUseCase } from './put-tenant-pull-sync.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Tenants')
@Controller('tenant')
export class PutTenantPullSyncController {
  constructor(
    private readonly putTenantPullSyncUseCase: PutTenantPullSyncUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('pull/sync')
  async putTenantPullSync(
    @Body() putTenantPullSyncDto: PutTenantPullSyncDto,
  ): Promise<any> {
    return await this.putTenantPullSyncUseCase.execute(putTenantPullSyncDto);
  }
}
