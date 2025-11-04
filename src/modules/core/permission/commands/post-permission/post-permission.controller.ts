import { Body, Controller, Post, Request } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostPermissionDto } from 'src/modules/core/permission/commands/post-permission/post-permission.dto';
import { PostPermissionUseCase } from 'src/modules/core/permission/commands/post-permission/post-permission.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Permissions')
@Controller()
export class PostPermissionController {
  constructor(private readonly postPermissionUseCase: PostPermissionUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/permissions')
  async postPermission(
    @Request() req: any,
    @Body() postPermissionDto: PostPermissionDto,
  ): Promise<any> {
    postPermissionDto.userCreatorId = req.user.id;
    return await this.postPermissionUseCase.execute(postPermissionDto);
  }
}
