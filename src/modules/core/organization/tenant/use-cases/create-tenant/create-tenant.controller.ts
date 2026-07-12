import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Public } from 'src/shared/auth/decorators/public.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Tenant } from '../../entities/tenant.entity';
import { CreateTenantDto } from './create-tenant.dto';
import { CreateTenantUseCase } from './create-tenant.use-case';

@SwaggerDecorator('Core - Tenant')
@Controller()
export class CreateTenantController {
  constructor(private readonly createTenantUseCase: CreateTenantUseCase) {}

  @Public()
  @Post('tenant')
  @Version('1')
  @ApiOperation({
    summary: 'Create tenant (singleton — only when none exists)',
  })
  async createTenant(
    @Body() createTenantDto: CreateTenantDto,
  ): Promise<CommonSingleResponseDto<Tenant>> {
    return await this.createTenantUseCase.execute(createTenantDto);
  }
}
