import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { PostTenantSeedDto } from 'src/modules/core/tenant/commands/post-tenant-seed/post-tenant-seed.dto';
import { PostTenantSeedUseCase } from 'src/modules/core/tenant/commands/post-tenant-seed/post-tenant-seed.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Core - Tenant')
@Controller()
export class PostTenantSeedController {
  constructor(private readonly postTenantSeedUseCase: PostTenantSeedUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('tenant/seed')
  @Version('1')
  @ApiOperation({
    summary: 'Create tenant seed',
  })
  async postTenantSeed(
    @Body() postTenantSeedDto: PostTenantSeedDto,
  ): Promise<any> {
    return await this.postTenantSeedUseCase.execute(postTenantSeedDto);
  }
}
