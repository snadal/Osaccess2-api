import { Body, Controller, Post, Request } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostMethodDto } from 'src/modules/core/method/commands/post-method/post-method.dto';
import { PostMethodUseCase } from 'src/modules/core/method/commands/post-method/post-method.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Methods')
@Controller()
export class PostMethodController {
  constructor(private readonly postMethodUseCase: PostMethodUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/methods')
  async postMethod(
    @Request() req: any,
    @Body() postMethodDto: PostMethodDto,
  ): Promise<any> {
    postMethodDto.userCreatorId = req.user.id;
    return await this.postMethodUseCase.execute(postMethodDto);
  }
}
