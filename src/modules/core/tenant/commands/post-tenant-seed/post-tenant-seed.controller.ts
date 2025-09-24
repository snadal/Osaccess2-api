import { Controller, Post, Body } from '@nestjs/common';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostTenantSeedDto } from './post-tenant-seed.dto';
import { PostTenantSeedUseCase } from './post-tenant-seed.use-case';

@SwaggerDecorator('Core - Tenant Seed')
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
