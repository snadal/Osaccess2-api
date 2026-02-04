import { Body, Controller, Post } from '@nestjs/common';
import { PostSESSendEmailDto } from 'src/modules/integrations/aws/ses/post-ses-send-email/post-ses-send-email.dto';
import { PostSESSendEmailUseCase } from 'src/modules/integrations/aws/ses/post-ses-send-email/post-ses-send-email.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Integrations - AWS - SES')
@Controller()
export class PostSESSendEmailController {
  constructor(
    private readonly postSESSendEmailUseCase: PostSESSendEmailUseCase,
  ) {}

  @Post('v1/integrations/aws/ses/send-email')
  async postSESSendEmail(
    @Body() postSESSendEmailDto: PostSESSendEmailDto,
  ): Promise<any> {
    return this.postSESSendEmailUseCase.execute(postSESSendEmailDto);
  }
}
