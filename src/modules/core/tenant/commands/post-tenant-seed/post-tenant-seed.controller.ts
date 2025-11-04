import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostTenantSeedDto } from 'src/modules/core/tenant/commands/post-tenant-seed/post-tenant-seed.dto';
import { PostTenantSeedUseCase } from 'src/modules/core/tenant/commands/post-tenant-seed/post-tenant-seed.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Tenant')
@Controller()
export class PostTenantSeedController {
  constructor(private readonly postTenantSeedUseCase: PostTenantSeedUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/tenant/seed')
  async postTenantSeed(
    @Body() postTenantSeedDto: PostTenantSeedDto,
  ): Promise<any> {
    return await this.postTenantSeedUseCase.execute(postTenantSeedDto);
  }
}
