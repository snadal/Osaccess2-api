import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { GetTenantInfrastructureUseCase } from './get-tenant-infrastructure.use-case';
import { GetTenantInfrastructureDto } from './get-tenant-infrastructure.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Core - Tenants')
@Controller('tenant/infrastructure')
export class GetTenantInfrastructureController {
  constructor(
    private readonly getTenantInfrastructureUseCase: GetTenantInfrastructureUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  async getTenantInfrastructure(
    @Query() getTenantInfrastructureDto: GetTenantInfrastructureDto,
  ): Promise<any> {
    return await this.getTenantInfrastructureUseCase.execute(
      getTenantInfrastructureDto,
    );
  }
}
