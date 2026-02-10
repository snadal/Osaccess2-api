import { Body, Controller, Post } from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { PostEmailTemplateSendDto } from './post-email-template-send.dto';
import { PostEmailTemplateSendUseCase } from './post-email-template-send.use-case';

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
