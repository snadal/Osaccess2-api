import { Body, Controller, Post } from '@nestjs/common';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Public } from 'src/modules/extension/auth/decorators/public.decorator';
import { PostRootTenantInitializeDto } from 'src/modules/extensions/root/commands/post-root-tenant-initialize/post-root-tenant-initialize.dto';
import { PostRootTenantInitializeUseCase } from 'src/modules/extensions/root/commands/post-root-tenant-initialize/post-root-tenant-initialize.use-case';

@SwaggerDecorator('Extensions - Root')
@Controller()
export class PostRootTenantInitializeController {
  constructor(
    private readonly postRootTenantInitializeUseCase: PostRootTenantInitializeUseCase,
  ) {}

  @Public()
  @Post('v1/extensions/root/tenant/initialize')
  async postRootTenantInitialize(
    @Body() postTenantInitializeDto: PostRootTenantInitializeDto,
  ): Promise<any> {
    return await this.postRootTenantInitializeUseCase.execute(
      postTenantInitializeDto,
    );
  }
}
