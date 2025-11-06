import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { PostTenantDto } from 'src/modules/core/tenant/commands/post-tenant/post-tenant.dto';
import { PostTenantUseCase } from 'src/modules/core/tenant/commands/post-tenant/post-tenant.use-case';
import { Public } from 'src/shared/auth/decorators/public.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Tenant } from '../../entities/tenant.entity';

@SwaggerDecorator('Core - Tenant')
@Controller()
export class PostTenantController {
  constructor(private readonly postTenantUseCase: PostTenantUseCase) {}

  @Public()
  @Post('tenant')
  @Version('1')
  @ApiOperation({
    summary: 'Create tenant',
  })
  async postTenant(
    @Body() postTenantDto: PostTenantDto,
  ): Promise<CommonSingleResponseDto<Tenant>> {
    return await this.postTenantUseCase.execute(postTenantDto);
  }
}
