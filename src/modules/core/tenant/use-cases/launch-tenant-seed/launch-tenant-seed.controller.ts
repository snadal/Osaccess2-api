import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { LaunchTenantSeedDto } from './launch-tenant-seed.dto';
import { LaunchTenantSeedUseCase } from './launch-tenant-seed.use-case';

@SwaggerDecorator('Core - Tenant')
@Controller()
export class LaunchTenantSeedController {
  constructor(
    private readonly launchTenantSeedUseCase: LaunchTenantSeedUseCase,
  ) {}

  @Post('tenant/seed')
  @Version('1')
  @ApiOperation({
    summary: 'Launch tenant seed',
  })
  async launchTenantSeed(
    @Body() launchTenantSeedDto: LaunchTenantSeedDto,
  ): Promise<any> {
    return await this.launchTenantSeedUseCase.execute(launchTenantSeedDto);
  }
}
