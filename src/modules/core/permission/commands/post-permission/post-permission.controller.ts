import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { PostPermissionDto } from './post-permission.dto';
import { PostPermissionUseCase } from './post-permission.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { API_USER_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Core - Permissions')
@Controller('permissions')
export class PostPermissionController {
  constructor(private readonly postPermissionUseCase: PostPermissionUseCase) {}

  @Roles(API_USER_ROLE_ENUM.ANY)
  @Post()
  async postPermission(
    @Request() req: any,
    @Body() postPermissionDto: PostPermissionDto,
  ): Promise<any> {
    postPermissionDto.userCreatorId = req.user.id;
    return await this.postPermissionUseCase.execute(postPermissionDto);
  }
}
