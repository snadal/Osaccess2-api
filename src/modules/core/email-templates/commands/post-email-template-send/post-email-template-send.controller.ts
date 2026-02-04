import { Body, Controller, Post } from '@nestjs/common';
import { PostEmailTemplateSendDto } from 'src/modules/core/email-templates/commands/post-email-template-send/post-email-template-send.dto';
import { PostEmailTemplateSendUseCase } from 'src/modules/core/email-templates/commands/post-email-template-send/post-email-template-send.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Core - Email Templates')
@Controller()
export class PostEmailTemplateSendController {
  constructor(
    private readonly postEmailTemplateSendUseCase: PostEmailTemplateSendUseCase,
  ) {}

  @Post('v1/email-templates/send')
  async postEmailTemplateSend(
    @Body() postEmailTemplateSendDto: PostEmailTemplateSendDto,
  ): Promise<{ data: { name: string }; body: string }> {
    return this.postEmailTemplateSendUseCase.execute(postEmailTemplateSendDto);
  }
}
