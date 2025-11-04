import { Body, Controller, Post } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { PostSESSendEmailDto } from 'src/modules/integrations/aws/ses/post-ses-send-email/post-ses-send-email.dto';
import { PostSESSendEmailUseCase } from 'src/modules/integrations/aws/ses/post-ses-send-email/post-ses-send-email.use-case';

@SwaggerDecorator('Integrations - AWS - SES')
@Controller()
export class PostSESSendEmailController {
  constructor(
    private readonly postSESSendEmailUseCase: PostSESSendEmailUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('v1/integrations/aws/ses/send-email')
  async postSESSendEmail(
    @Body() postSESSendEmailDto: PostSESSendEmailDto,
  ): Promise<any> {
    return this.postSESSendEmailUseCase.execute(postSESSendEmailDto);
  }
}
