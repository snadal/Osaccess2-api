import { Controller, Get, Query } from '@nestjs/common';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { GetTenantInfrastructureUseCase } from './get-tenant-infrastructure.use-case';
import { GetTenantInfrastructureDto } from './get-tenant-infrastructure.dto';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Tenants')
@Controller()
export class GetTenantInfrastructureController {
  constructor(
    private readonly getTenantInfrastructureUseCase: GetTenantInfrastructureUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('tenant/infrastructure')
  async getTenantInfrastructure(
    @Query() getTenantInfrastructureDto: GetTenantInfrastructureDto,
  ): Promise<any> {
    return await this.getTenantInfrastructureUseCase.execute(
      getTenantInfrastructureDto,
    );
  }
}
