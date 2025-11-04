import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostEmailTemplateDto } from 'src/modules/core/email-template/commands/post-email-template/post-email-template.dto';
import { PostEmailTemplateUseCase } from 'src/modules/core/email-template/commands/post-email-template/post-email-template.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Email Templates')
@Controller()
export class PostEmailTemplateController {
  constructor(
    private readonly postEmailTemplateUseCase: PostEmailTemplateUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/email-templates')
  async postEmailTemplate(
    @Body() postEmailTemplateDto: PostEmailTemplateDto,
  ): Promise<any> {
    return this.postEmailTemplateUseCase.execute(postEmailTemplateDto);
  }
}
