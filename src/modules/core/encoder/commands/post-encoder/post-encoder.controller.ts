import { Controller, Post, Body } from '@nestjs/common';
import { PostEncoderDto } from './post-encoder.dto';
import { PostEncoderUseCase } from './post-encoder.use-case';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';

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
