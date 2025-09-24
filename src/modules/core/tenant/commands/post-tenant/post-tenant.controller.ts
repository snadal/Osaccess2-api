import { Controller, Post, Body } from '@nestjs/common';
import { PostTenantDto } from './post-tenant.dto';
import { PostTenantUseCase } from './post-tenant.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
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
