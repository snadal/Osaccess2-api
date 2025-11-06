import { Controller, Get, Version } from '@nestjs/common';
import { ApiExcludeEndpoint, ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { TenantExampleUseCase } from 'src/modules/core/tenant/example/tenant-example.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';

@Controller()
export class TenantExampleController {
  constructor(private readonly tenantExampleUseCase: TenantExampleUseCase) {}

  @ApiExcludeEndpoint()
  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('tenant/example')
  @Version('1')
  @ApiOperation({
    summary: 'Get tenant example',
  })
  async getTenantInfoWithUseCase(): Promise<any> {
    return await this.tenantExampleUseCase.execute();
  }
}
