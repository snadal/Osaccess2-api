import { Controller, Body, UseGuards, Put } from '@nestjs/common';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { PutTenantPullSyncDto } from './put-tenant-pull-sync.dto';
import { PutTenantPullSyncUseCase } from './put-tenant-pull-sync.use-case';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Core - Tenants')
@Controller('tenant')
export class PutTenantPullSyncController {
  constructor(
    private readonly putTenantPullSyncUseCase: PutTenantPullSyncUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Put('pull/sync')
  async putTenantPullSync(
    @Body() putTenantPullSyncDto: PutTenantPullSyncDto,
  ): Promise<any> {
    return await this.putTenantPullSyncUseCase.execute(putTenantPullSyncDto);
  }
}
