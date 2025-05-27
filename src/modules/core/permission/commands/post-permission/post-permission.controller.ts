import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { PostPermissionDto } from './post-permission.dto';
import { PostPermissionUseCase } from './post-permission.use-case';
import { JwtAuthGuard } from 'src/modules/core/auth/guards/jwt-auth.guard';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Permissions')
@Controller('permissions')
export class PostPermissionController {
  constructor(private readonly postPermissionUseCase: PostPermissionUseCase) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async postPermission(
    @Request() req: any,
    @Body() postPermissionDto: PostPermissionDto,
  ): Promise<any> {
    postPermissionDto.userCreatorId = req.user.id;
    return await this.postPermissionUseCase.execute(postPermissionDto);
  }
}
