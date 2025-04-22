import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { GetTenantDto } from './get-tenant.dto';
import { GetTenantUseCase } from './get-tenant.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Core - Tenants')
@Controller()
export class GetTenantController {
  constructor(private readonly getTenantUseCase: GetTenantUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Get('tenant')
  async getTenant(@Query() getTenantDto: GetTenantDto): Promise<any> {
    return await this.getTenantUseCase.execute(getTenantDto);
  }
}
