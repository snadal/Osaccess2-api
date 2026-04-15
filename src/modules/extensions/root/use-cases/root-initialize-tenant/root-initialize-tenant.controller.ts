import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Public } from 'src/shared/auth/decorators/public.decorator';
import { SkipTenantValidation } from 'src/shared/auth/decorators/skip-tenant-validation.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { RootInitializeTenantDto } from './root-initialize-tenant.dto';
import { RootInitializeTenantUseCase } from './root-initialize-tenant.use-case';

@SwaggerDecorator('Extensions - Root')
@Controller()
export class RootInitializeTenantController {
  constructor(
    private readonly rootInitializeTenantUseCase: RootInitializeTenantUseCase,
  ) {}

  @Public()
  @SkipTenantValidation()
  @Post('extensions/root/tenant/initialize')
  @Version('1')
  @ApiOperation({
    summary: 'Initialize root tenant',
  })
  async rootInitializeTenant(
    @Body() dto: RootInitializeTenantDto,
  ): Promise<any> {
    return await this.rootInitializeTenantUseCase.execute(dto);
  }
}
