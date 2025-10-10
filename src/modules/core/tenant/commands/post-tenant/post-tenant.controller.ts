import { Body, Controller, Post } from '@nestjs/common';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostTenantDto } from 'src/modules/core/tenant/commands/post-tenant/post-tenant.dto';
import { PostTenantUseCase } from 'src/modules/core/tenant/commands/post-tenant/post-tenant.use-case';
import { Public } from 'src/modules/extension/auth/decorators/public.decorator';

@SwaggerDecorator('Core - Tenant')
@Controller()
export class PostTenantController {
  constructor(private readonly postTenantUseCase: PostTenantUseCase) {}

  @Public()
  @Post('v1/tenant')
  async postTenant(@Body() postTenantDto: PostTenantDto): Promise<any> {
    return await this.postTenantUseCase.execute(postTenantDto);
  }
}
