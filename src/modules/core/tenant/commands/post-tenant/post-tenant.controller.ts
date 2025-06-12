import { Controller, Post, Body } from '@nestjs/common';
import { PostTenantDto } from './post-tenant.dto';
import { PostTenantUseCase } from './post-tenant.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Public } from 'src/modules/core/auth/decorators/public.decorator';

@SwaggerDecorator('Core - Tenants')
@Controller()
export class PostTenantController {
  constructor(private readonly postTenantUseCase: PostTenantUseCase) {}

  @Public()
  @Post('tenant')
  async postTenant(@Body() postTenantDto: PostTenantDto): Promise<any> {
    return await this.postTenantUseCase.execute(postTenantDto);
  }
}
