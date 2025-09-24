import { Controller, Post, Body, Request } from '@nestjs/common';
import { PostPermissionDto } from './post-permission.dto';
import { PostPermissionUseCase } from './post-permission.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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
