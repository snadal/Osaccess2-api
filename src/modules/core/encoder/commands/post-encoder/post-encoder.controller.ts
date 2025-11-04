import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostEncoderDto } from 'src/modules/core/encoder/commands/post-encoder/post-encoder.dto';
import { PostEncoderUseCase } from 'src/modules/core/encoder/commands/post-encoder/post-encoder.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Encoder')
@Controller()
export class PostEncoderController {
  constructor(private readonly postEncoderUseCase: PostEncoderUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ADMIN)
  @Post('v1/encoder')
  async postEncoder(@Body() postEncoderDto: PostEncoderDto): Promise<any> {
    return await this.postEncoderUseCase.execute(postEncoderDto);
  }
}
