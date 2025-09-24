import { Body, Controller, Post } from '@nestjs/common';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PostEmailTemplateUseCase } from './post-email-template.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { PostEmailTemplateDto } from './post-email-template.dto';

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
