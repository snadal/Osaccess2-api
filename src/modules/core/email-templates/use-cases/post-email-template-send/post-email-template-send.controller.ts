import { Body, Controller, Post, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { PostEmailTemplateSendDto } from './post-email-template-send.dto';
import { PostEmailTemplateSendUseCase } from './post-email-template-send.use-case';

@SwaggerDecorator('Core - Email Templates')
@Controller()
export class PostEmailTemplateSendController {
  constructor(
    private readonly postEmailTemplateSendUseCase: PostEmailTemplateSendUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('email-templates/send')
  @Version('1')
  async postEmailTemplateSend(
    @Body() postEmailTemplateSendDto: PostEmailTemplateSendDto,
  ): Promise<{ data: { name: string }; body: string }> {
    return this.postEmailTemplateSendUseCase.execute(postEmailTemplateSendDto);
  }
}
