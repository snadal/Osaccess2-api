import {
  Body,
  Controller,
  HttpCode,
  Post,
  UseGuards,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { RemigrateAllowedOriginGuard } from './remigrate-allowed-origin.guard';
import { RemigrateTenantDto } from './remigrate-tenant.dto';
import { RemigrateTenantUseCase } from './remigrate-tenant.use-case';

@SwaggerDecorator('Core - Tenant')
@Controller()
export class RemigrateTenantController {
  constructor(
    private readonly remigrateTenantUseCase: RemigrateTenantUseCase,
  ) {}

  @UseGuards(RemigrateAllowedOriginGuard)
  @RequireRights('organization.tenant.update')
  @HttpCode(200)
  @Post('tenants/remigrate')
  @Version('1')
  @ApiOperation({
    summary:
      'Wipe tenant infrastructure (Root JWT). Keep only Root; ensure seed card reader (ACR122). Callers: migration.osadmin.cloud / localhost:3000',
  })
  async remigrateTenant(
    @Body() remigrateTenantDto: RemigrateTenantDto,
  ): Promise<CommonSingleResponseDto<{ message: string }>> {
    return await this.remigrateTenantUseCase.execute(remigrateTenantDto ?? {});
  }
}
