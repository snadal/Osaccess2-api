import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { PostRootTenantInitializeDto } from 'src/modules/extensions/root/commands/post-root-tenant-initialize/post-root-tenant-initialize.dto';
import { PostRootTenantInitializeUseCase } from 'src/modules/extensions/root/commands/post-root-tenant-initialize/post-root-tenant-initialize.use-case';
import { Public } from 'src/shared/auth/decorators/public.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Extensions - Root')
@Controller()
export class PostRootTenantInitializeController {
  constructor(
    private readonly postRootTenantInitializeUseCase: PostRootTenantInitializeUseCase,
  ) {}

  @Public()
  @Post('extensions/root/tenant/initialize')
  @Version('1')
  @ApiOperation({
    summary: 'Initialize root tenant',
  })
  async postRootTenantInitialize(
    @Body() postTenantInitializeDto: PostRootTenantInitializeDto,
  ): Promise<any> {
    return await this.postRootTenantInitializeUseCase.execute(
      postTenantInitializeDto,
    );
  }
}
