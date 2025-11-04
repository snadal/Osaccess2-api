import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostEmailTemplateSendDto } from 'src/modules/core/email-template/commands/post-email-template-send/post-email-template-send.dto';
import { PostEmailTemplateSendUseCase } from 'src/modules/core/email-template/commands/post-email-template-send/post-email-template-send.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Email Templates')
@Controller()
export class PostEmailTemplateSendController {
  constructor(
    private readonly postEmailTemplateSendUseCase: PostEmailTemplateSendUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/email-templates/send')
  async postEmailTemplateSend(
    @Body() postEmailTemplateSendDto: PostEmailTemplateSendDto,
  ): Promise<{ data: { name: string }; body: string }> {
    return this.postEmailTemplateSendUseCase.execute(postEmailTemplateSendDto);
  }
}
