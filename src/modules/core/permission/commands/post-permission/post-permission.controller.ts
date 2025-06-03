import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { PostPermissionDto } from './post-permission.dto';
import { PostPermissionUseCase } from './post-permission.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Permissions')
@Controller('permissions')
export class PostPermissionController {
  constructor(private readonly postPermissionUseCase: PostPermissionUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post()
  async postPermission(
    @Request() req: any,
    @Body() postPermissionDto: PostPermissionDto,
  ): Promise<any> {
    postPermissionDto.userCreatorId = req.user.id;
    return await this.postPermissionUseCase.execute(postPermissionDto);
  }
}
